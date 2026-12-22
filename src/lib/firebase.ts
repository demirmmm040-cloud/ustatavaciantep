import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type User } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

export const ADMIN_EMAIL = 'tavaciusta2@gmail.com';

const app = initializeApp(firebaseConfig);

// Pass explicit firestoreDatabaseId from firebase-applet-config.json (never default)
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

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
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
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
  if (combined.includes('auth/unauthorized-domain')) {
    return 'Bu alan adı Firebase Authentication yetkili alan adları listesinde bulunmuyor. Lütfen Firebase Konsolu → Authentication → Settings → Authorized domains bölümüne site adresinizi ekleyin.';
  }
  if (combined.includes('auth/operation-not-allowed')) {
    return 'Google ile giriş yöntemi Firebase projesinde etkin değil. Lütfen Firebase Konsolu → Authentication → Sign-in method bölümünden Google seçeneğini aktif edin.';
  }
  if (combined.includes('auth/missing-initial-state')) {
    return 'Tarayıcı gizlilik veya depolama kısıtlaması nedeniyle yönlendirme oturumu doğrulanamadı. Lütfen çerezleri ve site depolama iznini kontrol edip tekrar deneyin.';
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
    return 'Tarayıcınız açılır pencereyi engelledi. Yönlendirmeli Google girişiyle tekrar deneyin.';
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
  return 'İşlem sırasında beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';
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
