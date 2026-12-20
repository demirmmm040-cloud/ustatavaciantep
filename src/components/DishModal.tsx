import { useEffect, useState } from 'react';
import { MessageCircle, Minus, Plus, UtensilsCrossed, X } from 'lucide-react';
import {
  ADVANTAGE_ORDER_LINE,
  MENU_CATEGORIES,
  formatTL,
  type MenuItem,
} from '../data/restaurant';
import { buildAdvantageLineWhatsAppUrl, buildWhatsAppOrderUrl } from '../utils/whatsapp';

interface DishModalProps {
  dish: MenuItem | null;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number) => void;
}

export function DishModal({ dish, onClose, onAddToCart }: DishModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [dish?.id]);

  useEffect(() => {
    if (!dish) return;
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
  }, [dish, onClose]);

  if (!dish) return null;

  const categoryLabel =
    MENU_CATEGORIES.find((c) => c.id === dish.category)?.label ?? '';

  const lineTotal = dish.price * quantity;
  const directWhatsappUrl = buildWhatsAppOrderUrl({
    items: [{ name: dish.name, quantity, price: dish.price }],
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Detay penceresini kapat"
        className="absolute inset-0 bg-[#12110F]/80 backdrop-blur-sm"
      />

      {/* Modal Panel */}
      <div className="relative z-10 max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-lg bg-[#FAF7F0] text-[#171512] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#12110F]/85 text-[#FAF7F0] transition-colors hover:bg-[#F2C21A] hover:text-[#12110F]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {dish.image ? (
          <div className="aspect-[16/10] w-full overflow-hidden bg-[#1B1916]">
            <img
              src={dish.image}
              alt={dish.imageAlt ?? dish.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-[16/6] w-full flex-col justify-between bg-[#1B1916] p-6">
            <UtensilsCrossed className="h-6 w-6 text-[#F2C21A]" aria-hidden="true" />
            <span className="font-display text-2xl font-bold text-[#FAF7F0]">
              {dish.name}
            </span>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#595247]">
            <span className="font-semibold text-[#8A6500]">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{dish.portion}</span>
            {dish.stoneOven && (
              <>
                <span aria-hidden="true">·</span>
                <span>Taş Fırın</span>
              </>
            )}
            {dish.spiceNote && (
              <>
                <span aria-hidden="true">·</span>
                <span>{dish.spiceNote}</span>
              </>
            )}
          </div>

          <h2
            id="dish-modal-title"
            className="mt-2 font-display text-2xl font-bold text-[#171512] sm:text-3xl"
          >
            {dish.name}
          </h2>

          <p className="mt-3 text-base leading-relaxed text-[#595247]">
            {dish.details}
          </p>

          <p className="mt-3 text-xs text-[#7A7266]">
            Not: Gösterilen tutar güncellenebilir örnek fiyattır.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DFD6C5] pt-6">
            <div className="inline-flex items-center rounded-md border border-[#12110F] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center text-[#12110F] transition-colors hover:bg-[#F2C21A]"
                aria-label="Adedi azalt"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-[2.5rem] text-center tabular-nums text-base font-bold text-[#12110F]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-11 w-11 items-center justify-center text-[#12110F] transition-colors hover:bg-[#F2C21A]"
                aria-label="Adedi artır"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="text-right">
              <p className="text-xs text-[#595247]">Tahmini Tutar</p>
              <p className="tabular-nums font-display text-2xl font-bold text-[#171512]">
                {formatTL(lineTotal)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <a
              href={buildAdvantageLineWhatsAppUrl(dish.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[#F2C21A] px-5 py-3 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{ADVANTAGE_ORDER_LINE.ctaLabel} (WhatsApp)</span>
            </a>

            <button
              type="button"
              onClick={() => {
                onAddToCart(dish, quantity);
                onClose();
              }}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-md border border-[#12110F] bg-white px-5 py-3 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#F2ECE0]"
            >
              Sepete Ekle · {formatTL(lineTotal)}
            </button>
          </div>

          <a
            href={directWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block text-center text-xs font-medium text-[#595247] underline-offset-2 hover:text-[#12110F] hover:underline"
          >
            Standart WhatsApp ile {quantity} adet sipariş detayı gönder
          </a>
        </div>
      </div>
    </div>
  );
}
