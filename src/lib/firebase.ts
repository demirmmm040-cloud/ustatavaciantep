import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  setPersistence,
  type Auth,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

export const ADMIN_EMAIL = 'tavaciusta2@gmail.com';
const REDIRECT_PENDING_KEY = 'ustatavaci_auth_redirect_pending';
const REDIRECT_PENDING_TTL_MS = 5 * 60 * 1000;

export function isInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function resolveAuthDomain(): {
  authDomain: string;
  usingSameOriginProxy: boolean;
} {
  const override = (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim();
  if (override) {
    return {
      authDomain: override,
      usingSameOriginProxy:
        typeof window !== 'undefined' && override === window.location.host,
    };
  }

  if (typeof window !== 'undefined') {
    const { protocol, hostname, host } = window.location;
    const isLocalhost =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1';
    const isFirebaseHosted =
      hostname.endsWith('.firebaseapp.com') || hostname.endsWith('.web.app');

    // Firebase Option 3: on non-Firebase HTTPS hosts (e.g. *.run.app, custom domains),
    // route auth helper requests through our same-origin /__/auth/* reverse proxy
    // so browsers do not partition/block cross-origin redirect storage.
    if (protocol === 'https:' && !isLocalhost && !isFirebaseHosted) {
      return {
        authDomain: host,
        usingSameOriginProxy: true,
      };
    }
  }

  return {
    authDomain: firebaseConfig.authDomain,
    usingSameOriginProxy: false,
  };
}

const { authDomain: resolvedAuthDomain, usingSameOriginProxy: isSameOriginAuthProxy } =
  resolveAuthDomain();

export { resolvedAuthDomain, isSameOriginAuthProxy };
export const expectedRedirectUri = `https://${resolvedAuthDomain}/__/auth/handler`;
export const defaultFirebaseAuthDomain = firebaseConfig.authDomain;

const app = initializeApp({
  ...firebaseConfig,
  authDomain: resolvedAuthDomain,
});

// Pass explicit firestoreDatabaseId from firebase-applet-config.json (never default)
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);

function createAuthInstance(): Auth {
  try {
    return initializeAuth(app, {
      persistence: [
        browserLocalPersistence,
        indexedDBLocalPersistence,
        browserSessionPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch (err) {
    console.warn(
      '[Auth] initializeAuth fallback to getAuth (already initialized):',
      err instanceof Error ? err.message : String(err)
    );
    return getAuth(app);
  }
}

export const auth = createAuthInstance();

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export function logAuthDiagnostic(
  level: 'info' | 'warn' | 'error',
  stage: string,
  details?: Record<string, unknown>
): void {
  const payload = {
    stage,
    authDomain: resolvedAuthDomain,
    sameOriginProxy: isSameOriginAuthProxy,
    expectedRedirectUri,
    origin: typeof window !== 'undefined' ? window.location.origin : 'ssr',
    pathname: typeof window !== 'undefined' ? window.location.pathname : 'ssr',
    inIframe: isInIframe(),
    ...details,
  };
  if (level === 'error') {
    console.error('[Auth]', stage, payload);
  } else if (level === 'warn') {
    console.warn('[Auth]', stage, payload);
  } else {
    console.info('[Auth]', stage, payload);
  }
}

let persistencePromise: Promise<void> | null = null;

export function ensureAuthPersistence(): Promise<void> {
  if (!persistencePromise) {
    persistencePromise = (async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
        logAuthDiagnostic('info', 'persistence_configured', {
          mode: 'browserLocalPersistence',
        });
      } catch (localErr) {
        logAuthDiagnostic('warn', 'local_persistence_failed_trying_session', {
          errorCode: getFirebaseErrorCode(localErr),
          errorMessage: localErr instanceof Error ? localErr.message : String(localErr),
        });
        try {
          await setPersistence(auth, browserSessionPersistence);
          logAuthDiagnostic('info', 'persistence_configured', {
            mode: 'browserSessionPersistence',
          });
        } catch (sessionErr) {
          logAuthDiagnostic('error', 'all_persistence_failed', {
            errorCode: getFirebaseErrorCode(sessionErr),
            errorMessage:
              sessionErr instanceof Error ? sessionErr.message : String(sessionErr),
          });
        }
      }
    })();
  }
  return persistencePromise;
}

export function markRedirectPending(): void {
  try {
    window.sessionStorage.setItem(REDIRECT_PENDING_KEY, String(Date.now()));
  } catch (err) {
    logAuthDiagnostic('warn', 'session_storage_write_failed', {
      errorMessage: err instanceof Error ? err.message : String(err),
    });
  }
}

export function clearRedirectPending(): void {
  try {
    window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
  } catch {
    // ignore storage access restrictions
  }
}

export function hasPendingRedirectFlag(): boolean {
  try {
    const raw = window.sessionStorage.getItem(REDIRECT_PENDING_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp) || Date.now() - timestamp > REDIRECT_PENDING_TTL_MS) {
      window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export interface RedirectConsumptionResult {
  user: User | null;
  error: unknown | null;
  wasRedirectPending: boolean;
}

let consumedRedirectPromise: Promise<RedirectConsumptionResult> | null = null;

/**
 * Calls getRedirectResult(auth) EXACTLY ONCE per page load so SPA remounts
 * cannot consume and discard the redirect result.
 */
export function consumeRedirectResultOnce(): Promise<RedirectConsumptionResult> {
  if (!consumedRedirectPromise) {
    const wasRedirectPending = hasPendingRedirectFlag();
    consumedRedirectPromise = (async () => {
      await ensureAuthPersistence();
      logAuthDiagnostic('info', 'redirect_result_check_start', {
        wasRedirectPending,
      });
      try {
        const result = await getRedirectResult(auth);
        clearRedirectPending();
        if (result?.user) {
          logAuthDiagnostic('info', 'redirect_result_user_received', {
            hasUser: true,
            email: result.user.email,
            emailVerified: result.user.emailVerified,
            providerId: result.providerId,
          });
          return {
            user: result.user,
            error: null,
            wasRedirectPending,
          };
        }
        logAuthDiagnostic('info', 'redirect_result_null', {
          wasRedirectPending,
          hasCurrentUserAfterCheck: Boolean(auth.currentUser),
        });
        return {
          user: null,
          error: null,
          wasRedirectPending,
        };
      } catch (err) {
        clearRedirectPending();
        logAuthDiagnostic('error', 'redirect_result_error', {
          wasRedirectPending,
          errorCode: getFirebaseErrorCode(err),
          errorMessage: err instanceof Error ? err.message : String(err),
        });
        return {
          user: null,
          error: err,
          wasRedirectPending,
        };
      }
    })();
  }
  return consumedRedirectPromise;
}

export function getFirebaseErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code: unknown }).code);
  }
  return '';
}

export function isAuthorizedAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.email) return false;
  return (
    user.emailVerified === true &&
    user.email.trim().toLowerCase() === ADMIN_EMAIL
  );
}

export function sanitizeImageUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//'))
  ) {
    return trimmed;
  }
  return '';
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFriendlyFirebaseError(error: unknown): string {
  const code = getFirebaseErrorCode(error);
  const raw = error instanceof Error ? error.message : String(error);
  const combined = `${code} ${raw}`;

  if (combined.includes('Quota exceeded')) {
    return 'Veritabanı günlük kullanım kotası doldu. Lütfen yarın tekrar deneyin.';
  }
  if (
    combined.includes('permission-denied') ||
    combined.includes('Missing or insufficient permissions')
  ) {
    return 'Bu işlem için yetkiniz yok. Yalnızca tavaciusta2@gmail.com hesabı değişiklik yapabilir.';
  }
  if (combined.includes('redirect_uri_mismatch') || combined.includes('redirect-uri-mismatch')) {
    return `OAuth yönlendirme adresi (redirect URI) Google Cloud Console üzerinde tanımlı değil. Lütfen şu adresi ekleyin: ${expectedRedirectUri}`;
  }
  if (combined.includes('auth/unauthorized-domain')) {
    return `Bu alan adı (${resolvedAuthDomain}) Firebase Authentication yetkili alan adları listesinde bulunmuyor. Lütfen Firebase Konsolu → Authentication → Settings → Authorized domains bölümüne ekleyin.`;
  }
  if (combined.includes('auth/operation-not-allowed')) {
    return 'Google ile giriş yöntemi Firebase projesinde etkin değil. Lütfen Firebase Konsolu → Authentication → Sign-in method bölümünden Google seçeneğini aktif edin.';
  }
  if (combined.includes('auth/missing-initial-state')) {
    return 'Tarayıcı gizlilik veya depolama kısıtlaması nedeniyle yönlendirme oturumu doğrulanamadı. Sayfayı ayrı sekmede açıp çerezlere izin verin veya "Açılır Pencere (Popup) ile Giriş Yap" seçeneğini kullanın.';
  }
  if (combined.includes('auth/web-storage-unsupported')) {
    return 'Tarayıcınız giriş için gerekli depolama özelliğini desteklemiyor veya engelliyor. Lütfen gizli mod/çerez ayarlarını kontrol edin.';
  }
  if (combined.includes('auth/redirect-cancelled-by-user')) {
    return 'Google giriş yönlendirmesi iptal edildi. Lütfen tekrar deneyin.';
  }
  if (combined.includes('auth/redirect-operation-pending')) {
    return 'Devam eden bir Google giriş işlemi var. Lütfen birkaç saniye bekleyip tekrar deneyin.';
  }
  if (combined.includes('auth/popup-closed-by-user')) {
    return 'Giriş penceresi kapatıldı. Lütfen tekrar deneyin.';
  }
  if (combined.includes('auth/popup-blocked')) {
    return 'Tarayıcınız açılır pencereyi engelledi. Yönlendirmeli Google girişini kullanın veya açılır pencerelere izin verin.';
  }
  if (combined.includes('auth/cancelled-popup-request')) {
    return 'Önceki giriş isteği iptal edildi. Lütfen tekrar deneyin.';
  }
  if (combined.includes('auth/user-disabled')) {
    return 'Bu Google hesabı Firebase üzerinde devre dışı bırakılmış.';
  }
  if (combined.includes('auth/account-exists-with-different-credential')) {
    return 'Bu e-posta adresi farklı bir giriş yöntemiyle kayıtlı.';
  }
  if (combined.includes('auth/invalid-credential')) {
    return 'Giriş bilgileri doğrulanamadı. Lütfen Google hesabınızla yeniden giriş yapın.';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'Çok fazla başarısız giriş denemesi yapıldı. Lütfen biraz bekleyip tekrar deneyin.';
  }
  if (combined.includes('auth/internal-error')) {
    return 'Kimlik doğrulama servisinde geçici bir sorun oluştu. Lütfen tekrar deneyin.';
  }
  if (
    combined.includes('auth/network-request-failed') ||
    combined.includes('network-request-failed') ||
    combined.includes('offline')
  ) {
    return 'İnternet bağlantısı kurulamadı. Lütfen bağlantınızı kontrol edin.';
  }
  if (combined.includes('storage/unauthorized')) {
    return 'Fotoğraf yükleme yetkisi reddedildi. Firebase Storage kurallarının (storage.rules) yayında olduğundan ve yetkili hesapla giriş yaptığınızdan emin olun.';
  }
  if (
    combined.includes('storage/bucket-not-found') ||
    combined.includes('storage/object-not-found')
  ) {
    return 'Firebase Storage henüz etkinleştirilmemiş görünüyor. Lütfen Firebase Konsolu üzerinden Storage servisini başlatın.';
  }
  if (combined.includes('storage/canceled')) {
    return 'Fotoğraf yükleme iptal edildi.';
  }
  if (combined.includes('storage/quota-exceeded')) {
    return 'Depolama kotası doldu.';
  }
  return code
    ? `İşlem sırasında bir hata oluştu (${code}). Lütfen tekrar deneyin.`
    : 'İşlem sırasında beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
