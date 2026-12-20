import { MessageCircle, ShoppingBag } from 'lucide-react';
import { ADVANTAGE_ORDER_LINE, formatTL } from '../data/restaurant';
import { buildAdvantageLineWhatsAppUrl } from '../utils/whatsapp';

interface MobileStickyBarProps {
  cartCount: number;
  subtotal: number;
  onOpenCart: () => void;
}

export function MobileStickyBar({
  cartCount,
  subtotal,
  onOpenCart,
}: MobileStickyBarProps) {
  const advantageUrl = buildAdvantageLineWhatsAppUrl();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F2C21A]/35 bg-[#12110F]/95 px-3 py-2 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex h-10 max-w-lg items-center gap-2">
        <a
          href={advantageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#F2C21A] px-3 text-xs font-bold text-[#12110F]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{ADVANTAGE_ORDER_LINE.ctaLabel}</span>
        </a>

        <button
          type="button"
          onClick={onOpenCart}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#FAF7F0]/30 px-3 text-xs font-semibold text-[#FAF7F0]"
        >
          <ShoppingBag className="h-4 w-4 shrink-0 text-[#F2C21A]" aria-hidden="true" />
          <span className="tabular-nums">
            {cartCount > 0 ? `${cartCount} · ${formatTL(subtotal)}` : 'Sepet'}
          </span>
        </button>
      </div>
    </div>
  );
}
