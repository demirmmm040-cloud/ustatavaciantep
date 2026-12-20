import { ASSETS } from '../data/restaurant';
import { useReveal } from '../hooks/useReveal';

const PILLARS = [
  {
    number: '01.',
    title: 'Özenle Seçilen Malzemeler',
    text: 'Günlük temin edilen taze kuzu eti, mevsiminde domates ve biberler, dengeli Gaziantep baharatlarıyla buluşur.',
  },
  {
    number: '02.',
    title: 'Taş Fırın ve Köz Dengesi',
    text: 'Tavalarımız kendi suyunda ağır ağır pişer; lahmacun ve pidelerimiz kızgın taş fırında çıtır kenarıyla çıkar.',
  },
  {
    number: '03.',
    title: 'Sıcak Servis, Samimi Sofra',
    text: 'İster açık hava alanımızda ister masamızda, isterseniz paket serviste her sipariş sıcaklığıyla ulaştırılır.',
  },
];

export function CraftStory() {
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      id="hikaye"
      ref={ref}
      className={`bg-[#12110F] py-16 text-[#FAF7F0] sm:py-24 reveal-block ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial stone-oven photography */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#1B1916] lg:h-full lg:aspect-auto lg:min-h-[460px]">
              <img
                src={ASSETS.stoneOven}
                alt="Odun ateşli taş fırında tava hazırlayan usta eller"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Grounded narrative with zero unverified awards/claims */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-semibold text-[#F2C21A]">
              Ustalığın Hikâyesi
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#FAF7F0] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Lezzetin Sırrı Ustalıkta Saklı.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#BDB4A5]">
              Gaziantep mutfağında iyi bir yemeğin ölçüsü karmaşık tarifler
              değil; doğru et, sabırlı ateş ve yılların kazandırdığı el
              ayarıdır. Usta Tavacı&apos;da her tepsi siparişinizle birlikte
              hazırlanır, taş fırının ısısını ve baharatın dengesini koruyarak
              sofranıza gelir.
            </p>

            <div className="mt-10 divide-y divide-[#FAF7F0]/12 border-t border-b border-[#FAF7F0]/12">
              {PILLARS.map((pillar) => (
                <div key={pillar.number} className="py-5">
                  <div className="flex items-baseline gap-3">
                    <span className="tabular-nums font-display text-base font-bold text-[#F2C21A]">
                      {pillar.number}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#FAF7F0]">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 pl-9 text-sm leading-relaxed text-[#BDB4A5]">
                    {pillar.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
