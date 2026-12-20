import { useCallback, useEffect, useMemo, useState } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  portion: string;
  image?: string;
}

const CART_STORAGE_KEY = 'usta_tavaci_cart_v1';
const NOTE_STORAGE_KEY = 'usta_tavaci_note_v1';

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CartItem =>
        x &&
        typeof x.id === 'string' &&
        typeof x.name === 'string' &&
        typeof x.price === 'number' &&
        typeof x.quantity === 'number' &&
        x.quantity > 0
    );
  } catch {
    return [];
  }
}

function loadStoredNote(): string {
  try {
    return window.localStorage.getItem(NOTE_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => loadStoredCart());
  const [note, setNote] = useState<string>(() => loadStoredNote());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTE_STORAGE_KEY, note);
    } catch {
      // ignore storage quota errors
    }
  }, [note]);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }, []);

  const addMultiple = useCallback((batch: Array<{ item: Omit<CartItem, 'quantity'>; quantity: number }>) => {
    setItems((prev) => {
      const next = [...prev];
      batch.forEach(({ item, quantity }) => {
        if (quantity <= 0) return;
        const idx = next.findIndex((i) => i.id === item.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        } else {
          next.push({ ...item, quantity });
        }
      });
      return next;
    });
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  return {
    items,
    note,
    setNote,
    isOpen,
    setIsOpen,
    addItem,
    addMultiple,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount,
    subtotal,
  };
}
