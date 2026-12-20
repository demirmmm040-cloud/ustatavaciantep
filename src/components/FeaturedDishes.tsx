import { ArrowRight } from 'lucide-react';
import { MENU_ITEMS, type MenuItem } from '../data/restaurant';
import { useReveal } from '../hooks/useReveal';

interface FeaturedDishesProps {
  onSelectDish: (item: MenuItem) => void;
}

const FEATURED_ORDER = [
  'kilis-tava',
  'belen-tava',
  'eli-bogrunde',
  'sac-tava',
  'alinazik',
  'sarimsakli-antep-lahmacun',
  'kusbasili-pide',
  'firin-beyti',
];

export function FeaturedDishes({ onSelectDish }: FeaturedDishesProps) {
  const { ref, visible } = useReveal<HTMLElement>();

  const featuredItems = FEATURED_ORDER.map((id) =>
    MENU_ITEMS.find((item) => item.id === id)
  ).filter((item): item is MenuItem => Boolean(item));

  return (
    <section
      id="lezzetler"
      ref={ref}
      className={`bg-[#FAF7F0] py-16 text-[#171512] sm:py-24 reveal-block ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DFD6C5] pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#8A6500]">
              Mutfaktan Seçkinler
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171512] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Öne Çıkan Lezzetler
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#595247]">
              Taş fırında ağır pişen tavalardan çıtır sarımsaklı Antep
              lahmacununa, mutfağımızın öne çıkan yemeklerini ve hazırlanış
              detaylarını tanıyın.
            </p>
          </div>
          <a
            href="#menu"
            className="inline-flex shrink-0 items-center self-start whitespace-nowrap border-b border-[#171512] pb-1 text-sm font-semibold text-[#171512] transition-colors hover:border-[#8A6500] hover:text-[#8A6500] md:self-auto"
          >
            Sipariş Menüsüne Dön
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featuredItems.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectDish(item)}
                  className="block w-full overflow-hidden rounded-lg bg-[#1B1916] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
                  aria-label={`${item.name} hakkında detayları gör`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.imageAlt ?? item.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#1B1916] px-4 text-center">
                        <span className="font-display text-xl font-bold text-[#F2C21A]">
                          {item.name}
                        </span>
                      </div>
                    )}
                  </div>
                </button>

                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#595247]">
                  <span className="font-semibold text-[#8A6500]">
                    {item.stoneOven ? 'Taş Fırın' : 'Ocakbaşı'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.portion}</span>
                  {item.spiceNote && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.spiceNote}</span>
                    </>
                  )}
                </div>

                <h3 className="mt-1.5 font-display text-xl font-bold text-[#171512]">
                  <button
                    type="button"
                    onClick={() => onSelectDish(item)}
                    className="text-left transition-colors hover:text-[#8A6500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
                  >
                    {item.name}
                  </button>
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#595247]">
                  {item.details}
                </p>
              </div>

              <div className="mt-4 border-t border-[#DFD6C5] pt-3.5">
                <button
                  type="button"
                  onClick={() => onSelectDish(item)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#12110F] transition-colors duration-150 hover:text-[#8A6500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
                >
                  <span>Yemek Bilgisi ve Sipariş</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
