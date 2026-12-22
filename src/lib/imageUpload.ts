import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { storage } from './firebase';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const MAX_RAW_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB before optimization
export const MAX_OPTIMIZED_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB storage rule limit
const MAX_DIMENSION_PX = 1200;
const WEBP_QUALITY = 0.82;

export interface OptimizedImageResult {
  blob: Blob;
  contentType: 'image/webp' | 'image/jpeg';
  extension: 'webp' | 'jpg';
  width: number;
  height: number;
  originalSize: number;
  optimizedSize: number;
}

export function validateImageFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
    file.type
  );

  if (!hasValidMime || !hasValidExt) {
    return 'Yalnızca JPG, PNG veya WEBP formatında fotoğraf yükleyebilirsiniz.';
  }
  if (file.size <= 0) {
    return 'Seçilen dosya boş görünüyor.';
  }
  if (file.size > MAX_RAW_FILE_SIZE_BYTES) {
    return 'Fotoğraf boyutu en fazla 10 MB olabilir.';
  }
  return null;
}

export async function optimizeImageFile(file: File): Promise<OptimizedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error('Görsel dosyası okunamadı. Lütfen başka bir fotoğraf deneyin.'));
      element.src = objectUrl;
    });

    const scale = Math.min(
      1,
      MAX_DIMENSION_PX / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Görsel işleme başlatılamadı.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', WEBP_QUALITY)
    );

    if (webpBlob && webpBlob.type === 'image/webp' && webpBlob.size > 0) {
      return {
        blob: webpBlob,
        contentType: 'image/webp',
        extension: 'webp',
        width,
        height,
        originalSize: file.size,
        optimizedSize: webpBlob.size,
      };
    }

    const jpegBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.85)
    );
    if (!jpegBlob || jpegBlob.size === 0) {
      throw new Error('Fotoğraf optimize edilemedi.');
    }

    return {
      blob: jpegBlob,
      contentType: 'image/jpeg',
      extension: 'jpg',
      width,
      height,
      originalSize: file.size,
      optimizedSize: jpegBlob.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadMenuImage(
  file: File,
  itemKey: string,
  onProgress?: (percent: number) => void
): Promise<{ url: string; optimized: OptimizedImageResult }> {
  const optimized = await optimizeImageFile(file);

  if (optimized.optimizedSize > MAX_OPTIMIZED_SIZE_BYTES) {
    throw new Error('Optimize edilen fotoğraf boyutu 5 MB sınırını aşıyor.');
  }

  const safeKey = itemKey
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'urun';

  const fileName = `${safeKey}-${Date.now()}.${optimized.extension}`;
  const storageRef = ref(storage, `menu-images/${fileName}`);

  const url = await new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, optimized.blob, {
      contentType: optimized.contentType,
      cacheControl: 'public,max-age=31536000,immutable',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const downloadUrl = await getDownloadURL(task.snapshot.ref);
          resolve(downloadUrl);
        } catch (err) {
          reject(err);
        }
      }
    );
  });

  return { url, optimized };
}

export function isFirebaseStorageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return (
    url.includes('firebasestorage.googleapis.com') &&
    url.includes('/o/menu-images%2F')
  );
}

export async function deleteStorageImageByUrl(url: string | undefined | null): Promise<void> {
  if (!isFirebaseStorageUrl(url) || !url) return;
  try {
    const imageRef = ref(storage, url);
    await deleteObject(imageRef);
  } catch {
    // Eski görsel zaten silinmiş olabilir; ana işlemi engelleme
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
