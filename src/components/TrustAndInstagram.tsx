import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Instagram, Search, Star } from 'lucide-react';
import { BUSINESS } from '../data/restaurant';
import { useReveal } from '../hooks/useReveal';

interface ReviewItem {
  name: string;
  rating: number;
  text: string;
}

interface ReviewsPayload {
  business?: string;
  note?: string;
  source?: string;
  reviews: ReviewItem[];
}

const REVIEWS_JSON_PATH = '/assets/aistudio/usta_tavaci_100_yorum_11fdf85a.json';
const INITIAL_VISIBLE = 6;
const LOAD_STEP = 9;

const INSTAGRAM_HIGHLIGHTS = [
  {
    index: '01.',
    title: 'Taş Fırın Tavaları',
    description:
      'Kilis tava, Belen tava ve Eli Böğründe’nin fırından çıkış anları.',
  },
  {
    index: '02.',
    title: 'Lahmacun & Pide',
    description:
      'İnce hamurlu sarımsaklı Antep lahmacunu ve sıcak taş fırın pideleri.',
  },
  {
    index: '03.',
    title: 'Ocakbaşı & Kebap',
    description:
      'Alinazik, Adana, Urfa ve fırın beyti sunumlarından güncel paylaşımlar.',
  },
  {
    index: '04.',
    title: 'Sofra ve Açık Hava',
    description:
      'Şehitkamil’deki restoranımızdan ve paket servis hazırlıklarından kareler.',
  },
];

export function TrustAndInstagram() {
  const { ref, visible } = useReveal<HTMLElement>();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [sourceNote, setSourceNote] = useState<string>(
    'Sağlanan Google yorumları dökümünden seçilmiş 5 yıldızlı misafir yorumları.'
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE);

  useEffect(() => {
    let active = true;

    fetch(REVIEWS_JSON_PATH)
      .then((res) => {
        if (!res.ok) throw new Error('Yorumlar yüklenemedi');
        return res.json() as Promise<ReviewsPayload>;
      })
      .then((data) => {
        if (!active) return;
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        if (data.note) setSourceNote(data.note);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return reviews;
    return reviews.filter(
      (review) =>
        review.name.toLocaleLowerCase('tr-TR').includes(q) ||
        review.text.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [reviews, searchQuery]);

  const displayedReviews = useMemo(
    () => filteredReviews.slice(0, visibleCount),
    [filteredReviews, visibleCount]
  );

  const hasMore = visibleCount < filteredReviews.length;

  return (
    <section
      ref={ref}
      id="yorumlar"
      className={`bg-[#F2ECE0] py-16 text-[#171512] sm:py-24 reveal-block ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Google Reviews Header Card */}
        <div className="grid items-center gap-8 rounded-lg border border-[#DFD6C5] bg-white p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[#8A6500]">
              Müşteri Güveni
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171512] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Google&apos;da{' '}
              <span className="tabular-nums">
                {BUSINESS.googleReviewCount}
              </span>{' '}
              değerlendirme.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#595247]">
              Misafirlerimizin gerçek deneyimlerinden seçilen yorumları aşağıda
              inceleyebilir veya tamamını doğrudan Google Haritalar üzerinde
              görüntüleyebilirsiniz.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
            <div className="flex items-center gap-1.5 text-[#D4A008]" aria-hidden="true">
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
            </div>
            <p className="text-sm font-medium text-[#595247]">
              Usta Tavacı · Şehitkamil, Gaziantep
            </p>
            <a
              href={BUSINESS.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#12110F] px-6 py-3 text-sm font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
            >
              <span>Google Yorumlarını Görüntüle</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Real Customer Reviews Browser */}
        <div className="mt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-[#171512]">
                Müşteri Yorumları
              </h3>
              <p className="mt-1 text-sm text-[#595247]">
                {reviews.length > 0 ? (
                  <>
                    <span className="tabular-nums font-semibold text-[#171512]">
                      {filteredReviews.length}
                    </span>{' '}
                    yorum listeleniyor · {sourceNote}
                  </>
                ) : (
                  sourceNote
                )}
              </p>
            </div>

            {reviews.length > 0 && (
              <div className="w-full sm:w-72">
                <label htmlFor="review-search" className="sr-only">
                  Yorumlarda ara
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#595247]"
                    aria-hidden="true"
                  />
                  <input
                    id="review-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setVisibleCount(INITIAL_VISIBLE);
                    }}
                    placeholder="Yorumlarda ara (ör. lahmacun)..."
                    className="min-h-[42px] w-full rounded-md border border-[#DFD6C5] bg-white pr-3.5 pl-10 text-sm text-[#171512] placeholder:text-[#7A7266] transition-colors focus:border-[#8A6500] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-40 animate-pulse rounded-lg border border-[#DFD6C5] bg-white/70 p-5"
                />
              ))}
            </div>
          ) : loadError ? (
            <div className="mt-6 rounded-lg border border-[#DFD6C5] bg-white p-6 text-center text-sm text-[#595247]">
              Yorum dökümü şu anda yüklenemedi. Tüm yorumları{' '}
              <a
                href={BUSINESS.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#8A6500] underline"
              >
                Google Haritalar
              </a>{' '}
              üzerinden görüntüleyebilirsiniz.
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="mt-6 rounded-lg border border-[#DFD6C5] bg-white p-8 text-center">
              <p className="font-display text-base font-bold text-[#171512]">
                &ldquo;{searchQuery}&rdquo; ile eşleşen yorum bulunamadı
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setVisibleCount(INITIAL_VISIBLE);
                }}
                className="mt-3 min-h-[38px] rounded-md bg-[#12110F] px-4 py-1.5 text-xs font-semibold text-[#F2C21A] hover:bg-[#26231E]"
              >
                Tüm Yorumları Göster
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {displayedReviews.map((review, index) => (
                  <article
                    key={`${review.name}-${index}`}
                    className="flex flex-col justify-between rounded-lg border border-[#DFD6C5] bg-white p-5 transition-colors duration-150 hover:border-[#A67C00]"
                  >
                    <div>
                      <div
                        className="flex items-center gap-1 text-[#D4A008]"
                        aria-label={`${review.rating} üzerinden 5 yıldız`}
                      >
                        {Array.from({ length: review.rating }).map((_, sIdx) => (
                          <Star
                            key={sIdx}
                            className="h-3.5 w-3.5 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#38332B]">
                        &ldquo;{review.text}&rdquo;
                      </p>
                    </div>

                    <footer className="mt-4 flex items-center justify-between border-t border-[#DFD6C5]/75 pt-3 text-xs">
                      <span className="font-bold text-[#171512]">
                        {review.name}
                      </span>
                      <span className="text-[#595247]">Google Yorumu</span>
                    </footer>
                  </article>
                ))}
              </div>

              {(hasMore || visibleCount > INITIAL_VISIBLE) && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  {hasMore && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) =>
                          Math.min(prev + LOAD_STEP, filteredReviews.length)
                        )
                      }
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#12110F] px-6 py-2.5 text-sm font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E]"
                    >
                      Daha Fazla Yorum Göster (
                      <span className="tabular-nums">
                        {displayedReviews.length}/{filteredReviews.length}
                      </span>
                      )
                    </button>
                  )}

                  {visibleCount > INITIAL_VISIBLE && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount(INITIAL_VISIBLE)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#12110F] bg-white px-5 py-2.5 text-sm font-semibold text-[#12110F] transition-colors hover:bg-[#12110F] hover:text-[#FAF7F0]"
                    >
                      Yorumları Daralt
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Instagram Showcase — Typographic editorial highlights without reusing food photos */}
        <div className="mt-16 border-t border-[#DFD6C5] pt-14">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#8A6500]">
                Instagram&apos;da Usta Tavacı
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#171512] sm:text-3xl">
                {BUSINESS.instagramHandle}
              </h3>
              <p className="mt-2 text-sm text-[#595247]">
                Yaklaşık{' '}
                <strong className="tabular-nums font-bold text-[#171512]">
                  {BUSINESS.instagramFollowers} takipçi
                </strong>{' '}
                · Güncel fırın videoları ve günlük paylaşımlar için profilimizi
                ziyaret edin.
              </p>
            </div>

            <a
              href={BUSINESS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-md bg-[#F2C21A] px-5 py-2.5 text-sm font-bold text-[#12110F] transition-colors hover:bg-[#DCA90A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500] sm:self-auto"
            >
              <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Instagram&apos;da Bizi Takip Edin</span>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INSTAGRAM_HIGHLIGHTS.map((item) => (
              <a
                key={item.index}
                href={BUSINESS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-lg bg-[#12110F] p-6 text-[#FAF7F0] transition-colors duration-150 hover:bg-[#1B1916] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6500]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="tabular-nums font-display text-sm font-bold text-[#F2C21A]">
                      {item.index}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#BDB4A5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F2C21A]"
                      aria-hidden="true"
                    />
                  </div>
                  <h4 className="mt-5 font-display text-xl font-bold text-[#FAF7F0]">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#BDB4A5]">
                    {item.description}
                  </p>
                </div>

                <span className="mt-6 text-xs font-semibold text-[#F2C21A]">
                  {BUSINESS.instagramHandle}
                </span>
              </a>
            ))}
          </div>

          <p className="mt-3 text-xs text-[#595247]">
            Gerçek gönderi ve video içeriklerine doğrudan Instagram profilimizden
            ulaşabilirsiniz.
          </p>
        </div>
      </div>
    </section>
  );
}
