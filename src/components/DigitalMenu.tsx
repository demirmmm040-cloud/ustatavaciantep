import { useMemo, useState } from 'react';
import { MessageCircle, Minus, Plus, Search, UtensilsCrossed } from 'lucide-react';
import {
  ADVANTAGE_ORDER_LINE,
  MENU_CATEGORIES,
  MENU_ITEMS,
  formatTL,
  type MenuCategoryId,
  type MenuItem,
} from '../data/restaurant';
import { buildAdvantageLineWhatsAppUrl } from '../utils/whatsapp';
import type { CartItem } from '../hooks/useCart';

interface DigitalMenuProps {
  cartItems: CartItem[];
  onSelectDish: (item: MenuItem) => void;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (id: string, delta: number) => void;
}

export function DigitalMenu({
  cartItems,
  onSelectDish,
  onAddToCart,
  onUpdateQty,
}: DigitalMenuProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | MenuCategoryId>('tavalar');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('tr-TR');
    return MENU_ITEMS.filter((item) => {
      const categoryOk =
        normalized.length > 0 || activeCategory === 'all' || item.category === activeCategory;
      const searchOk =
        normalized.length === 0 ||
        item.name.toLocaleLowerCase('tr-TR').includes(normalized) ||
        item.description.toLocaleLowerCase('tr-TR').includes(normalized);
      return categoryOk && searchOk;
    });
  }, [activeCategory, query]);

  const getCartQuantity = (id: string) =>
    cartItems.find((item) => item.id === id)?.quantity ?? 0;

  return (
    <section
      id="menu"
      className="bg-[#FAF7F0] py-16 text-[#171512] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#DFD6C5] pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#8A6500]">
              Dijital Menü
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171512] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Siparişinizi Seçin
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#595247]">
              Ürünlerin üzerine tıklayarak detaylarını inceleyebilir, sepetinizi
              oluşturup tek dokunuşla WhatsApp üzerinden siparişinizi
              iletebilirsiniz.
            </p>
          </div>

          <div className="w-full lg:w-72">
            <label htmlFor="menu-search" className="sr-only">
              Menüde ara
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#595247]"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Yemek veya içecek ara..."
                className="min-h-[44px] w-full rounded-md border border-[#DFD6C5] bg-white pr-3.5 pl-10 text-sm text-[#171512] placeholder:text-[#7A7266] transition-colors focus:border-[#8A6500] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs (Functional interactive buttons) */}
        <div
          role="tablist"
          aria-label="Menü kategorileri"
          className="mt-6 flex gap-2 overflow-x-auto pb-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => {
              setActiveCategory('all');
              setQuery('');
            }}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500] ${
              activeCategory === 'all' && !query
                ? 'bg-[#12110F] text-[#F2C21A]'
                : 'border border-[#DFD6C5] bg-white text-[#171512] hover:border-[#8A6500]'
            }`}
          >
            Tümü
          </button>
          {MENU_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id && !query;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(category.id);
                  setQuery('');
                }}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500] ${
                  isActive
                    ? 'bg-[#12110F] text-[#F2C21A]'
                    : 'border border-[#DFD6C5] bg-white text-[#171512] hover:border-[#8A6500]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {/* Price Transparency Note */}
        <p className="mt-4 text-xs text-[#595247]">
          Bilgi: Listelenen fiyatlar güncellenebilir örnek fiyatlardır. Güncel
          tutarlar sipariş sırasında WhatsApp veya telefon üzerinden teyit
          edilir.
        </p>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-lg border border-[#DFD6C5] bg-[#F2ECE0] px-6 py-12 text-center">
            <p className="font-display text-lg font-bold text-[#171512]">
              Aradığınız lezzet bulunamadı
            </p>
            <p className="mt-1 text-sm text-[#595247]">
              Farklı bir kelime deneyebilir veya tüm kategorilere
              dönebilirsiniz.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 min-h-[40px] rounded-md bg-[#12110F] px-5 py-2 text-sm font-semibold text-[#F2C21A] hover:bg-[#26231E]"
            >
              Tüm Menüyü Göster
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const qty = getCartQuantity(item.id);
              const categoryLabel =
                MENU_CATEGORIES.find((c) => c.id === item.category)?.label ?? '';

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#DFD6C5] bg-white transition-colors duration-150 hover:border-[#A67C00]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectDish(item)}
                      className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8A6500]"
                      aria-label={`${item.name} detaylarını aç`}
                    >
                      {item.image ? (
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#1B1916]">
                          <img
                            src={item.image}
                            alt={item.imageAlt ?? item.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[16/6] w-full flex-col justify-between bg-[#1B1916] p-5">
                          <UtensilsCrossed
                            className="h-5 w-5 text-[#F2C21A]"
                            aria-hidden="true"
                          />
                          <div className="flex items-end justify-between gap-4">
                            <span className="font-display text-xl font-bold text-[#FAF7F0]">
                              {item.name}
                            </span>
                            <span className="shrink-0 text-xs font-medium text-[#BDB4A5]">
                              {item.portion}
                            </span>
                          </div>
                        </div>
                      )}
                    </button>

                    <div className="p-5 pb-0">
                      <div className="flex items-center gap-2 text-xs text-[#595247]">
                        <span>{categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.portion}</span>
                        {item.spiceNote && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.spiceNote}</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold text-[#171512]">
                        <button
                          type="button"
                          onClick={() => onSelectDish(item)}
                          className="text-left transition-colors hover:text-[#8A6500]"
                        >
                          {item.name}
                        </button>
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-[#595247]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#DFD6C5]/80 px-5 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="tabular-nums text-lg font-bold text-[#171512]">
                        {formatTL(item.price)}
                      </span>

                      {qty > 0 ? (
                        <div className="inline-flex items-center rounded-md border border-[#12110F] bg-[#FAF7F0]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="flex h-9 w-9 items-center justify-center text-[#12110F] transition-colors hover:bg-[#F2C21A]"
                            aria-label={`${item.name} adedini azalt`}
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="min-w-[2rem] text-center tabular-nums text-sm font-bold text-[#12110F]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="flex h-9 w-9 items-center justify-center text-[#12110F] transition-colors hover:bg-[#F2C21A]"
                            aria-label={`${item.name} adedini artır`}
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddToCart(item)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#12110F] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#12110F] transition-colors duration-150 hover:bg-[#12110F] hover:text-[#FAF7F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500] sm:text-sm"
                        >
                          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Sepete Ekle</span>
                        </button>
                      )}
                    </div>

                    {/* Visually distinct Advantageous Order Line action */}
                    <a
                      href={buildAdvantageLineWhatsAppUrl(item.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 flex min-h-[38px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#F2C21A] px-3 py-2 text-xs font-bold text-[#12110F] transition-colors duration-150 hover:bg-[#DCA90A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{ADVANTAGE_ORDER_LINE.ctaLabel} (Daha Uygun)</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
