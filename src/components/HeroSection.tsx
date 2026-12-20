import { ArrowRight, MessageCircle } from 'lucide-react';
import { ASSETS, BUSINESS } from '../data/restaurant';
import { buildQuickWhatsAppUrl } from '../utils/whatsapp';

export function HeroSection() {
  const whatsappUrl = buildQuickWhatsAppUrl();

  return (
    <section
      id="top"
      className="relative flex min-h-[90svh] w-full flex-col justify-end overflow-hidden bg-[#12110F] pt-24 pb-12 sm:min-h-[92svh] sm:pb-16 lg:pb-20"
    >
      {/* Full-bleed culinary background photograph */}
      <div className="absolute inset-0">
        <img
          src={ASSETS.heroFeast}
          alt="Gaziantep usulü Kilis tava, çıtır lahmacun ve közlenmiş kebap sofrası"
          referrerPolicy="no-referrer"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />
        {/* Measured scrim ensuring crisp >= 4.5:1 text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#12110F] via-[#12110F]/68 to-[#12110F]/38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#12110F]/85 via-[#12110F]/35 to-transparent"
        />
      </div>

      {/* Foreground content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold tracking-wide text-[#F2C21A]">
            {BUSINESS.shortLocation}
          </p>

          <h1
            className="font-display font-bold tracking-tight text-[#FAF7F0]"
            style={{
              fontSize: 'clamp(2.25rem, 4.6vw, 4rem)',
              lineHeight: 1.08,
              textWrap: 'balance',
            }}
          >
            Aradığınız tüm lezzetler,{' '}
            <span className="text-[#F2C21A]">tek bir sofrada</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#FAF7F0]/88 sm:text-lg">
            En sevdiğiniz tava çeşitlerinden kebaplara, lahmacundan pideye kadar
            aradığınız lezzet Usta Tavacı&apos;da.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href="#menu"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#F2C21A] px-6 py-3 text-sm font-bold text-[#12110F] transition-colors duration-150 hover:bg-[#DCA90A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C21A] sm:text-base"
            >
              <span>Menüyü Keşfet</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#FAF7F0]/45 bg-[#12110F]/45 px-6 py-3 text-sm font-semibold text-[#FAF7F0] backdrop-blur-sm transition-colors duration-150 hover:border-[#F2C21A] hover:text-[#F2C21A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C21A] sm:text-base"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hemen Sipariş Ver</span>
            </a>
          </div>
        </div>

        {/* Quiet unboxed metadata line separated by typographic middots */}
        <div className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#FAF7F0]/15 pt-6 text-xs text-[#BDB4A5] sm:text-sm">
          <span>Salı – Pazar: 10:00 – 22:00</span>
          <span aria-hidden="true">·</span>
          <span>Restoranda yemek ve paket servis</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-[#F2C21A]">
            {BUSINESS.googleReviewCount} Google Değerlendirmesi
          </span>
        </div>
      </div>
    </section>
  );
}
