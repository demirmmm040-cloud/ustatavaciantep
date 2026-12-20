import { BadgeCheck, Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { ADVANTAGE_ORDER_LINE, ASSETS, BUSINESS } from '../data/restaurant';
import { buildAdvantageLineWhatsAppUrl } from '../utils/whatsapp';
import { useReveal } from '../hooks/useReveal';

export function ContactSection() {
  const { ref, visible } = useReveal<HTMLElement>();
  const advantageWhatsappUrl = buildAdvantageLineWhatsAppUrl();

  return (
    <section
      id="iletisim"
      ref={ref}
      className={`bg-[#FAF7F0] py-16 text-[#171512] sm:py-24 reveal-block ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#8A6500]">
            Paket Servis ve İletişim
          </p>
          <h2
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171512] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Bizi Ziyaret Edin veya Sipariş Verin
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#595247]">
            Güvenevler&apos;deki restoranımıza kolayca ulaşmak için konum
            videomuzu izleyebilir veya paket servis için telefon ve WhatsApp
            hattımızdan yazabilirsiniz.
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Column 1: Contact Details */}
          <div className="flex flex-col justify-between rounded-lg border border-[#DFD6C5] bg-white p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-6">
              {/* Visually separated Advantageous Order Line Box */}
              <div className="rounded-lg bg-[#12110F] p-5 text-[#FAF7F0]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F2C21A]">
                  <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Avantajlı Sipariş Hattı (WhatsApp)</span>
                </div>
                <p className="mt-1.5 text-sm text-[#BDB4A5]">
                  {ADVANTAGE_ORDER_LINE.message}
                </p>
                <a
                  href={advantageWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 block tabular-nums font-display text-2xl font-bold text-[#F2C21A] transition-colors hover:text-[#FAF7F0] sm:text-3xl"
                >
                  {ADVANTAGE_ORDER_LINE.displayNumber}
                </a>
                <div className="mt-4">
                  <a
                    href={advantageWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#F2C21A] px-4 py-2.5 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>WhatsApp&apos;tan {ADVANTAGE_ORDER_LINE.ctaLabel}</span>
                  </a>
                </div>
              </div>

              <div className="space-y-5 divide-y divide-[#DFD6C5]">
                {/* Address */}
                <div className="pb-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8A6500]">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Adres</span>
                  </div>
                  <p className="mt-2 text-base font-medium leading-relaxed text-[#171512]">
                    {BUSINESS.address}
                  </p>
                </div>

                {/* Standard Phones */}
                <div className="pb-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#595247]">
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Normal Bilgi ve Telefon Hatları</span>
                  </div>
                  <div className="mt-2 flex flex-col gap-1">
                    <a
                      href={BUSINESS.phoneHref}
                      className="tabular-nums text-base font-semibold text-[#171512] transition-colors hover:text-[#8A6500]"
                    >
                      {BUSINESS.phoneDisplay}
                    </a>
                    <a
                      href={BUSINESS.altPhoneHref}
                      className="tabular-nums text-sm font-medium text-[#595247] transition-colors hover:text-[#8A6500]"
                    >
                      Alternatif: {BUSINESS.altPhoneDisplay}
                    </a>
                  </div>
                </div>

                {/* Hours */}
                <div className="pb-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8A6500]">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Çalışma Saatleri</span>
                  </div>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    {BUSINESS.hours.map((entry) => (
                      <div
                        key={entry.days}
                        className="flex items-center justify-between gap-4"
                      >
                        <dt className="font-medium text-[#171512]">{entry.days}</dt>
                        <dd className="tabular-nums font-semibold text-[#595247]">
                          {entry.time}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Services */}
                <div>
                  <p className="text-xs font-semibold text-[#8A6500]">
                    Hizmet Seçenekleri
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#595247]">
                    {BUSINESS.services.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <a
                href={BUSINESS.googleDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#12110F] bg-white px-5 py-2.5 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#12110F] hover:text-[#FAF7F0]"
              >
                <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Yol Tarifi Al</span>
              </a>
            </div>
          </div>

          {/* Column 2: Prominent Location Directions Video */}
          <div className="flex flex-col rounded-lg bg-[#12110F] p-5 text-[#FAF7F0] sm:p-7 lg:col-span-6">
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#F2C21A]">
                Konum Videosu
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-[#FAF7F0]">
                Nasıl Gelebilirsiniz?
              </h3>
            </div>

            <div className="mx-auto flex w-full max-w-[420px] flex-1 items-center overflow-hidden rounded-md bg-black">
              <video
                src={ASSETS.locationVideo}
                controls
                playsInline
                preload="metadata"
                aria-label="Usta Tavacı Güvenevler şubesi yol tarifi ve mekan videosu"
                className="aspect-[9/16] max-h-[680px] w-full object-cover"
              >
                Tarayıcınız video oynatmayı desteklemiyor.
              </video>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
