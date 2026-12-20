import { BadgeCheck, MessageCircle } from 'lucide-react';
import { ADVANTAGE_ORDER_LINE } from '../data/restaurant';
import { buildAdvantageLineWhatsAppUrl } from '../utils/whatsapp';
import { useReveal } from '../hooks/useReveal';

const ADVANTAGE_POINTS = [
  'Aracı komisyonu olmadan doğrudan işletmeden sipariş',
  'Aynı malzeme, aynı taş fırın ve aynı porsiyon kalitesi',
  'Güncel ve daha uygun fiyat bilgisi doğrudan WhatsApp hattımızda',
];

export function AdvantageOrderBanner() {
  const { ref, visible } = useReveal<HTMLElement>();
  const whatsappUrl = buildAdvantageLineWhatsAppUrl();

  return (
    <section
      id="avantajli-hat"
      ref={ref}
      aria-labelledby="advantage-heading"
      className={`w-full overflow-x-clip bg-[#F2C21A] py-10 text-[#12110F] sm:py-16 reveal-block ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="grid w-full min-w-0 grid-cols-1 items-center gap-6 rounded-xl bg-[#12110F] p-5 text-[#FAF7F0] shadow-xl sm:gap-8 sm:p-10 lg:grid-cols-12 lg:gap-10">
          {/* Left: High-impact honest value proposition */}
          <div className="w-full min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wide text-[#F2C21A]">
              <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="break-words">Özel Avantajlı Sipariş Hattı</span>
            </div>

            <h2
              id="advantage-heading"
              className="mt-3 break-words font-display font-bold tracking-tight text-[#FAF7F0] text-[clamp(1.5rem,6vw,2.25rem)] leading-[1.16]"
              style={{ textWrap: 'balance' }}
            >
              {ADVANTAGE_ORDER_LINE.headline}
            </h2>

            <p className="mt-3 break-words text-base font-semibold leading-snug text-[#F2C21A] sm:text-lg">
              {ADVANTAGE_ORDER_LINE.message}
            </p>

            <p className="mt-3 max-w-2xl break-words text-sm leading-relaxed text-[#BDB4A5] sm:text-base">
              {ADVANTAGE_ORDER_LINE.shortNote}
            </p>

            <ul className="mt-5 grid w-full min-w-0 grid-cols-1 gap-3 text-sm text-[#FAF7F0]/90 sm:grid-cols-3 sm:gap-4">
              {ADVANTAGE_POINTS.map((point) => (
                <li
                  key={point}
                  className="min-w-0 break-words border-t border-[#FAF7F0]/15 pt-2.5 leading-snug"
                >
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Direct WhatsApp Advantageous Order Line Card */}
          <div className="flex w-full min-w-0 flex-col justify-between rounded-lg border-2 border-[#F2C21A] bg-[#1B1916] p-4 sm:p-6 lg:col-span-5">
            <div className="min-w-0">
              <p className="break-words text-xs font-semibold text-[#F2C21A]">
                WhatsApp Avantajlı Sipariş
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block max-w-full break-words tabular-nums font-display font-bold tracking-tight text-[#FAF7F0] transition-colors hover:text-[#F2C21A] text-[clamp(1.375rem,6.8vw,2.25rem)] leading-tight"
              >
                {ADVANTAGE_ORDER_LINE.displayNumber}
              </a>
              <p className="mt-1.5 break-words text-xs leading-relaxed text-[#BDB4A5]">
                Normal telefon hatlarımızdan ayrı, yalnızca avantajlı doğrudan
                WhatsApp siparişi için ayrılmış özel hattımızdır.
              </p>
            </div>

            <div className="mt-5 w-full min-w-0 sm:mt-6">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] w-full max-w-full items-center justify-center gap-2 rounded-md bg-[#F2C21A] px-3.5 py-3 text-center text-[13px] font-bold leading-snug text-[#12110F] transition-colors duration-150 hover:bg-[#DCA90A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C21A] sm:min-h-[52px] sm:px-5 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
                <span className="min-w-0 break-words">
                  WhatsApp&apos;tan {ADVANTAGE_ORDER_LINE.ctaLabel}
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
