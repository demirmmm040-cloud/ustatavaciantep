import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { ASSETS, BUSINESS } from '../data/restaurant';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#menu', label: 'Menü' },
  { href: '#sofra', label: 'Sofranı Oluştur' },
  { href: '#hikaye', label: 'Hikâyemiz' },
  { href: '#lezzetler', label: 'Lezzetler' },
  { href: '#iletisim', label: 'İletişim' },
];

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileMenuOpen
          ? 'bg-[#12110F]/95 border-b border-[#F2C21A]/20 backdrop-blur-md'
          : 'bg-gradient-to-b from-[#12110F]/85 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-16 lg:gap-8 lg:px-8">
        {/* Zone 1: Brand mark using the exact provided Usta Tavacı logo */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-3 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C21A]"
          aria-label="Usta Tavacı Ana Sayfa"
        >
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded bg-white p-0.5 sm:h-10 sm:w-10">
            <img
              src={ASSETS.logo}
              alt="Usta Tavacı Logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#FAF7F0] sm:text-xl">
            {BUSINESS.name}
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Ana menü"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#FAF7F0]/85 transition-colors duration-150 hover:text-[#F2C21A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C21A]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-[#F2C21A] px-3.5 py-2 text-xs font-bold text-[#12110F] transition-colors duration-150 hover:bg-[#DCA90A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C21A] sm:px-4 sm:text-sm"
            aria-label={`Sepeti aç (${cartCount} ürün)`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sepet</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-bold">({cartCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#FAF7F0] transition-colors hover:bg-[#26231E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C21A] lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobil navigasyon"
          className="border-t border-[#FAF7F0]/10 bg-[#12110F] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-[#FAF7F0]/90 transition-colors hover:bg-[#26231E] hover:text-[#F2C21A]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
