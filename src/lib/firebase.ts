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
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('Quota exceeded')) {
    return 'Veritabanı günlük kullanım kotası doldu. Lütfen yarın tekrar deneyin.';
  }
  if (raw.includes('permission-denied') || raw.includes('Missing or insufficient permissions')) {
    return 'Bu işlem için yetkiniz yok. Yalnızca tavaciusta2@gmail.com hesabı değişiklik yapabilir.';
  }
  if (raw.includes('popup-closed-by-user')) {
    return 'Giriş penceresi kapatıldı. Lütfen tekrar deneyin.';
  }
  if (raw.includes('popup-blocked')) {
    return 'Tarayıcınız giriş penceresini engelledi. Lütfen açılır pencerelere izin verin.';
  }
  if (raw.includes('network-request-failed') || raw.includes('offline')) {
    return 'İnternet bağlantısı kurulamadı. Lütfen bağlantınızı kontrol edin.';
  }
  if (raw.includes('storage/unauthorized')) {
    return 'Fotoğraf yükleme yetkisi reddedildi. Firebase Storage kurallarının (storage.rules) yayında olduğundan ve yetkili hesapla giriş yaptığınızdan emin olun.';
  }
  if (raw.includes('storage/bucket-not-found') || raw.includes('storage/object-not-found')) {
    return 'Firebase Storage henüz etkinleştirilmemiş görünüyor. Lütfen Firebase Konsolu üzerinden Storage servisini başlatın.';
  }
  if (raw.includes('storage/canceled')) {
    return 'Fotoğraf yükleme iptal edildi.';
  }
  if (raw.includes('storage/quota-exceeded')) {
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
