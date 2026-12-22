import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
  XCircle,
} from 'lucide-react';
import {
  ASSETS,
  BUSINESS,
  MENU_CATEGORIES,
  MENU_ITEMS,
  formatTL,
} from '../../data/restaurant';
import { useAdminMenuCatalog } from '../../hooks/useMenuCatalog';
import {
  ADMIN_EMAIL,
  auth,
  clearRedirectPending,
  consumeRedirectResultOnce,
  ensureAuthPersistence,
  expectedRedirectUri,
  getFirebaseErrorCode,
  getFriendlyFirebaseError,
  googleProvider,
  isAuthorizedAdminUser,
  logAuthDiagnostic,
  markRedirectPending,
  testConnection,
} from '../../lib/firebase';
import {
  deleteMenuItem,
  seedInitialCatalogFromStatic,
  toggleMenuItemActive,
  type FirestoreMenuItem,
} from '../../lib/menuService';
import { AdminLogin } from './AdminLogin';
import { CategoryManager } from './CategoryManager';
import { ItemFormModal } from './ItemFormModal';

type AdminTab = 'overview' | 'menu' | 'categories';

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

interface AdminPanelProps {
  onGoHome: () => void;
}

export function AdminPanel({ onGoHome }: AdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [signingInPopup, setSigningInPopup] = useState(false);

  const authInitStartedRef = useRef(false);
  const redirectInFlightRef = useRef(false);
  const isSigningOutRef = useRef(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FirestoreMenuItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FirestoreMenuItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setToast({ message, type });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3600);
    },
    []
  );

  // Phased Firebase Auth initialization (prevents race between getRedirectResult & onAuthStateChanged)
  useEffect(() => {
    if (authInitStartedRef.current) return;
    authInitStartedRef.current = true;

    let isMounted = true;
    let unsubscribeAuth: (() => void) | null = null;
    void testConnection();

    const getUnauthorizedMessage = (user: User): string => {
      const email = user.email ?? 'bilinmeyen hesap';
      if (email.trim().toLowerCase() === ADMIN_EMAIL && !user.emailVerified) {
        return `"${email}" e-posta adresi henüz doğrulanmamış. Lütfen Google hesabınızın e-posta doğrulamasını tamamlayıp tekrar deneyin.`;
      }
      return `"${email}" hesabının yönetim paneline erişim yetkisi yok. Yalnızca ${ADMIN_EMAIL} hesabı giriş yapabilir.`;
    };

    const rejectUnauthorizedUser = async (user: User, source: string) => {
      const message = getUnauthorizedMessage(user);
      logAuthDiagnostic('warn', 'unauthorized_account_rejected', {
        source,
        email: user.email,
        emailVerified: user.emailVerified,
      });
      if (isMounted) {
        setCurrentUser(null);
        setAuthError(message);
        setSigningIn(false);
        setSigningInPopup(false);
      }
      isSigningOutRef.current = true;
      try {
        await signOut(auth);
      } catch (err) {
        logAuthDiagnostic('error', 'unauthorized_signout_failed', {
          errorCode: getFirebaseErrorCode(err),
          errorMessage: err instanceof Error ? err.message : String(err),
        });
      } finally {
        isSigningOutRef.current = false;
      }
    };

    const initAuthFlow = async () => {
      logAuthDiagnostic('info', 'auth_init_start');

      // Phase 1: Ensure browserLocalPersistence is active
      await ensureAuthPersistence();

      // Phase 2: Consume redirect result ONCE (singleton promise across remounts)
      const redirectOutcome = await consumeRedirectResultOnce();

      // Phase 3: Wait for Firebase Auth to restore any persisted session from storage
      await auth.authStateReady();

      if (!isMounted) return;

      // Phase 4: Reconcile user from redirect OR persisted session
      // NOTE: getRedirectResult() returning null is NOT treated as failure.
      const resolvedUser = redirectOutcome.user ?? auth.currentUser;

      logAuthDiagnostic('info', 'auth_state_reconciled', {
        hasRedirectUser: Boolean(redirectOutcome.user),
        hasCurrentUser: Boolean(auth.currentUser),
        wasRedirectPending: redirectOutcome.wasRedirectPending,
        hasRedirectError: Boolean(redirectOutcome.error),
      });

      if (resolvedUser) {
        if (isAuthorizedAdminUser(resolvedUser)) {
          logAuthDiagnostic('info', 'admin_session_authorized', {
            email: resolvedUser.email,
            source: redirectOutcome.user ? 'redirect' : 'persisted_session',
          });
          setCurrentUser(resolvedUser);
          setAuthError(null);
          if (window.location.pathname !== '/admin') {
            window.history.replaceState({}, '', '/admin');
          }
        } else {
          await rejectUnauthorizedUser(
            resolvedUser,
            redirectOutcome.user ? 'redirect' : 'persisted_session'
          );
        }
      } else if (redirectOutcome.error) {
        setCurrentUser(null);
        setAuthError(getFriendlyFirebaseError(redirectOutcome.error));
      } else if (redirectOutcome.wasRedirectPending) {
        setCurrentUser(null);
        setAuthError(
          `Google yönlendirmesi tamamlandı ancak oturum bilgisi alınamadı. Tarayıcı depolama/çerez kısıtlaması veya eksik OAuth yönlendirme adresi (${expectedRedirectUri}) buna neden olabilir. Lütfen ayrı sekmede deneyin veya aşağıdaki "Açılır Pencere (Popup) ile Giriş Yap" seçeneğini kullanın.`
        );
      } else {
        setCurrentUser(null);
      }

      // Phase 5: Mark auth ready and ONLY THEN attach onAuthStateChanged for live updates
      setSigningIn(false);
      redirectInFlightRef.current = false;
      setAuthReady(true);

      unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
        if (!isMounted) return;
        logAuthDiagnostic('info', 'on_auth_state_changed', {
          hasUser: Boolean(user),
          email: user?.email ?? null,
          emailVerified: user?.emailVerified ?? null,
          isSigningOut: isSigningOutRef.current,
        });

        if (isSigningOutRef.current) return;

        if (user) {
          if (isAuthorizedAdminUser(user)) {
            setCurrentUser(user);
            setAuthError(null);
            if (window.location.pathname !== '/admin') {
              window.history.replaceState({}, '', '/admin');
            }
          } else {
            await rejectUnauthorizedUser(user, 'onAuthStateChanged');
          }
        } else {
          setCurrentUser(null);
        }
      });
    };

    void initAuthFlow();

    return () => {
      isMounted = false;
      if (unsubscribeAuth) {
        unsubscribeAuth();
      }
    };
  }, []);

  const isAuthorized = Boolean(
    authReady && currentUser && isAuthorizedAdminUser(currentUser)
  );
  const { categories, items, seeded, loading: catalogLoading } =
    useAdminMenuCatalog(isAuthorized);

  const handleSignInRedirect = async () => {
    if (!authReady || signingIn || signingInPopup || redirectInFlightRef.current) {
      logAuthDiagnostic('warn', 'redirect_signin_ignored_guard', {
        authReady,
        signingIn,
        signingInPopup,
        redirectInFlight: redirectInFlightRef.current,
      });
      return;
    }

    setAuthError(null);
    setSigningIn(true);
    redirectInFlightRef.current = true;

    try {
      await ensureAuthPersistence();
      markRedirectPending();
      logAuthDiagnostic('info', 'sign_in_with_redirect_start');
      await signInWithRedirect(auth, googleProvider);
      // Full-page redirect to Google; result will be reconciled after returning to /admin.
    } catch (err) {
      clearRedirectPending();
      redirectInFlightRef.current = false;
      setSigningIn(false);
      logAuthDiagnostic('error', 'sign_in_with_redirect_error', {
        errorCode: getFirebaseErrorCode(err),
        errorMessage: err instanceof Error ? err.message : String(err),
      });
      setAuthError(getFriendlyFirebaseError(err));
    }
  };

  const handleSignInPopup = async () => {
    if (!authReady || signingIn || signingInPopup || redirectInFlightRef.current) {
      return;
    }

    setAuthError(null);
    setSigningInPopup(true);

    try {
      await ensureAuthPersistence();
      logAuthDiagnostic('info', 'sign_in_with_popup_start');
      const result = await signInWithPopup(auth, googleProvider);
      if (isAuthorizedAdminUser(result.user)) {
        logAuthDiagnostic('info', 'popup_signin_authorized', {
          email: result.user.email,
        });
        setCurrentUser(result.user);
        setAuthError(null);
        if (window.location.pathname !== '/admin') {
          window.history.replaceState({}, '', '/admin');
        }
      } else {
        const email = result.user.email ?? 'bilinmeyen hesap';
        logAuthDiagnostic('warn', 'popup_signin_unauthorized', {
          email,
          emailVerified: result.user.emailVerified,
        });
        setCurrentUser(null);
        setAuthError(
          email.trim().toLowerCase() === ADMIN_EMAIL && !result.user.emailVerified
            ? `"${email}" e-posta adresi henüz doğrulanmamış. Lütfen Google hesabınızın e-posta doğrulamasını tamamlayıp tekrar deneyin.`
            : `"${email}" hesabının yönetim paneline erişim yetkisi yok. Yalnızca ${ADMIN_EMAIL} hesabı giriş yapabilir.`
        );
        isSigningOutRef.current = true;
        try {
          await signOut(auth);
        } finally {
          isSigningOutRef.current = false;
        }
      }
    } catch (err) {
      logAuthDiagnostic('error', 'sign_in_with_popup_error', {
        errorCode: getFirebaseErrorCode(err),
        errorMessage: err instanceof Error ? err.message : String(err),
      });
      setAuthError(getFriendlyFirebaseError(err));
    } finally {
      setSigningInPopup(false);
    }
  };

  const handleSignOut = async () => {
    isSigningOutRef.current = true;
    try {
      clearRedirectPending();
      await signOut(auth);
      setCurrentUser(null);
      setActiveTab('overview');
      setAuthError(null);
      logAuthDiagnostic('info', 'sign_out_success');
    } catch (err) {
      logAuthDiagnostic('error', 'sign_out_error', {
        errorCode: getFirebaseErrorCode(err),
        errorMessage: err instanceof Error ? err.message : String(err),
      });
      notify(getFriendlyFirebaseError(err), 'error');
    } finally {
      isSigningOutRef.current = false;
    }
  };

  const handleSeedInitialData = async () => {
    setSeeding(true);
    try {
      const { categoryCount, itemCount } = await seedInitialCatalogFromStatic();
      notify(
        `${categoryCount} kategori ve ${itemCount} ürün veritabanına aktarıldı.`
      );
    } catch (err) {
      notify(getFriendlyFirebaseError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleItemActive = async (item: FirestoreMenuItem) => {
    setTogglingId(item.id);
    try {
      await toggleMenuItemActive(item.id, !item.isActive);
      notify(
        `"${item.name}" ${!item.isActive ? 'aktif edildi ve sitede yayında' : 'pasife alındı ve siteden gizlendi'}.`
      );
    } catch (err) {
      notify(getFriendlyFirebaseError(err), 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDeleteItem = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMenuItem(deleteTarget);
      notify(`"${deleteTarget.name}" menüden silindi.`);
      setDeleteTarget(null);
    } catch (err) {
      notify(getFriendlyFirebaseError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const activeItems = items.filter((i) => i.isActive).length;
    const passiveItems = items.length - activeItems;
    return {
      totalItems: items.length,
      activeItems,
      passiveItems,
      totalCategories: categories.length,
    };
  }, [categories.length, items]);

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.label));
    return map;
  }, [categories]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return items.filter((item) => {
      if (filterCategory !== 'all' && item.category !== filterCategory) return false;
      if (filterStatus === 'active' && !item.isActive) return false;
      if (filterStatus === 'inactive' && item.isActive) return false;
      if (!q) return true;
      const catLabel = (categoryLabelMap.get(item.category) ?? '').toLocaleLowerCase('tr-TR');
      return (
        item.name.toLocaleLowerCase('tr-TR').includes(q) ||
        item.description.toLocaleLowerCase('tr-TR').includes(q) ||
        catLabel.includes(q)
      );
    });
  }, [categoryLabelMap, filterCategory, filterStatus, items, searchQuery]);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#12110F] text-[#FAF7F0]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#F2C21A]" aria-hidden="true" />
          <p className="text-sm text-[#BDB4A5]">Yönetim paneli yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <AdminLogin
        signingIn={signingIn}
        signingInPopup={signingInPopup}
        error={authError}
        onSignInRedirect={() => void handleSignInRedirect()}
        onSignInPopup={() => void handleSignInPopup()}
        onGoHome={onGoHome}
      />
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
    { id: 'menu', label: 'Menü Yönetimi', icon: UtensilsCrossed },
    { id: 'categories', label: 'Kategori Yönetimi', icon: FolderKanban },
  ];

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
  };

  const openAddItemModal = () => {
    if (categories.length === 0) {
      notify('Ürün eklemeden önce en az bir kategori oluşturun veya mevcut menüyü aktarın.', 'error');
      setActiveTab('categories');
      return;
    }
    setEditingItem(null);
    setFormOpen(true);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#12110F] text-[#FAF7F0]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-[#FAF7F0]/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded bg-white p-0.5">
              <img
                src={ASSETS.logo}
                alt={`${BUSINESS.name} Logo`}
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-[#FAF7F0]">
                {BUSINESS.name}
              </p>
              <p className="text-[11px] font-medium text-[#F2C21A]">Yönetim Paneli</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Menüyü kapat"
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#BDB4A5] hover:bg-[#26231E] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Yönetim menüsü" className="space-y-1 p-3">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            const isActive = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => handleSelectTab(nav.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#F2C21A] text-[#12110F]'
                    : 'text-[#FAF7F0]/80 hover:bg-[#26231E] hover:text-[#FAF7F0]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{nav.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Account + Return + Sign Out */}
      <div className="space-y-1 border-t border-[#FAF7F0]/10 p-3">
        <div className="mb-2 rounded-lg bg-[#1B1916] px-3 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#BDB4A5]">
            Yetkili Hesap
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-[#F2C21A]">
            {currentUser?.email}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-[#FAF7F0]/80 transition-colors hover:bg-[#26231E] hover:text-[#F2C21A]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Siteye Dön</span>
        </button>

        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-semibold text-red-300 transition-colors hover:bg-red-950/60 hover:text-red-200"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Çıkış Yap</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF7F0] text-[#171512]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Menüyü kapat"
            className="absolute inset-0 bg-[#12110F]/70 backdrop-blur-sm"
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DFD6C5] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Menüyü aç"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#DFD6C5] text-[#171512] hover:bg-[#F2ECE0] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="truncate font-display text-lg font-bold text-[#171512] sm:text-xl">
              {activeTab === 'overview' && 'Genel Bakış'}
              {activeTab === 'menu' && 'Menü Yönetimi'}
              {activeTab === 'categories' && 'Kategori Yönetimi'}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openAddItemModal}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#12110F] px-3.5 py-2 text-xs font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E] sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Yeni Ürün Ekle</span>
              <span className="sm:hidden">Ekle</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {catalogLoading ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#DFD6C5] bg-white py-20">
              <Loader2 className="h-8 w-8 animate-spin text-[#8A6500]" aria-hidden="true" />
              <p className="mt-3 text-sm text-[#595247]">Menü verileri yükleniyor...</p>
            </div>
          ) : (
            <>
              {/* Initial One-Click Catalog Import Banner */}
              {!seeded && (
                <div className="mb-6 rounded-xl border-2 border-[#F2C21A] bg-[#12110F] p-5 text-[#FAF7F0] shadow-md sm:p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F2C21A] text-[#12110F]">
                        <Database className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#FAF7F0]">
                          Mevcut Menüyü Veritabanına Aktar
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#BDB4A5]">
                          Sitede yayında olan{' '}
                          <strong className="text-[#F2C21A]">
                            {MENU_CATEGORIES.length} kategori ve {MENU_ITEMS.length} ürünü
                          </strong>{' '}
                          (tüm güncel fiyat ve fotoğraflarıyla) tek tıkla
                          veritabanına aktarın. Aktarım sonrası tüm değişiklikler
                          ziyaretçi sitesine anında yansır.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedInitialData()}
                      className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-md bg-[#F2C21A] px-6 py-3 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A] disabled:opacity-60"
                    >
                      {seeding ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Aktarılıyor...</span>
                        </>
                      ) : (
                        <>
                          <Database className="h-4 w-4" aria-hidden="true" />
                          <span>Menüyü Şimdi Aktar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <div className="rounded-xl border border-[#DFD6C5] bg-white p-5">
                      <p className="text-xs font-semibold text-[#595247]">
                        Toplam Ürün
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#171512]">
                        {stats.totalItems}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#DFD6C5] bg-white p-5">
                      <p className="text-xs font-semibold text-emerald-700">
                        Aktif Ürün
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold tabular-nums text-emerald-800">
                        {stats.activeItems}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#DFD6C5] bg-white p-5">
                      <p className="text-xs font-semibold text-amber-800">
                        Pasif Ürün
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold tabular-nums text-amber-900">
                        {stats.passiveItems}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#DFD6C5] bg-white p-5">
                      <p className="text-xs font-semibold text-[#595247]">
                        Toplam Kategori
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#171512]">
                        {stats.totalCategories}
                      </p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('menu')}
                      className="flex items-center justify-between rounded-xl border border-[#DFD6C5] bg-white p-5 text-left transition-colors hover:border-[#8A6500]"
                    >
                      <div>
                        <p className="font-display text-base font-bold text-[#171512]">
                          Menü Yönetimine Git
                        </p>
                        <p className="mt-1 text-xs text-[#595247]">
                          Fiyatları güncelleyin, fotoğraf yükleyin, ürün ekleyin
                          veya pasife alın.
                        </p>
                      </div>
                      <UtensilsCrossed
                        className="h-6 w-6 shrink-0 text-[#8A6500]"
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('categories')}
                      className="flex items-center justify-between rounded-xl border border-[#DFD6C5] bg-white p-5 text-left transition-colors hover:border-[#8A6500]"
                    >
                      <div>
                        <p className="font-display text-base font-bold text-[#171512]">
                          Kategori Yönetimine Git
                        </p>
                        <p className="mt-1 text-xs text-[#595247]">
                          Yeni kategori açın, sırasını değiştirin veya güvenle
                          düzenleyin.
                        </p>
                      </div>
                      <FolderKanban
                        className="h-6 w-6 shrink-0 text-[#8A6500]"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Category Breakdown */}
                  {categories.length > 0 && (
                    <div className="rounded-xl border border-[#DFD6C5] bg-white p-5">
                      <h2 className="font-display text-base font-bold text-[#171512]">
                        Kategorilere Göre Ürün Dağılımı
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((cat) => {
                          const catItems = items.filter((i) => i.category === cat.id);
                          const activeCount = catItems.filter((i) => i.isActive).length;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setFilterCategory(cat.id);
                                setActiveTab('menu');
                              }}
                              className="flex items-center justify-between rounded-lg border border-[#DFD6C5]/80 bg-[#FAF7F0] px-4 py-3 text-left transition-colors hover:border-[#8A6500]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#171512]">
                                  {cat.label}
                                </p>
                                <p className="text-[11px] text-[#595247]">
                                  {cat.isActive ? 'Yayında' : 'Pasif Kategori'}
                                </p>
                              </div>
                              <span className="ml-3 shrink-0 rounded bg-white px-2.5 py-1 text-xs font-bold tabular-nums text-[#171512] shadow-2xs">
                                {activeCount}/{catItems.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MENU MANAGEMENT TAB */}
              {activeTab === 'menu' && (
                <div className="space-y-5">
                  {/* Search & Filter Controls */}
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#DFD6C5] bg-white p-4 sm:grid-cols-12">
                    <div className="relative sm:col-span-5">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#595247]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Ürün veya kategori ara..."
                        className="min-h-[42px] w-full rounded-md border border-[#DFD6C5] bg-[#FAF7F0] pr-3 pl-10 text-sm focus:border-[#8A6500] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <select
                      aria-label="Kategori filtresi"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="min-h-[42px] rounded-md border border-[#DFD6C5] bg-[#FAF7F0] px-3 text-sm sm:col-span-4"
                    >
                      <option value="all">Tüm Kategoriler ({items.length})</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Durum filtresi"
                      value={filterStatus}
                      onChange={(e) =>
                        setFilterStatus(
                          e.target.value as 'all' | 'active' | 'inactive'
                        )
                      }
                      className="min-h-[42px] rounded-md border border-[#DFD6C5] bg-[#FAF7F0] px-3 text-sm sm:col-span-3"
                    >
                      <option value="all">Tüm Durumlar</option>
                      <option value="active">Yalnızca Aktif</option>
                      <option value="inactive">Yalnızca Pasif</option>
                    </select>
                  </div>

                  {/* Products Table / Cards */}
                  {filteredItems.length === 0 ? (
                    <div className="rounded-xl border border-[#DFD6C5] bg-white px-6 py-14 text-center">
                      <p className="font-display text-lg font-bold text-[#171512]">
                        Ürün bulunamadı
                      </p>
                      <p className="mt-1 text-sm text-[#595247]">
                        Arama filtresini temizleyebilir veya yeni bir ürün
                        ekleyebilirsiniz.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl border border-[#DFD6C5] bg-white shadow-xs">
                      {/* Desktop Table */}
                      <div className="hidden overflow-x-auto md:block">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[#DFD6C5] bg-[#FAF7F0] text-xs font-bold uppercase tracking-wide text-[#595247]">
                            <tr>
                              <th className="px-4 py-3.5">Ürün</th>
                              <th className="px-4 py-3.5">Kategori</th>
                              <th className="px-4 py-3.5">Fiyat</th>
                              <th className="px-4 py-3.5">Durum</th>
                              <th className="px-4 py-3.5 text-right">İşlemler</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#DFD6C5]">
                            {filteredItems.map((item) => {
                              const isBusy = togglingId === item.id;
                              return (
                                <tr
                                  key={item.id}
                                  className="transition-colors hover:bg-[#FAF7F0]/60"
                                >
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                      <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#F2ECE0]">
                                        {item.image ? (
                                          <img
                                            src={item.image}
                                            alt={item.name}
                                            className="h-full w-full object-cover"
                                          />
                                        ) : (
                                          <ImageIcon
                                            className="h-4 w-4 text-[#7A7266]"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="truncate font-bold text-[#171512]">
                                          {item.name}
                                        </p>
                                        {item.variants && item.variants.length > 0 ? (
                                          <p className="truncate text-xs text-[#595247]">
                                            {item.variants.length} seçenek (
                                            {item.variants.map((v) => v.label).join(', ')})
                                          </p>
                                        ) : (
                                          <p className="truncate text-xs text-[#595247]">
                                            {item.portion}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-xs font-medium text-[#595247]">
                                    {categoryLabelMap.get(item.category) ?? item.category}
                                  </td>
                                  <td className="px-4 py-3 font-bold tabular-nums text-[#171512]">
                                    {formatTL(item.price)}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${
                                        item.isActive
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-stone-200 text-stone-700'
                                      }`}
                                    >
                                      {item.isActive ? 'Aktif' : 'Pasif'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingItem(item);
                                          setFormOpen(true);
                                        }}
                                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFD6C5] bg-white px-3 text-xs font-semibold text-[#171512] hover:border-[#8A6500]"
                                      >
                                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Düzenle</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => void handleToggleItemActive(item)}
                                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFD6C5] bg-white px-3 text-xs font-semibold text-[#171512] hover:border-[#8A6500] disabled:opacity-50"
                                      >
                                        {item.isActive ? (
                                          <>
                                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Pasif</span>
                                          </>
                                        ) : (
                                          <>
                                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Aktif</span>
                                          </>
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeleteTarget(item)}
                                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Sil</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards */}
                      <div className="divide-y divide-[#DFD6C5] md:hidden">
                        {filteredItems.map((item) => {
                          const isBusy = togglingId === item.id;
                          return (
                            <div key={item.id} className="p-4">
                              <div className="flex gap-3">
                                <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F2ECE0]">
                                  {item.image ? (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <ImageIcon
                                      className="h-5 w-5 text-[#7A7266]"
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="font-bold text-[#171512]">
                                      {item.name}
                                    </p>
                                    <span
                                      className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                        item.isActive
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-stone-200 text-stone-700'
                                      }`}
                                    >
                                      {item.isActive ? 'Aktif' : 'Pasif'}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-xs text-[#595247]">
                                    {categoryLabelMap.get(item.category) ?? item.category}
                                  </p>
                                  <p className="mt-1 font-display text-base font-bold tabular-nums text-[#171512]">
                                    {formatTL(item.price)}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-3 grid grid-cols-3 gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingItem(item);
                                    setFormOpen(true);
                                  }}
                                  className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-md border border-[#DFD6C5] bg-white text-xs font-semibold text-[#171512]"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Düzenle</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleToggleItemActive(item)}
                                  className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-md border border-[#DFD6C5] bg-white text-xs font-semibold text-[#171512] disabled:opacity-50"
                                >
                                  {item.isActive ? (
                                    <>
                                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Pasif</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Aktif</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(item)}
                                  className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-md border border-red-200 bg-red-50 text-xs font-semibold text-red-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Sil</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* CATEGORIES TAB */}
              {activeTab === 'categories' && (
                <CategoryManager
                  categories={categories}
                  items={items}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Item Modal */}
      <ItemFormModal
        isOpen={formOpen}
        editingItem={editingItem}
        categories={categories}
        existingIds={items.map((i) => i.id)}
        defaultCategoryId={filterCategory !== 'all' ? filterCategory : undefined}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        onSaved={(msg) => notify(msg)}
      />

      {/* Delete Item Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-item-title"
        >
          <button
            type="button"
            onClick={() => !deleting && setDeleteTarget(null)}
            aria-label="Kapat"
            className="absolute inset-0 bg-[#12110F]/75 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 text-[#171512] shadow-2xl">
            <h3
              id="delete-item-title"
              className="font-display text-lg font-bold"
            >
              Ürünü Sil
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#595247]">
              <strong className="text-[#171512]">{deleteTarget.name}</strong>{' '}
              ürünü menüden kalıcı olarak silinecek ve ziyaretçilere artık
              gösterilmeyecektir. Emin misiniz?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="min-h-[42px] rounded-md border border-[#DFD6C5] bg-white px-4 text-sm font-semibold text-[#171512] hover:bg-[#F2ECE0]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDeleteItem()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-red-700 px-4 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-50"
              >
                {deleting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>Evet, Sil</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-semibold shadow-xl ${
            toast.type === 'error'
              ? 'bg-red-900 text-red-50'
              : 'bg-[#12110F] text-[#F2C21A]'
          }`}
        >
          {toast.type === 'error' ? (
            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
