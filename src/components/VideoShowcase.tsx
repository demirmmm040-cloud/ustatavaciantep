import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ASSETS } from '../data/restaurant';

interface VideoSlide {
  id: string;
  order: string;
  title: string;
  src: string;
  ariaLabel: string;
}

const VIDEO_SLIDES: VideoSlide[] = [
  {
    id: 'kilis-tava',
    order: '01.',
    title: 'Kilis Tava Hazırlığı',
    src: ASSETS.kilisTavaVideo,
    ariaLabel: 'Usta Tavacı Kilis tava hazırlama ve taş fırın videosu',
  },
  {
    id: 'sac-tava',
    order: '02.',
    title: 'Saç Tava Hazırlığı',
    src: ASSETS.sacTavaVideo,
    ariaLabel: 'Usta Tavacı sac tava hazırlama videosu',
  },
  {
    id: 'pideler',
    order: '03.',
    title: 'Taş Fırından Pideler',
    src: ASSETS.pideVideo,
    ariaLabel: 'Usta Tavacı taş fırın pide hazırlama videosu',
  },
];

export function VideoShowcase() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  const handlePlay = (activeIndex: number) => {
    videoRefs.current.forEach((video, idx) => {
      if (idx !== activeIndex && video && !video.paused) {
        video.pause();
      }
    });
  };

  const scrollByCard = (direction: 'prev' | 'next') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const step = Math.round(container.clientWidth * 0.85);
    container.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="videolar"
      aria-labelledby="video-showcase-heading"
      className="bg-[#12110F] py-14 text-[#FAF7F0] sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-[#FAF7F0]/12 pb-6">
          <div>
            <p className="text-sm font-semibold text-[#F2C21A]">
              Mutfağımızdan ve Şubemizden
            </p>
            <h2
              id="video-showcase-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#FAF7F0] sm:text-3xl"
            >
              Usta Tavacı&apos;yı Yakından Görün
            </h2>
          </div>

          {/* Horizontal swipe arrows for mobile/tablet */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => scrollByCard('prev')}
              aria-label="Önceki video"
              className="flex h-10 w-10 items-center justify-center rounded-md border border-[#FAF7F0]/25 text-[#FAF7F0] transition-colors hover:border-[#F2C21A] hover:text-[#F2C21A]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard('next')}
              aria-label="Sonraki video"
              className="flex h-10 w-10 items-center justify-center rounded-md border border-[#FAF7F0]/25 text-[#FAF7F0] transition-colors hover:border-[#F2C21A] hover:text-[#F2C21A]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Horizontal snap-scroll strip on mobile/tablet, crisp 3-column grid on desktop */}
        <div
          ref={scrollContainerRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:gap-7 lg:overflow-visible lg:pb-0"
        >
          {VIDEO_SLIDES.map((slide, index) => (
            <article
              key={slide.id}
              className="flex w-[82vw] max-w-[340px] shrink-0 snap-center flex-col rounded-xl border border-[#FAF7F0]/12 bg-[#1B1916] p-4 sm:w-[320px] lg:w-auto lg:max-w-none"
            >
              <div className="mb-3 flex items-baseline gap-2.5">
                <span className="tabular-nums font-display text-sm font-bold text-[#F2C21A]">
                  {slide.order}
                </span>
                <h3 className="font-display text-base font-bold text-[#FAF7F0]">
                  {slide.title}
                </h3>
              </div>

              <div className="overflow-hidden rounded-lg bg-black">
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  src={slide.src}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={() => handlePlay(index)}
                  aria-label={slide.ariaLabel}
                  className="aspect-[9/16] max-h-[580px] w-full object-cover"
                >
                  Tarayıcınız video oynatmayı desteklemiyor.
                </video>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
