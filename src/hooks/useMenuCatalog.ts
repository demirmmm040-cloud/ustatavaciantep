import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
} from '../data/restaurant';
import {
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import type { FirestoreCategory, FirestoreMenuItem } from '../lib/menuService';

/**
 * Ziyaretçi sitesi için gerçek zamanlı menü kancası.
 * Tek kaynak olarak Firestore'u dinler. Henüz ilk aktarım (meta/catalog -> seeded: true)
 * yapılmamışsa sitenin boş görünmemesi için varsayılan resmi menüyü gösterir.
 * İlk aktarım tamamlandıktan sonra %100 Firestore verisini (yalnızca aktif kayıtları) yansıtır.
 */
export function usePublicMenuCatalog(): {
  categories: MenuCategory[];
  items: MenuItem[];
  isLiveFromDb: boolean;
} {
  const [seeded, setSeeded] = useState<boolean>(false);
  const [dbCategories, setDbCategories] = useState<FirestoreCategory[]>([]);
  const [dbItems, setDbItems] = useState<FirestoreMenuItem[]>([]);

  useEffect(() => {
    void testConnection();

    const unsubMeta = onSnapshot(
      doc(db, 'meta', 'catalog'),
      (snap) => {
        setSeeded(snap.exists() && snap.data()?.seeded === true);
      },
      (error) => {
        console.warn('Katalog durum bilgisi okunamadı:', error);
      }
    );

    const catQuery = query(
      collection(db, 'categories'),
      where('isActive', '==', true),
      limit(50)
    );
    const unsubCats = onSnapshot(
      catQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => d.data() as FirestoreCategory)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setDbCategories(list);
      },
      (error) => {
        console.warn('Aktif kategoriler okunamadı:', error);
      }
    );

    const itemQuery = query(
      collection(db, 'menuItems'),
      where('isActive', '==', true),
      limit(200)
    );
    const unsubItems = onSnapshot(
      itemQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => d.data() as FirestoreMenuItem)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setDbItems(list);
      },
      (error) => {
        console.warn('Aktif ürünler okunamadı:', error);
      }
    );

    return () => {
      unsubMeta();
      unsubCats();
      unsubItems();
    };
  }, []);

  if (!seeded) {
    return {
      categories: MENU_CATEGORIES,
      items: MENU_ITEMS,
      isLiveFromDb: false,
    };
  }

  const activeCategoryIds = new Set(dbCategories.map((c) => c.id));
  const categories: MenuCategory[] = dbCategories.map((c) => ({
    id: c.id,
    label: c.label,
  }));

  const items: MenuItem[] = dbItems
    .filter((item) => activeCategoryIds.has(item.category))
    .map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      details: item.details,
      portion: item.portion,
      price: item.price,
      variants: item.variants,
      image: item.image,
      imageAlt: item.imageAlt,
      spiceNote: item.spiceNote,
      stoneOven: item.stoneOven,
    }));

  return {
    categories,
    items,
    isLiveFromDb: true,
  };
}

/**
 * Admin paneli için gerçek zamanlı tüm kategori ve ürün listesi kancası.
 * Yalnızca yetkili admin (tavaciusta2@gmail.com) doğrulandığında dinleyicileri başlatır.
 */
export function useAdminMenuCatalog(enabled: boolean): {
  categories: FirestoreCategory[];
  items: FirestoreMenuItem[];
  seeded: boolean;
  loading: boolean;
  error: string | null;
} {
  const [categories, setCategories] = useState<FirestoreCategory[]>([]);
  const [items, setItems] = useState<FirestoreMenuItem[]>([]);
  const [seeded, setSeeded] = useState<boolean>(false);
  const [catsLoaded, setCatsLoaded] = useState(false);
  const [itemsLoaded, setItemsLoaded] = useState(false);
  const [metaLoaded, setMetaLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setCategories([]);
      setItems([]);
      setSeeded(false);
      setCatsLoaded(false);
      setItemsLoaded(false);
      setMetaLoaded(false);
      setError(null);
      return;
    }

    const unsubMeta = onSnapshot(
      doc(db, 'meta', 'catalog'),
      (snap) => {
        setSeeded(snap.exists() && snap.data()?.seeded === true);
        setMetaLoaded(true);
      },
      (err) => {
        setError(err.message);
        setMetaLoaded(true);
        handleFirestoreError(err, OperationType.GET, 'meta/catalog');
      }
    );

    const catQuery = query(collection(db, 'categories'), limit(50));
    const unsubCats = onSnapshot(
      catQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => d.data() as FirestoreCategory)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setCategories(list);
        setCatsLoaded(true);
      },
      (err) => {
        setError(err.message);
        setCatsLoaded(true);
        handleFirestoreError(err, OperationType.LIST, 'categories');
      }
    );

    const itemQuery = query(collection(db, 'menuItems'), limit(200));
    const unsubItems = onSnapshot(
      itemQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => d.data() as FirestoreMenuItem)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setItems(list);
        setItemsLoaded(true);
      },
      (err) => {
        setError(err.message);
        setItemsLoaded(true);
        handleFirestoreError(err, OperationType.LIST, 'menuItems');
      }
    );

    return () => {
      unsubMeta();
      unsubCats();
      unsubItems();
    };
  }, [enabled]);

  return {
    categories,
    items,
    seeded,
    loading: enabled && (!catsLoaded || !itemsLoaded || !metaLoaded),
    error,
  };
}
