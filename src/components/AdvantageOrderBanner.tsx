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
      className={`bg-[#F2C21A] py-14 text-[#12110F] sm:py-16 reveal-block ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-xl bg-[#12110F] p-7 text-[#FAF7F0] shadow-xl sm:p-10 lg:grid-cols-12 lg:gap-10">
          {/* Left: High-impact honest value proposition */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#F2C21A]">
              <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Özel Avantajlı Sipariş Hattı</span>
            </div>

            <h2
              id="advantage-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-[#FAF7F0] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {ADVANTAGE_ORDER_LINE.headline}
            </h2>

            <p className="mt-3 text-lg font-semibold text-[#F2C21A]">
              {ADVANTAGE_ORDER_LINE.message}
            </p>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#BDB4A5] sm:text-base">
              {ADVANTAGE_ORDER_LINE.shortNote}
            </p>

            <ul className="mt-5 grid grid-cols-1 gap-2 text-sm text-[#FAF7F0]/90 sm:grid-cols-3 sm:gap-4">
              {ADVANTAGE_POINTS.map((point) => (
                <li
                  key={point}
                  className="border-t border-[#FAF7F0]/15 pt-2.5 leading-snug"
                >
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Direct WhatsApp Advantageous Order Line Card */}
          <div className="flex flex-col justify-between rounded-lg border-2 border-[#F2C21A] bg-[#1B1916] p-6 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold text-[#F2C21A]">
                WhatsApp Avantajlı Sipariş
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block tabular-nums font-display text-3xl font-bold tracking-tight text-[#FAF7F0] transition-colors hover:text-[#F2C21A] sm:text-4xl"
              >
                {ADVANTAGE_ORDER_LINE.displayNumber}
              </a>
              <p className="mt-1.5 text-xs text-[#BDB4A5]">
                Normal telefon hatlarımızdan ayrı, yalnızca avantajlı doğrudan
                WhatsApp siparişi için ayrılmış özel hattımızdır.
              </p>
            </div>

            <div className="mt-6">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#F2C21A] px-5 py-3 text-sm font-bold text-[#12110F] transition-colors duration-150 hover:bg-[#DCA90A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C21A]"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>WhatsApp&apos;tan {ADVANTAGE_ORDER_LINE.ctaLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
