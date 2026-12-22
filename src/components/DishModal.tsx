import { useEffect, useState } from 'react';
import { MessageCircle, Minus, Plus, X } from 'lucide-react';
import {
  ADVANTAGE_ORDER_LINE,
  MENU_CATEGORIES,
  formatTL,
  type MenuCategory,
  type MenuItem,
  type MenuVariant,
} from '../data/restaurant';
import { buildAdvantageLineWhatsAppUrl, buildWhatsAppOrderUrl } from '../utils/whatsapp';

interface DishModalProps {
  dish: MenuItem | null;
  categories?: MenuCategory[];
  initialVariantId?: string;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number, variant?: MenuVariant) => void;
}

export function DishModal({
  dish,
  categories = MENU_CATEGORIES,
  initialVariantId,
  onClose,
  onAddToCart,
}: DishModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    initialVariantId
  );

  useEffect(() => {
    setQuantity(1);
    if (dish?.variants && dish.variants.length > 0) {
      const valid = dish.variants.find((v) => v.id === initialVariantId);
      setSelectedVariantId(valid ? valid.id : dish.variants[0].id);
    } else {
      setSelectedVariantId(undefined);
    }
  }, [dish, initialVariantId]);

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
    categories.find((c) => c.id === dish.category)?.label ?? '';

  const activeVariant =
    dish.variants && dish.variants.length > 0
      ? dish.variants.find((v) => v.id === selectedVariantId) ?? dish.variants[0]
      : undefined;

  const unitPrice = activeVariant ? activeVariant.price : dish.price;
  const displayImage = activeVariant?.image ?? dish.image;
  const orderLabel = activeVariant
    ? `${dish.name} (${activeVariant.label})`
    : dish.name;

  const lineTotal = unitPrice * quantity;
  const directWhatsappUrl = buildWhatsAppOrderUrl({
    items: [{ name: orderLabel, quantity, price: unitPrice }],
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

        {displayImage && (
          <div className="aspect-[16/10] w-full overflow-hidden bg-[#1B1916]">
            <img
              src={displayImage}
              alt={activeVariant ? `${dish.name} - ${activeVariant.label}` : (dish.imageAlt ?? dish.name)}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 pr-10 text-xs text-[#595247]">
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

          {/* Variant Selector inside Modal */}
          {dish.variants && dish.variants.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold text-[#171512]">
                Seçenek Belirleyin
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {dish.variants.map((variant) => {
                  const isSelected = activeVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`min-h-[40px] rounded-md px-3.5 py-2 text-sm font-semibold transition-colors ${
                        isSelected
                          ? 'bg-[#12110F] text-[#F2C21A]'
                          : 'border border-[#DFD6C5] bg-white text-[#171512] hover:border-[#8A6500]'
                      }`}
                    >
                      <span>{variant.label}</span>
                      <span className="ml-2 tabular-nums opacity-85">
                        {formatTL(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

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
              <p className="text-xs text-[#595247]">Toplam Tutar</p>
              <p className="tabular-nums font-display text-2xl font-bold text-[#171512]">
                {formatTL(lineTotal)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <a
              href={buildAdvantageLineWhatsAppUrl(orderLabel)}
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
                onAddToCart(dish, quantity, activeVariant);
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
            WhatsApp ile {quantity} adet sipariş detayı gönder
          </a>
        </div>
      </div>
    </div>
  );
}
