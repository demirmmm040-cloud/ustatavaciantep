import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FEATURED_SHOWCASE_ITEMS } from '../data/restaurant';
import { useReveal } from '../hooks/useReveal';

interface CulinaryProfile {
  cookingMethod: string;
  keyIngredients: string;
  servingNote: string;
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
] as const;

const CULINARY_PROFILES: Record<(typeof FEATURED_ORDER)[number], CulinaryProfile> = {
  'kilis-tava': {
    cookingMethod: 'Odun ateşli taş fırında kendi suyunda',
    keyIngredients: 'İnce zırh kıyması, patlıcan, domates, sivri biber, sarımsak',
    servingNote: 'Sıcak tırnak pide ve taze yeşillik eşliğinde',
  },
  'belen-tava': {
    cookingMethod: 'Yüksek ısılı taş fırında ağır pişirme',
    keyIngredients: 'Yumuşak kuzu kuşbaşı, arpacık soğan, kapya ve yeşil biber',
    servingNote: 'Kendi sosuyla sıcak tepside masaya gelir',
  },
  'eli-bogrunde': {
    cookingMethod: 'Bölmeli tepside taş fırın pişirme',
    keyIngredients: 'Kuzu kuşbaşı, doğranmış domates, bütün sarımsak, sivri biber',
    servingNote: 'Sıcak lavaş ve sumaklı soğan salatası ile',
  },
  'sac-tava': {
    cookingMethod: 'Kızgın döküm sac üzerinde hızlı mühürleme',
    keyIngredients: 'Kuşbaşı et, ince doğranmış biber, domates, Antep pul biberi',
    servingNote: 'Taze sıcak lavaş ekmeği ile servis edilir',
  },
  alinazik: {
    cookingMethod: 'Meşe közünde patlıcan ve ızgara kuzu eti',
    keyIngredients: 'Köz patlıcan, sarımsaklı süzme yoğurt, kuzu eti, tereyağı',
    servingNote: 'Kızgın tereyağı ve pul biber gezdirilerek sunulur',
  },
  'sarimsakli-antep-lahmacun': {
    cookingMethod: 'Kızgın taş fırın tabanında çıtır pişirme',
    keyIngredients: 'İnce el açması hamur, sarımsak, maydanoz, kapya biber, zırh kıyması',
    servingNote: 'Taze maydanoz, nane ve limon dilimleriyle',
  },
  'kusbasili-pide': {
    cookingMethod: 'Taş fırında altın rengi kızartma',
    keyIngredients: 'Günlük yoğrulan hamur, kuzu kuşbaşı, yeşil biber, olgun domates',
    servingNote: 'Fırından çıkınca kenarları tereyağlanarak dilimlenir',
  },
  'firin-beyti': {
    cookingMethod: 'Lavaşla sarılıp taş fırında üzeri kızartılarak',
    keyIngredients: 'Zırh kıyması kebap, ince lavaş, tereyağlı domates sosu, süzme yoğurt',
    servingNote: 'Közlenmiş yeşil biber ve çırpılmış yoğurt ile',
  },
};

export function FeaturedDishes() {
  const { ref, visible } = useReveal<HTMLElement>();
  const [activeIndex, setActiveIndex] = useState(0);

  const featuredItems = FEATURED_SHOWCASE_ITEMS;

  const activeItem = featuredItems[activeIndex] ?? featuredItems[0];
  const profile =
    CULINARY_PROFILES[activeItem.id as (typeof FEATURED_ORDER)[number]];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? featuredItems.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === featuredItems.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <section
      id="lezzetler"
      ref={ref}
      aria-labelledby="featured-dishes-heading"
      className={`bg-[#FAF7F0] py-16 text-[#171512] sm:py-24 reveal-block ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#DFD6C5] pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#8A6500]">
              Mutfaktan Seçkinler · Lezzet Rehberi
            </p>
            <h2
              id="featured-dishes-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171512] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Öne Çıkan Lezzetler
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#595247]">
              Her yemeğin pişirme tekniği, malzeme dengesi ve servis geleneği
              farklıdır. Usta Tavacı mutfağının imzası olan sekiz lezzeti
              yakından tanıyın.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="tabular-nums text-sm font-semibold text-[#595247]">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(featuredItems.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Önceki lezzet"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-[#DFD6C5] bg-white text-[#171512] transition-colors hover:border-[#12110F] hover:bg-[#12110F] hover:text-[#F2C21A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Sonraki lezzet"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-[#DFD6C5] bg-white text-[#171512] transition-colors hover:border-[#12110F] hover:bg-[#12110F] hover:text-[#F2C21A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Quick Selector Strip */}
        <div
          role="tablist"
          aria-label="Öne çıkan lezzet listesi"
          className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:hidden"
        >
          {featuredItems.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#12110F] text-[#F2C21A]'
                    : 'border border-[#DFD6C5] bg-white text-[#171512] hover:border-[#8A6500]'
                }`}
              >
                <span className="mr-1.5 tabular-nums opacity-75">
                  0{idx + 1}.
                </span>
                {item.name}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Editorial Showcase: Numbered Index Left + Deep Spotlight Right */}
        <div className="mt-6 grid items-stretch gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-10">
          {/* Desktop Numbered Editorial Tasting Index */}
          <div
            role="tablist"
            aria-label="Lezzet rehberi seçimi"
            className="hidden flex-col justify-between divide-y divide-[#DFD6C5] border-t border-b border-[#DFD6C5] lg:col-span-5 lg:flex"
          >
            {featuredItems.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`group flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8A6500] ${
                    isActive
                      ? 'bg-[#12110F] text-[#FAF7F0]'
                      : 'bg-transparent text-[#171512] hover:bg-[#F2ECE0]'
                  }`}
                >
                  <div className="flex min-w-0 items-baseline gap-3.5">
                    <span
                      className={`tabular-nums font-display text-sm font-bold ${
                        isActive ? 'text-[#F2C21A]' : 'text-[#8A6500]'
                      }`}
                    >
                      0{idx + 1}.
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate font-display text-lg font-bold">
                        {item.name}
                      </span>
                      <span
                        className={`mt-0.5 block truncate text-xs ${
                          isActive ? 'text-[#BDB4A5]' : 'text-[#595247]'
                        }`}
                      >
                        {item.stoneOven ? 'Taş Fırın' : 'Ocakbaşı'}
                        {item.spiceNote ? ` · ${item.spiceNote}` : ''}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 text-xs font-semibold transition-opacity ${
                      isActive
                        ? 'text-[#F2C21A] opacity-100'
                        : 'text-[#8A6500] opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    İncele
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Editorial Culinary Feature Panel (Zero prices, zero order buttons) */}
          <article
            key={activeItem.id}
            role="tabpanel"
            aria-label={activeItem.name}
            className="flex flex-col overflow-hidden rounded-xl bg-[#12110F] text-[#FAF7F0] lg:col-span-7"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1B1916]">
              {activeItem.image ? (
                <img
                  src={activeItem.image}
                  alt={activeItem.imageAlt ?? activeItem.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1B1916] px-6 text-center">
                  <span className="font-display text-2xl font-bold text-[#F2C21A]">
                    {activeItem.name}
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#12110F] via-[#12110F]/25 to-transparent"
              />
              <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-2 sm:right-8 sm:bottom-6 sm:left-8">
                <div>
                  <p className="tabular-nums text-xs font-semibold text-[#F2C21A]">
                    0{activeIndex + 1} ·{' '}
                    {activeItem.stoneOven ? 'Taş Fırın Spesiyali' : 'Ocakbaşı Klasiği'}
                    {activeItem.spiceNote ? ` · ${activeItem.spiceNote}` : ''}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#FAF7F0] sm:text-3xl">
                    {activeItem.name}
                  </h3>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-8">
              <div>
                <p className="text-base leading-relaxed text-[#FAF7F0]/90">
                  {activeItem.details}
                </p>

                {profile && (
                  <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#FAF7F0]/15 pt-6 sm:grid-cols-3">
                    <div>
                      <dt className="text-xs font-semibold text-[#F2C21A]">
                        Pişirme Yöntemi
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-[#BDB4A5]">
                        {profile.cookingMethod}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#F2C21A]">
                        Malzeme Dengesi
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-[#BDB4A5]">
                        {profile.keyIngredients}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#F2C21A]">
                        Servis Geleneği
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-[#BDB4A5]">
                        {profile.servingNote}
                      </dd>
                    </div>
                  </dl>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
