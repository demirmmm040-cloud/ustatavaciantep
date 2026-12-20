import { Instagram, MapPin, Phone } from 'lucide-react';
import { ASSETS, BUSINESS } from '../data/restaurant';

export function Footer() {
  return (
    <footer className="border-t border-[#F2C21A]/20 bg-[#12110F] pb-20 pt-14 text-[#FAF7F0] lg:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded bg-white p-1">
                <img
                  src={ASSETS.logo}
                  alt="Usta Tavacı Logo"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="font-display text-xl font-bold text-[#FAF7F0]">
                  {BUSINESS.name}
                </p>
                <p className="text-xs text-[#F2C21A]">
                  {BUSINESS.shortLocation}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#BDB4A5]">
              Gaziantep&apos;te taş fırından çıkan tavalar, çıtır sarımsaklı
              lahmacunlar ve özenle hazırlanan kebaplar.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-[#F2C21A]">Hızlı Erişim</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#BDB4A5]">
              <li>
                <a href="#lezzetler" className="hover:text-[#FAF7F0]">
                  Öne Çıkan Lezzetler
                </a>
              </li>
              <li>
                <a href="#menu" className="hover:text-[#FAF7F0]">
                  Dijital Menü
                </a>
              </li>
              <li>
                <a href="#sofra" className="hover:text-[#FAF7F0]">
                  Sofranı Oluştur
                </a>
              </li>
              <li>
                <a href="#hikaye" className="hover:text-[#FAF7F0]">
                  Ustalığın Hikâyesi
                </a>
              </li>
              <li>
                <a href="#iletisim" className="hover:text-[#FAF7F0]">
                  İletişim ve Harita
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-[#F2C21A]">İletişim</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#BDB4A5]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F2C21A]" aria-hidden="true" />
                <span>{BUSINESS.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F2C21A]" aria-hidden="true" />
                <a href={BUSINESS.phoneHref} className="tabular-nums hover:text-[#FAF7F0]">
                  {BUSINESS.phoneDisplay}
                </a>
                <span aria-hidden="true">·</span>
                <a href={BUSINESS.altPhoneHref} className="tabular-nums hover:text-[#FAF7F0]">
                  {BUSINESS.altPhoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 shrink-0 text-[#F2C21A]" aria-hidden="true" />
                <a
                  href={BUSINESS.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FAF7F0]"
                >
                  {BUSINESS.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-[#FAF7F0]/10 pt-6 text-xs text-[#BDB4A5] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {BUSINESS.name}. Tüm hakları saklıdır.</p>
          <p>Salı – Pazar: 10:00 – 22:00 · Pazartesi: Kapalı</p>
        </div>
      </div>
    </footer>
  );
}
