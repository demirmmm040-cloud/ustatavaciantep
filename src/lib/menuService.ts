import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuItem,
  type MenuVariant,
} from '../data/restaurant';
import {
  db,
  handleFirestoreError,
  OperationType,
  sanitizeImageUrl,
} from './firebase';
import { deleteStorageImageByUrl } from './imageUpload';

export const LIMITS = {
  CATEGORY_ID_MAX: 64,
  CATEGORY_LABEL_MAX: 80,
  ITEM_ID_MAX: 80,
  ITEM_NAME_MAX: 120,
  DESCRIPTION_MAX: 500,
  DETAILS_MAX: 1000,
  PORTION_MAX: 80,
  PRICE_MAX: 1000000,
  IMAGE_URL_MAX: 600,
  IMAGE_ALT_MAX: 200,
  VARIANTS_MAX: 15,
} as const;

export interface FirestoreCategory {
  id: string;
  label: string;
  order: number;
  isActive: boolean;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface FirestoreMenuItem extends Omit<MenuItem, 'category'> {
  category: string;
  isActive: boolean;
  order: number;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export function slugifyId(input: string, maxLen = 60): string {
  const trMap: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
  };
  const mapped = input
    .split('')
    .map((ch) => trMap[ch] ?? ch)
    .join('')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');

  return mapped || `kayit-${Date.now()}`;
}

export function validateNumericPrice(raw: number): string | null {
  if (!Number.isFinite(raw) || Number.isNaN(raw)) {
    return 'Geçerli bir sayısal fiyat girin.';
  }
  if (raw < 0) {
    return 'Fiyat negatif olamaz.';
  }
  if (raw > LIMITS.PRICE_MAX) {
    return `Fiyat en fazla ${LIMITS.PRICE_MAX.toLocaleString('tr-TR')} TL olabilir.`;
  }
  return null;
}

function cleanVariants(variants: MenuVariant[] | undefined): MenuVariant[] | undefined {
  if (!variants || variants.length === 0) return undefined;
  return variants.slice(0, LIMITS.VARIANTS_MAX).map((v, idx) => {
    const safeId = slugifyId(v.id || v.label || `secenek-${idx + 1}`, 60);
    const cleaned: MenuVariant = {
      id: safeId,
      label: v.label.trim().slice(0, LIMITS.CATEGORY_LABEL_MAX),
      price: Math.round(Number(v.price) * 100) / 100,
    };
    const safeUrl = sanitizeImageUrl(v.image);
    if (safeUrl) {
      cleaned.image = safeUrl.slice(0, LIMITS.IMAGE_URL_MAX);
    }
    return cleaned;
  });
}

/**
 * Tek seferlik başlangıç veri aktarımı:
 * Önce kategoriler yazılır (exists() referans kontrolü için), ardından ürünler, en son meta/catalog.
 */
export async function seedInitialCatalogFromStatic(): Promise<{
  categoryCount: number;
  itemCount: number;
}> {
  const catBatch = writeBatch(db);
  MENU_CATEGORIES.forEach((cat, index) => {
    const catRef = doc(db, 'categories', cat.id);
    catBatch.set(catRef, {
      id: cat.id,
      label: cat.label.slice(0, LIMITS.CATEGORY_LABEL_MAX),
      order: index,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await catBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }

  const orderByCategory: Record<string, number> = {};
  const itemBatch = writeBatch(db);
  MENU_ITEMS.forEach((item) => {
    const catOrder = orderByCategory[item.category] ?? 0;
    orderByCategory[item.category] = catOrder + 1;

    const payload: Record<string, unknown> = {
      id: item.id,
      name: item.name.trim().slice(0, LIMITS.ITEM_NAME_MAX),
      category: item.category,
      description: item.description.trim().slice(0, LIMITS.DESCRIPTION_MAX),
      details: item.details.trim().slice(0, LIMITS.DETAILS_MAX),
      portion: item.portion.trim().slice(0, LIMITS.PORTION_MAX),
      price: Math.round(Number(item.price) * 100) / 100,
      isActive: true,
      order: catOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const safeImg = sanitizeImageUrl(item.image);
    if (safeImg) payload.image = safeImg.slice(0, LIMITS.IMAGE_URL_MAX);
    if (item.imageAlt) payload.imageAlt = item.imageAlt.trim().slice(0, LIMITS.IMAGE_ALT_MAX);
    if (item.spiceNote) payload.spiceNote = item.spiceNote;
    if (typeof item.stoneOven === 'boolean') payload.stoneOven = item.stoneOven;

    const cleanedVariants = cleanVariants(item.variants);
    if (cleanedVariants && cleanedVariants.length > 0) {
      payload.variants = cleanedVariants;
    }

    itemBatch.set(doc(db, 'menuItems', item.id), payload);
  });

  try {
    await itemBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'menuItems');
  }

  try {
    await setDoc(doc(db, 'meta', 'catalog'), {
      seeded: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/catalog');
  }

  return {
    categoryCount: MENU_CATEGORIES.length,
    itemCount: MENU_ITEMS.length,
  };
}

// --- KATEGORİ İŞLEMLERİ ---

export async function createCategory(params: {
  label: string;
  order: number;
  existingIds: string[];
}): Promise<string> {
  const trimmedLabel = params.label.trim().slice(0, LIMITS.CATEGORY_LABEL_MAX);
  if (!trimmedLabel) throw new Error('Kategori adı boş bırakılamaz.');

  let candidate = slugifyId(trimmedLabel, LIMITS.CATEGORY_ID_MAX - 6);
  let suffix = 2;
  while (params.existingIds.includes(candidate)) {
    candidate = `${slugifyId(trimmedLabel, LIMITS.CATEGORY_ID_MAX - 10)}-${suffix}`;
    suffix += 1;
  }

  const refPath = `categories/${candidate}`;
  try {
    await setDoc(doc(db, 'categories', candidate), {
      id: candidate,
      label: trimmedLabel,
      order: Math.max(0, Math.min(10000, Math.round(params.order))),
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return candidate;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, refPath);
  }
}

export async function updateCategoryLabel(
  id: string,
  label: string
): Promise<void> {
  const trimmedLabel = label.trim().slice(0, LIMITS.CATEGORY_LABEL_MAX);
  if (!trimmedLabel) throw new Error('Kategori adı boş bırakılamaz.');

  const refPath = `categories/${id}`;
  try {
    await updateDoc(doc(db, 'categories', id), {
      label: trimmedLabel,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, refPath);
  }
}

export async function toggleCategoryActive(
  id: string,
  isActive: boolean
): Promise<void> {
  const refPath = `categories/${id}`;
  try {
    await updateDoc(doc(db, 'categories', id), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, refPath);
  }
}

export async function reorderCategories(
  orderedCategories: Array<{ id: string; order: number }>
): Promise<void> {
  const batch = writeBatch(db);
  orderedCategories.forEach(({ id, order }) => {
    batch.update(doc(db, 'categories', id), {
      order: Math.max(0, Math.min(10000, Math.round(order))),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'categories');
  }
}

export async function deleteCategoryIfEmpty(id: string): Promise<void> {
  const itemsSnap = await getDocs(
    query(collection(db, 'menuItems'), where('category', '==', id), limit(1))
  );
  if (!itemsSnap.empty) {
    throw new Error(
      'Bu kategoride hâlâ ürünler bulunuyor. Önce ürünleri başka bir kategoriye taşıyın.'
    );
  }

  const refPath = `categories/${id}`;
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, refPath);
  }
}

export async function moveCategoryItemsAndDelete(
  sourceCategoryId: string,
  targetCategoryId: string
): Promise<number> {
  if (sourceCategoryId === targetCategoryId) {
    throw new Error('Farklı bir hedef kategori seçin.');
  }

  const itemsSnap = await getDocs(
    query(
      collection(db, 'menuItems'),
      where('category', '==', sourceCategoryId),
      limit(200)
    )
  );

  const batch = writeBatch(db);
  itemsSnap.docs.forEach((docSnap) => {
    batch.update(doc(db, 'menuItems', docSnap.id), {
      category: targetCategoryId,
      updatedAt: serverTimestamp(),
    });
  });

  batch.delete(doc(db, 'categories', sourceCategoryId));

  try {
    await batch.commit();
    return itemsSnap.size;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${sourceCategoryId}`);
  }
}

// --- ÜRÜN İŞLEMLERİ ---

export interface SaveMenuItemInput {
  id?: string;
  name: string;
  category: string;
  description: string;
  details: string;
  portion: string;
  price: number;
  isActive: boolean;
  order: number;
  image?: string;
  imageAlt?: string;
  spiceNote?: 'Acısız' | 'Orta Acılı' | 'Acılı' | '';
  stoneOven?: boolean;
  variants?: MenuVariant[];
}

export async function saveMenuItem(
  input: SaveMenuItemInput,
  existingIds: string[],
  previousItem?: FirestoreMenuItem | null
): Promise<string> {
  const name = input.name.trim().slice(0, LIMITS.ITEM_NAME_MAX);
  if (!name) throw new Error('Ürün adı boş bırakılamaz.');

  const priceErr = validateNumericPrice(input.price);
  if (priceErr) throw new Error(priceErr);

  const portion = input.portion.trim().slice(0, LIMITS.PORTION_MAX) || '1 Porsiyon';
  const description = input.description.trim().slice(0, LIMITS.DESCRIPTION_MAX);
  const details = (input.details.trim() || description).slice(0, LIMITS.DETAILS_MAX);
  const roundedPrice = Math.round(Number(input.price) * 100) / 100;
  const safeOrder = Math.max(0, Math.min(100000, Math.round(input.order)));
  const safeImage = sanitizeImageUrl(input.image).slice(0, LIMITS.IMAGE_URL_MAX);
  const safeImageAlt = (input.imageAlt ?? '').trim().slice(0, LIMITS.IMAGE_ALT_MAX);
  const cleanedVariants = cleanVariants(input.variants);

  if (cleanedVariants) {
    for (const v of cleanedVariants) {
      if (!v.label) throw new Error('Tüm seçeneklerin adı doldurulmalıdır.');
      const vErr = validateNumericPrice(v.price);
      if (vErr) throw new Error(`"${v.label}" seçeneği için geçerli bir fiyat girin.`);
    }
  }

  if (previousItem && input.id) {
    const updatePayload: Record<string, unknown> = {
      name,
      category: input.category,
      description,
      details,
      portion,
      price: roundedPrice,
      isActive: input.isActive,
      order: safeOrder,
      stoneOven: Boolean(input.stoneOven),
      updatedAt: serverTimestamp(),
      image: safeImage ? safeImage : deleteField(),
      imageAlt: safeImageAlt ? safeImageAlt : deleteField(),
      spiceNote:
        input.spiceNote === 'Acısız' ||
        input.spiceNote === 'Orta Acılı' ||
        input.spiceNote === 'Acılı'
          ? input.spiceNote
          : deleteField(),
      variants:
        cleanedVariants && cleanedVariants.length > 0
          ? cleanedVariants
          : deleteField(),
    };

    try {
      await updateDoc(doc(db, 'menuItems', input.id), updatePayload);
      if (previousItem.image && previousItem.image !== safeImage) {
        void deleteStorageImageByUrl(previousItem.image);
      }
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `menuItems/${input.id}`);
    }
  }

  let candidate = slugifyId(name, LIMITS.ITEM_ID_MAX - 8);
  let suffix = 2;
  while (existingIds.includes(candidate)) {
    candidate = `${slugifyId(name, LIMITS.ITEM_ID_MAX - 12)}-${suffix}`;
    suffix += 1;
  }

  const createPayload: Record<string, unknown> = {
    id: candidate,
    name,
    category: input.category,
    description,
    details,
    portion,
    price: roundedPrice,
    isActive: input.isActive,
    order: safeOrder,
    stoneOven: Boolean(input.stoneOven),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (safeImage) createPayload.image = safeImage;
  if (safeImageAlt) createPayload.imageAlt = safeImageAlt;
  if (
    input.spiceNote === 'Acısız' ||
    input.spiceNote === 'Orta Acılı' ||
    input.spiceNote === 'Acılı'
  ) {
    createPayload.spiceNote = input.spiceNote;
  }
  if (cleanedVariants && cleanedVariants.length > 0) {
    createPayload.variants = cleanedVariants;
  }

  try {
    await setDoc(doc(db, 'menuItems', candidate), createPayload);
    return candidate;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `menuItems/${candidate}`);
  }
}

export async function toggleMenuItemActive(
  id: string,
  isActive: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'menuItems', id), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `menuItems/${id}`);
  }
}

export async function deleteMenuItem(item: FirestoreMenuItem): Promise<void> {
  try {
    await deleteDoc(doc(db, 'menuItems', item.id));
    if (item.image) {
      void deleteStorageImageByUrl(item.image);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `menuItems/${item.id}`);
  }
}
