import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import {
  GUEST_COUNT_OPTIONS,
  MEAL_FOCUS_OPTIONS,
  SIDE_OPTIONS,
  buildRecommendedTable,
  formatTL,
  getMenuItemById,
  type GuestCountKey,
  type MealFocusKey,
  type MenuItem,
  type SideOptionItem,
} from '../data/restaurant';
import { buildWhatsAppOrderUrl } from '../utils/whatsapp';
import type { CartItem } from '../hooks/useCart';

interface TableBuilderProps {
  items: MenuItem[];
  onAddTableToCart: (
    batch: Array<{ item: Omit<CartItem, 'quantity'>; quantity: number }>,
    notePrefix: string
  ) => void;
}

const STEPS = [
  { id: 1, label: 'Kişi Sayısı' },
  { id: 2, label: 'Sofra Tercihi' },
  { id: 3, label: 'Yan Ürünler' },
] as const;

export function TableBuilder({ items, onAddTableToCart }: TableBuilderProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [guests, setGuests] = useState<GuestCountKey>('2');
  const [focus, setFocus] = useState<MealFocusKey>('karisik');
  const [selectedSides, setSelectedSides] = useState<Array<SideOptionItem['key']>>([
    'ayran',
    'salata',
  ]);
  const [tableNote, setTableNote] = useState('');

  const recommendation = useMemo(
    () => buildRecommendedTable(guests, focus, selectedSides, items),
    [guests, focus, selectedSides, items]
  );

  const guestMeta = GUEST_COUNT_OPTIONS.find((g) => g.key === guests) ?? GUEST_COUNT_OPTIONS[1];
  const focusMeta = MEAL_FOCUS_OPTIONS.find((f) => f.key === focus) ?? MEAL_FOCUS_OPTIONS[4];
  const perPersonEstimate = Math.round(recommendation.total / guestMeta.servings);

  const toggleSide = (key: SideOptionItem['key']) => {
    setSelectedSides((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleAddToCart = () => {
    const batch = [...recommendation.mains, ...recommendation.sides].map((rec) => {
      const fullItem = getMenuItemById(rec.itemId, items);
      return {
        item: {
          id: rec.itemId,
          name: rec.name,
          price: rec.unitPrice,
          portion: rec.portion,
          image: fullItem?.image,
        },
        quantity: rec.quantity,
      };
    });

    const summaryPrefix = `Sofranı Oluştur: ${guestMeta.label}, ${focusMeta.label}${
      tableNote.trim() ? ` (${tableNote.trim()})` : ''
    }`;
    onAddTableToCart(batch, summaryPrefix);
  };

  const whatsappUrl = buildWhatsAppOrderUrl({
    headerTitle: `Merhaba Usta Tavacı, "Sofranı Oluştur" ile hazırladığım sofrayı sipariş etmek istiyorum (${guestMeta.label} – ${focusMeta.label}):`,
    items: [...recommendation.mains, ...recommendation.sides].map((rec) => ({
      name: rec.name,
      quantity: rec.quantity,
      price: rec.unitPrice,
    })),
    note: tableNote,
  });

  const handleReset = () => {
    setGuests('2');
    setFocus('karisik');
    setSelectedSides(['ayran', 'salata']);
    setTableNote('');
    setStep(1);
  };

  return (
    <section id="sofra" className="bg-[#12110F] py-16 text-[#FAF7F0] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#FAF7F0]/12 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#F2C21A]">
              Kişiye Özel Öneri
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#FAF7F0] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Sofranı Oluştur
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#BDB4A5]">
              Kişi sayınızı ve damak zevkinizi seçin; sizin için en dengeli
              Gaziantep sofrasını ve tahmini tutarı anında hesaplayalım.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start whitespace-nowrap text-sm font-medium text-[#BDB4A5] transition-colors hover:text-[#F2C21A] md:self-auto"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Seçimleri Sıfırla</span>
          </button>
        </div>

        {/* Interactive Step Navigation */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Step-by-step interactive configurator */}
          <div className="flex flex-col lg:col-span-7">
            <div className="grid grid-cols-3 gap-2 border-b border-[#FAF7F0]/12 pb-5">
              {STEPS.map((s) => {
                const isActive = step === s.id;
                const isCompleted = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`flex min-h-[44px] flex-col items-start justify-center rounded-md px-3 py-2 text-left transition-colors sm:flex-row sm:items-center sm:gap-2.5 ${
                      isActive
                        ? 'bg-[#F2C21A] text-[#12110F]'
                        : isCompleted
                        ? 'bg-[#26231E] text-[#F2C21A] hover:bg-[#2F2B24]'
                        : 'bg-[#1B1916] text-[#BDB4A5] hover:bg-[#26231E]'
                    }`}
                  >
                    <span className="tabular-nums text-xs font-bold">
                      {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : `0${s.id}.`}
                    </span>
                    <span className="truncate text-xs font-bold sm:text-sm">
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex-1">
              {step === 1 && (
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#FAF7F0]">
                    1. Kaç kişilik bir sofra hazırlayalım?
                  </h3>
                  <p className="mt-2 text-sm text-[#BDB4A5]">
                    Porsiyon ve yan ürün adetleri kişi sayısına göre otomatik
                    dengelenir.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {GUEST_COUNT_OPTIONS.map((opt) => {
                      const active = guests === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setGuests(opt.key)}
                          className={`flex min-h-[82px] flex-col items-start justify-between rounded-lg border p-4 text-left transition-colors duration-150 ${
                            active
                              ? 'border-[#F2C21A] bg-[#F2C21A] text-[#12110F]'
                              : 'border-[#FAF7F0]/15 bg-[#1B1916] text-[#FAF7F0] hover:border-[#F2C21A]/60'
                          }`}
                        >
                          <span className="font-display text-xl font-bold">
                            {opt.label}
                          </span>
                          <span
                            className={`text-xs ${
                              active ? 'text-[#12110F]/80' : 'text-[#BDB4A5]'
                            }`}
                          >
                            {active ? 'Seçildi' : 'Seç'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#FAF7F0]">
                    2. Ne yemek istersiniz?
                  </h3>
                  <p className="mt-2 text-sm text-[#BDB4A5]">
                    Ana odak tercihinize göre en uyumlu Gaziantep ürünlerini
                    bir araya getiririz.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {MEAL_FOCUS_OPTIONS.map((opt) => {
                      const active = focus === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setFocus(opt.key)}
                          className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors duration-150 ${
                            active
                              ? 'border-[#F2C21A] bg-[#F2C21A] text-[#12110F]'
                              : 'border-[#FAF7F0]/15 bg-[#1B1916] text-[#FAF7F0] hover:border-[#F2C21A]/60'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className="font-display text-lg font-bold">
                              {opt.label}
                            </span>
                            {active && (
                              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                          </div>
                          <p
                            className={`mt-1.5 text-sm leading-relaxed ${
                              active ? 'text-[#12110F]/85' : 'text-[#BDB4A5]'
                            }`}
                          >
                            {opt.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#FAF7F0]">
                    3. Yan ürünleri seçin
                  </h3>
                  <p className="mt-2 text-sm text-[#BDB4A5]">
                    Birden fazla eşlikçi ekleyebilir veya istemediğinizi
                    çıkarabilirsiniz.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {SIDE_OPTIONS.map((side) => {
                      const active = selectedSides.includes(side.key);
                      return (
                        <button
                          key={side.key}
                          type="button"
                          onClick={() => toggleSide(side.key)}
                          aria-pressed={active}
                          className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors duration-150 ${
                            active
                              ? 'border-[#F2C21A] bg-[#26231E] text-[#FAF7F0]'
                              : 'border-[#FAF7F0]/15 bg-[#1B1916] text-[#FAF7F0] hover:border-[#F2C21A]/50'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="font-display text-lg font-bold">
                              {side.name}
                            </span>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                                active
                                  ? 'border-[#F2C21A] bg-[#F2C21A] text-[#12110F]'
                                  : 'border-[#FAF7F0]/35'
                              }`}
                            >
                              {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm text-[#BDB4A5]">
                            {side.description}
                          </p>
                          <span className="mt-3 tabular-nums text-xs font-semibold text-[#F2C21A]">
                            {formatTL(side.pricePerUnit)} / {side.unitLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6">
                    <label
                      htmlFor="sofra-note"
                      className="block text-sm font-medium text-[#FAF7F0]"
                    >
                      Sipariş notu (isteğe bağlı)
                    </label>
                    <textarea
                      id="sofra-note"
                      rows={2}
                      value={tableNote}
                      onChange={(e) => setTableNote(e.target.value)}
                      placeholder="Örn: Lahmacunlar acılı olsun, şalgam acısız olsun..."
                      className="mt-2 w-full rounded-md border border-[#FAF7F0]/20 bg-[#1B1916] px-3.5 py-2.5 text-sm text-[#FAF7F0] placeholder:text-[#8E8577] focus:border-[#F2C21A] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Step footer controls */}
            <div className="mt-8 flex items-center justify-between border-t border-[#FAF7F0]/12 pt-5">
              <button
                type="button"
                onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : 1))}
                disabled={step === 1}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#FAF7F0]/25 px-4 py-2 text-sm font-semibold text-[#FAF7F0] transition-colors hover:border-[#F2C21A] hover:text-[#F2C21A] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Önceki Adım</span>
              </button>

              {step < 3 && (
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#F2C21A] px-5 py-2 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A]"
                >
                  <span>Sonraki Adım</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Live Table Recommendation Summary */}
          <aside className="flex flex-col justify-between rounded-lg bg-[#FAF7F0] p-6 text-[#171512] sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-baseline justify-between gap-2 border-b border-[#DFD6C5] pb-4">
                <h3 className="font-display text-2xl font-bold text-[#171512]">
                  Önerilen Sofra
                </h3>
                <span className="shrink-0 text-xs font-semibold text-[#8A6500]">
                  {guestMeta.label} · {focusMeta.label}
                </span>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#595247]">
                  Ana Yemekler
                </p>
                <ul className="mt-2 divide-y divide-[#DFD6C5]">
                  {recommendation.mains.map((item) => (
                    <li
                      key={item.itemId}
                      className="flex items-center justify-between gap-4 py-2.5 text-sm"
                    >
                      <span className="font-medium text-[#171512]">
                        {item.name}{' '}
                        <span className="tabular-nums text-[#595247]">
                          x{item.quantity}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums font-semibold text-[#171512]">
                        {formatTL(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {recommendation.sides.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold text-[#595247]">
                    Yan Ürünler &amp; İçecekler
                  </p>
                  <ul className="mt-2 divide-y divide-[#DFD6C5]">
                    {recommendation.sides.map((item) => (
                      <li
                        key={item.itemId}
                        className="flex items-center justify-between gap-4 py-2.5 text-sm"
                      >
                        <span className="font-medium text-[#171512]">
                          {item.name}{' '}
                          <span className="tabular-nums text-[#595247]">
                            x{item.quantity}
                          </span>
                        </span>
                        <span className="shrink-0 tabular-nums font-semibold text-[#171512]">
                          {formatTL(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 border-t-2 border-[#12110F] pt-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[#595247]">
                  Tahmini Toplam
                </span>
                <span className="tabular-nums font-display text-3xl font-bold text-[#12110F]">
                  {formatTL(recommendation.total)}
                </span>
              </div>
              <p className="mt-1 text-right text-xs tabular-nums text-[#595247]">
                Kişi başı ortalama ~{formatTL(perPersonEstimate)}
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#12110F] px-5 py-3 text-sm font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Bu Sofrayı Avantajlı Sipariş Et</span>
                </a>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#F2C21A] px-5 py-2.5 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ürünleri Sepete Ekle</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
