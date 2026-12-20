import { useEffect } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatTL } from '../data/restaurant';
import type { CartItem } from '../hooks/useCart';
import { buildWhatsAppOrderUrl } from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  note: string;
  subtotal: number;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onChangeNote: (note: string) => void;
}

export function CartDrawer({
  isOpen,
  items,
  note,
  subtotal,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onChangeNote,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const whatsappUrl = buildWhatsAppOrderUrl({
    items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
    note,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Sepeti kapat"
        className="absolute inset-0 bg-[#12110F]/75 backdrop-blur-sm"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F0] text-[#171512] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFD6C5] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#8A6500]" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="font-display text-xl font-bold">
              Sipariş Sepetim
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-10 w-10 items-center justify-center rounded-md text-[#171512] transition-colors hover:bg-[#F2ECE0]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#BDB4A5]" aria-hidden="true" />
              <p className="mt-4 font-display text-lg font-bold text-[#171512]">
                Sepetiniz henüz boş
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#595247]">
                Menüden beğendiğiniz lezzetleri ekleyin ya da &ldquo;Sofranı
                Oluştur&rdquo; bölümünden hazır sofra önerisi alın.
              </p>
              <a
                href="#menu"
                onClick={onClose}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#12110F] px-5 py-2.5 text-sm font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E]"
              >
                Menüye Git
              </a>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between pb-3">
                <span className="text-xs font-medium text-[#595247]">
                  {items.length} çeşit ürün
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-[#8A6500] transition-colors hover:text-[#12110F]"
                >
                  Sepeti Temizle
                </button>
              </div>

              <ul className="divide-y divide-[#DFD6C5] border-t border-b border-[#DFD6C5]">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3.5 py-4">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 shrink-0 rounded-md object-cover bg-[#1B1916]"
                      />
                    )}

                    <div className="flex flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold leading-snug text-[#171512]">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#595247]">
                            {item.portion} · {formatTL(item.price)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`${item.name} ürününü kaldır`}
                          className="p-1 text-[#7A7266] transition-colors hover:text-[#12110F]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#DFD6C5] bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`${item.name} adedini azalt`}
                            className="flex h-8 w-8 items-center justify-center text-[#171512] hover:bg-[#F2C21A]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[1.8rem] text-center tabular-nums text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`${item.name} adedini artır`}
                            className="flex h-8 w-8 items-center justify-center text-[#171512] hover:bg-[#F2C21A]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="tabular-nums text-sm font-bold text-[#171512]">
                          {formatTL(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <label
                  htmlFor="cart-note"
                  className="block text-sm font-semibold text-[#171512]"
                >
                  Sipariş Notu
                </label>
                <textarea
                  id="cart-note"
                  rows={3}
                  value={note}
                  onChange={(e) => onChangeNote(e.target.value)}
                  placeholder="Adres detayı, acı tercihi, içecek seçimi veya eklemek istediğiniz not..."
                  className="mt-2 w-full rounded-md border border-[#DFD6C5] bg-white px-3.5 py-2.5 text-sm text-[#171512] placeholder:text-[#7A7266] focus:border-[#8A6500] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#DFD6C5] bg-white px-5 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#595247]">
                Tahmini Toplam
              </span>
              <span className="tabular-nums font-display text-2xl font-bold text-[#12110F]">
                {formatTL(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#595247]">
              Örnek fiyatlar üzerinden hesaplanmıştır; güncel tutar WhatsApp
              onayında teyit edilir.
            </p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-md bg-[#F2C21A] px-5 py-3 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Siparişi WhatsApp ile Gönder</span>
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
