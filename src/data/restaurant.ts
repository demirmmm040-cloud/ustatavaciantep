export type MenuCategoryId =
  | 'tavalar'
  | 'kebaplar'
  | 'lahmacunlar'
  | 'pideler'
  | 'durumler'
  | 'izgaralar'
  | 'corbalar'
  | 'icecekler';

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategoryId;
  description: string;
  /** Ürün detayında gösterilecek hazırlık / içerik bilgisi */
  details: string;
  /** Porsiyon bilgisi (ör. "1 Porsiyon", "1 Adet", "300 ml") */
  portion: string;
  /** Düzenlenebilir örnek fiyat (TL). Güncellemek için bu değeri değiştirmeniz yeterlidir. */
  price: number;
  /** Öne çıkan lezzetler vitrininde gösterilsin mi? */
  featured?: boolean;
  /** Ürün fotoğrafı yolu. Görsel tanımlanmamış ikincil ürünler editoryal kart olarak sunulur. */
  image?: string;
  imageAlt?: string;
  /** Ürün karakteri (isteğe bağlı sade metin) */
  spiceNote?: 'Acısız' | 'Orta Acılı' | 'Acılı';
  /** Restoranın taş fırın spesiyali mi? */
  stoneOven?: boolean;
}

export const ASSETS = {
  logo: '/assets/aistudio/430737839_1358884121474448_1479515553819592636_n_9478ea5e.jpg',
  heroFeast: '/src/assets/images/hero_gaziantep_feast_1797782683532.jpg',
  kilisTava: '/src/assets/images/dish_kilis_tava_1797782680919.jpg',
  belenTava: '/src/assets/images/dish_belen_tava_1797782683423.jpg',
  eliBogrunde: '/src/assets/images/dish_eli_bogrunde_1797783226662.jpg',
  sacTava: '/src/assets/images/dish_sac_tava_1797783226021.jpg',
  tepsiKebabi: '/src/assets/images/dish_tepsi_kebabi_1797783229414.jpg',
  firinBeyti: '/src/assets/images/dish_firin_beyti_1797783228885.jpg',
  alinazik: '/src/assets/images/dish_alinazik_kebab_1797782684585.jpg',
  antepLahmacun: '/src/assets/images/dish_antep_lahmacun_1797783227101.jpg',
  kusbasiliPide: '/src/assets/images/dish_kusbasili_pide_1797783226688.jpg',
  lahmacunPide: '/src/assets/images/dish_lahmacun_pide_1797782683886.jpg',
  stoneOven: '/src/assets/images/story_stone_oven_1797782685117.jpg',
  locationVideo:
    '/assets/aistudio/Gaziantep_G_venevler__ustatavacii__Konum_Videosu___Gaziantep_G_venevler_Pazaryeri_Yan___Paket_Se_5f70789f.mp4',
  pideVideo:
    '/assets/aistudio/_ustatavacii__dan_Enfes_Pideler__G_VENEVLER_PAZARYER__YANI__.SAAT_-10-00-22-00__05300414663__053_bbb31bbf.mp4',
  showcaseVideo:
    '/assets/aistudio/G_venevler__ustatavacii__ya_Enfes_Tava__Kebap__e_itleri_ve_F_r_n_Yemeklerimizi_Denemeye_Bekleriz_0f9067ab.mp4',
  kilisTavaVideo:
    '/assets/aistudio/_ustatavacii__dan_Enfes_Kilis_Tava__G_VENEVLER_PAZARYER__YANI__.SAAT_-10-00-22-00__05300414663___539115e0.mp4',
  sacTavaVideo:
    '/assets/aistudio/_ustatavacii__dan_Enfes_Sa__Tava__G_VENEVLER_PAZARYER__YANI__.SAAT_-10-00-22-00__05300414663__05_9304c55d.mp4',
} as const;

/**
 * AVANTAJLI SİPARİŞ HATTI (Tek Ayar Noktası):
 * Özel sipariş hattı / telefon numarasını değiştirmek için yalnızca aşağıdaki
 * `rawNumber` ve `displayNumber` alanlarını güncellemeniz yeterlidir.
 */
export const ADVANTAGE_ORDER_LINE = {
  rawNumber: '905518460839',
  displayNumber: '0551 846 08 39',
  whatsappBaseUrl: 'https://wa.me/905518460839',
  headline: 'Lezzet Aynı, Fiyat Daha Uygun!',
  message: 'Kendi Sipariş Hattımızdan Daha Avantajlı Fiyatlarla Sipariş Verin',
  shortNote:
    'Aracı platform komisyonu olmadan, doğrudan restoranımızın kendi sipariş hattından vererek aynı taş fırın lezzetine daha uygun fiyatlarla ulaşın.',
  ctaLabel: 'Avantajlı Sipariş Ver',
} as const;

export const BUSINESS = {
  name: 'Usta Tavacı',
  address: 'Güvenevler Mahallesi, 29011 Nolu Sokak 5/B, Şehitkamil / Gaziantep',
  shortLocation: 'Şehitkamil, Gaziantep',
  phoneDisplay: '0530 342 99 27',
  phoneHref: 'tel:+905303429927',
  altPhoneDisplay: '0530 041 46 63',
  altPhoneHref: 'tel:+905300414663',
  whatsappNumber: ADVANTAGE_ORDER_LINE.rawNumber,
  instagramHandle: '@ustatavacii',
  instagramUrl: 'https://www.instagram.com/ustatavacii/',
  instagramFollowers: '41.800',
  googleReviewCount: 256,
  googleReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=Usta+Tavac%C4%B1+G%C3%BCvenevler+Mahallesi+29011+Nolu+Sokak+5%2FB+%C5%9Eehitkamil+Gaziantep',
  googleDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=G%C3%BCvenevler+Mahallesi+29011+Nolu+Sokak+5%2FB+%C5%9Eehitkamil+Gaziantep',
  googleMapEmbedUrl:
    'https://www.google.com/maps?q=G%C3%BCvenevler+Mahallesi+29011+Nolu+Sokak+5%2FB+%C5%9Eehitkamil+Gaziantep&output=embed',
  hours: [
    { days: 'Salı – Pazar', time: '10:00 – 22:00' },
    { days: 'Pazartesi', time: 'Kapalı' },
  ],
  services: [
    'Restoranda yemek',
    'Açık hava oturma alanı',
    'Paket servis',
    'Telefonla sipariş',
  ],
} as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'tavalar', label: 'Tavalar ve Spesiyaller' },
  { id: 'kebaplar', label: 'Kebaplar' },
  { id: 'lahmacunlar', label: 'Lahmacunlar' },
  { id: 'pideler', label: 'Pideler' },
  { id: 'durumler', label: 'Dürümler' },
  { id: 'izgaralar', label: 'Izgaralar' },
  { id: 'corbalar', label: 'Çorbalar' },
  { id: 'icecekler', label: 'İçecekler' },
];

/**
 * MENÜ FİYATLARI:
 * Aşağıdaki fiyatlar ilk kurulum için düzenlenebilir örnek fiyatlardır.
 * Gerçek şube fiyatlarınızı güncellemek için ilgili ürünün `price` değerini değiştirmeniz yeterlidir.
 */
export const MENU_ITEMS: MenuItem[] = [
  // TAVALAR VE SPESİYALLER
  {
    id: 'kilis-tava',
    name: 'Kilis Tava',
    category: 'tavalar',
    description:
      'Patlıcan yatağında ince zırh kıyması, közlenmiş biber, domates ve sarımsakla taş fırında pişirilen klasik tava.',
    details:
      'Geleneksel bakır ve sac tepsilerde ince açılmış zırh kıyması; taze domates, sivri biber, bütün sarımsak ve köz patlıcan eşliğinde odun ateşli taş fırında kendi suyunda pişirilir. Sıcak tırnak pide ve yeşillik ile servis edilir.',
    portion: '1 Porsiyon',
    price: 390,
    featured: true,
    image: ASSETS.kilisTava,
    imageAlt: 'Taş fırından çıkmış köz domates ve biberli Kilis Tava',
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'belen-tava',
    name: 'Belen Tava',
    category: 'tavalar',
    description:
      'Kuşbaşı et, arpacık soğan, biber, domates ve sarımsakla kendi suyunda fırınlanan nefis tava.',
    details:
      'Özenle doğranmış yumuşacık kuzu kuşbaşı; yeşil biber, kapya biber, olgun domates, sarımsak ve baharat dengesiyle yüksek ısılı taş fırında suyunu kaybetmeden ağır ağır pişirilir.',
    portion: '1 Porsiyon',
    price: 420,
    featured: true,
    image: ASSETS.belenTava,
    imageAlt: 'Sıcak tepside arpacık soğanlı ve biberli Belen Tava',
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'eli-bogrunde',
    name: 'Eli Böğründe',
    category: 'tavalar',
    description:
      'Kuzu kuşbaşı etin domates, biber, sarımsak ve kuyruk yağı dokunuşuyla taş fırında ağır pişmiş hali.',
    details:
      'Her bölümü tepsiye ayrı ayrı yerleştirilen taze kuzu eti, doğranmış domates, sivri biber ve sarımsakla odun fırınında lokum kıvamına gelene dek pişirilir. Lavaşı ve sumaklı soğanı ile sunulur.',
    portion: '1 Porsiyon',
    price: 430,
    featured: true,
    image: ASSETS.eliBogrunde,
    imageAlt: 'Domates, biber ve sarımsak bölmeleriyle taş fırında pişmiş Eli Böğründe',
    spiceNote: 'Acısız',
    stoneOven: true,
  },
  {
    id: 'sac-tava',
    name: 'Sac Tava',
    category: 'tavalar',
    description:
      'Yüksek ateşte sac üzerinde sotelenmiş kuşbaşı et, ince kıyılmış biber, domates ve taze baharatlar.',
    details:
      'Kızgın sac tavada hızlı mühürlenen dana veya kuzu kuşbaşı et; doğranmış sivri biber, domates ve Antep pul biberiyle lezzetlendirilir, sıcak sıcak servis edilir.',
    portion: '1 Porsiyon',
    price: 410,
    featured: true,
    image: ASSETS.sacTava,
    imageAlt: 'Çift kulplu döküm sac tavada biberli ve domatesli Sac Tava',
    spiceNote: 'Orta Acılı',
  },
  {
    id: 'tepsi-kebabi',
    name: 'Tepsi Kebabı',
    category: 'tavalar',
    description:
      'Baharatlı zırh kıyması, maydanoz ve kapya biberin fırında salça sosuyla buluştuğu geleneksel tepsi.',
    details:
      'İnce çekilmiş yağlı kıyma, taze maydanoz ve köz biberlerle yoğrularak tepsiye yayılır; biber salçalı sos ve bütün sebzelerle odun ateşinde kızartılır.',
    portion: '1 Porsiyon',
    price: 380,
    image: ASSETS.tepsiKebabi,
    imageAlt: 'Salça soslu, soğan ve köz sebzeli Tepsi Kebabı',
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'firin-beyti',
    name: 'Fırın Beyti',
    category: 'tavalar',
    description:
      'Lavaşla sarılıp dilimlenen kebap, domates sosu ve yoğurt eşliğinde taş fırında üzeri kızartılarak sunulur.',
    details:
      'Zırh kıymasından hazırlanan acısız veya orta acılı kebap ince lavaşa sarılır, taş fırında tereyağlı domates sosu gezdirilerek pişirilir ve çırpılmış süzme yoğurtla servis edilir.',
    portion: '1 Porsiyon',
    price: 410,
    featured: true,
    image: ASSETS.firinBeyti,
    imageAlt: 'Domates soslu ve süzme yoğurtlu Fırın Beyti',
    spiceNote: 'Acısız',
    stoneOven: true,
  },

  // KEBAPLAR
  {
    id: 'alinazik',
    name: 'Alinazik',
    category: 'kebaplar',
    description:
      'Közlenmiş patlıcan ve sarımsaklı yoğurt yatağında, tereyağlı ve biberli lokum kuşbaşı kebap.',
    details:
      'Gaziantep mutfağının baş tacı Alinazik; odun ateşinde közlenen patlıcanların sarımsaklı süzme yoğurtla ezilip üzerine zırh veya kuşbaşı kuzu etinin kızgın tereyağı ve pul biberle gezdirilmesiyle hazırlanır.',
    portion: '1 Porsiyon',
    price: 440,
    featured: true,
    image: ASSETS.alinazik,
    imageAlt: 'Köz patlıcanlı yoğurt üzerinde tereyağlı Alinazik Kebabı',
    spiceNote: 'Orta Acılı',
  },
  {
    id: 'adana-kebap',
    name: 'Adana Kebap',
    category: 'kebaplar',
    description:
      'Acı biber ve kuyruk yağıyla zırhta çekilmiş el kıyması, kömür ateşinde köz sebzelerle.',
    details:
      'Geleneksel geniş demir şişe saplanan baharatlı zırh kıyması meşe kömüründe pişirilir. Köz domates, biber, sumaklı soğan ve tırnak pide eşliğinde servis edilir.',
    portion: '1 Porsiyon',
    price: 360,
    spiceNote: 'Acılı',
  },
  {
    id: 'urfa-kebap',
    name: 'Urfa Kebap',
    category: 'kebaplar',
    description:
      'Acısız, sade et lezzetini ön plana çıkaran zırh kıyması kebap, sıcak lavaş ve yeşillikle.',
    details:
      'Acı sevmeyenler için yalnızca tuz ve özel kıyma oranıyla hazırlanan kebap, ağır köz ateşinde sululuğunu koruyarak pişirilir.',
    portion: '1 Porsiyon',
    price: 360,
    spiceNote: 'Acısız',
  },
  {
    id: 'patlicanli-kebap',
    name: 'Patlıcanlı Kebap',
    category: 'kebaplar',
    description:
      'Taze kemer patlıcan dilimleri ve zırh kıymasının sıra sıra dizilip odun ateşinde piştiği Antep klasiği.',
    details:
      'Patlıcanın isli tadı ve etin suyunun birbirine karıştığı kebap, közlenmiş biber ve domatesle birlikte sıcak servis edilir.',
    portion: '1 Porsiyon',
    price: 420,
    spiceNote: 'Acısız',
    stoneOven: true,
  },
  {
    id: 'karisik-kebap',
    name: 'Karışık Kebap Tabağı',
    category: 'kebaplar',
    description:
      'Kıyma kebap, kuşbaşı, kanat ve köz sebzelerden oluşan doyurucu paylaşım tabağı.',
    details:
      'Usta Tavacı ocağının en sevilen ızgara ve kebap çeşitlerini tek tabakta bir araya getirir; tırnak pide ve mezelerle servis edilir.',
    portion: '1 Porsiyon',
    price: 560,
    spiceNote: 'Orta Acılı',
  },

  // LAHMACUNLAR
  {
    id: 'sarimsakli-antep-lahmacun',
    name: 'Sarımsaklı Antep Lahmacun',
    category: 'lahmacunlar',
    description:
      'İncecik çıtır hamur üzerinde sarımsak, maydanoz, biber ve zırh kıymalı gerçek Antep lahmacunu.',
    details:
      'Soğan yerine sarımsakla hazırlanan geleneksel Gaziantep harcı, taş fırının kızgın zemininde kenarları çıtırlaşana kadar pişirilir. Bol maydanoz ve limonla servis edilir.',
    portion: '1 Adet',
    price: 115,
    featured: true,
    image: ASSETS.antepLahmacun,
    imageAlt: 'Taş fırında pişmiş çıtır Sarımsaklı Antep Lahmacun',
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'klasik-lahmacun',
    name: 'Klasik Soğanlı Lahmacun',
    category: 'lahmacunlar',
    description:
      'İnce hamur, dengeli baharatlı kıyma ve taze sebze harcıyla taş fırından çıtır lahmacun.',
    details:
      'Günlük hazırlanan mayasız hamur elde incecik açılır, taş fırında dakikalar içinde pişirilerek sıcak paketlenir.',
    portion: '1 Adet',
    price: 110,
    image: ASSETS.lahmacunPide,
    imageAlt: 'Taş fırından çıkmış lahmacun ve pide sunumu',
    spiceNote: 'Acısız',
    stoneOven: true,
  },
  {
    id: 'acili-lahmacun',
    name: 'Acılı Antep Lahmacun',
    category: 'lahmacunlar',
    description:
      'İpek pul biber ve acı kapya biberle zenginleştirilmiş, çıtır taş fırın lahmacunu.',
    details:
      'Gaziantep acısını sevenler için özel biber oranı ile harmanlanmış harç; limon, nane ve maydanoz eşliğinde sunulur.',
    portion: '1 Adet',
    price: 120,
    spiceNote: 'Acılı',
    stoneOven: true,
  },

  // PİDELER
  {
    id: 'kusbasili-pide',
    name: 'Kuşbaşılı Pide',
    category: 'pideler',
    description:
      'Doğranmış kuzu eti, yeşil biber ve olgun domateslerle taş fırında altın renginde pişmiş pide.',
    details:
      'İnce kenarlı elde açılan hamurun üzerine bol kuzu kuşbaşı ve doğranmış sebzeler yayılır, taş fırından çıkar çıkmaz kenarları hafifçe tereyağlanır.',
    portion: '1 Porsiyon',
    price: 330,
    featured: true,
    image: ASSETS.kusbasiliPide,
    imageAlt: 'Taş fırında kızarmış dilimlenmiş Kuşbaşılı Pide',
    spiceNote: 'Acısız',
    stoneOven: true,
  },
  {
    id: 'kasarli-kusbasili-pide',
    name: 'Kaşarlı Kuşbaşılı Pide',
    category: 'pideler',
    description:
      'Taş fırında erimiş taze kaşar peyniri ve yumuşak kuşbaşı etin doyurucu buluşması.',
    details:
      'Kuşbaşılı pidenin fırından çıkmadan hemen önce bol rendelenmiş kaşar peyniriyle buluşturulmasıyla hazırlanır.',
    portion: '1 Porsiyon',
    price: 355,
    spiceNote: 'Acısız',
    stoneOven: true,
  },
  {
    id: 'kiymali-pide',
    name: 'Kıymalı Pide',
    category: 'pideler',
    description:
      'Baharatlı zırh kıyması, ince kıyılmış domates ve biberle hazırlanan çıtır taş fırın pidesi.',
    details:
      'Sade, dengeli baharatlı kıyma harcı ile her gün taze yoğrulan hamurdan taş fırında pişirilir.',
    portion: '1 Porsiyon',
    price: 300,
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'karisik-pide',
    name: 'Karışık Pide',
    category: 'pideler',
    description:
      'Kuşbaşı, kıyma ve taze kaşar peynirinin tek pidede birleştiği zengin taş fırın lezzeti.',
    details:
      'Tek pidede birden fazla tadı bir arada isteyenler için özenle hazırlanır, dilimlenmiş olarak servis edilir.',
    portion: '1 Porsiyon',
    price: 370,
    spiceNote: 'Acısız',
    stoneOven: true,
  },

  // DÜRÜMLER
  {
    id: 'adana-durum',
    name: 'Adana Kebap Dürüm',
    category: 'durumler',
    description:
      'Taze sıcak lavaş içinde acılı zırh kebap, sumaklı soğan, köz biber ve maydanoz.',
    details:
      'Pratik ve doyurucu öğle-akşam seçimi; istek üzerine köz domates ve acı sos ile hazırlanır.',
    portion: '1 Dürüm',
    price: 220,
    spiceNote: 'Acılı',
  },
  {
    id: 'urfa-durum',
    name: 'Urfa Kebap Dürüm',
    category: 'durumler',
    description:
      'Acısız zırh kıyması kebap, taze yeşillik ve domatesle sarılmış sıcak lavaş dürüm.',
    details: 'Ağır ateşte pişirilmiş sade kebap sıcak açık ekmek arasında sarılır.',
    portion: '1 Dürüm',
    price: 220,
    spiceNote: 'Acısız',
  },
  {
    id: 'kusbasi-durum',
    name: 'Kuşbaşı Dürüm',
    category: 'durumler',
    description:
      'Kömürde pişmiş yumuşacık kuzu kuşbaşı, soğan salatası ve köz sebzelerle dürüm.',
    details: 'Lokum kıvamındaki şiş etleri taze sumaklı soğan ve maydanozla buluşturulur.',
    portion: '1 Dürüm',
    price: 250,
    spiceNote: 'Orta Acılı',
  },
  {
    id: 'tavuk-sis-durum',
    name: 'Tavuk Şiş Dürüm',
    category: 'durumler',
    description:
      'Özel marine edilmiş kömürde tavuk şiş, yeşillik ve közlenmiş biberle sıcak dürüm.',
    details: 'Baharatlı yoğurt sosunda dinlendirilen tavuk parçaları köz ateşinde pişirilerek sarılır.',
    portion: '1 Dürüm',
    price: 195,
    spiceNote: 'Acısız',
  },

  // IZGARALAR
  {
    id: 'kuzu-kusbasi-sis',
    name: 'Kuzu Kuşbaşı Şiş',
    category: 'izgaralar',
    description:
      'Meşe kömüründe sulu pişirilmiş taze kuzu kuşbaşı şiş, köz domates, biber ve pideyle.',
    details:
      'Seçilmiş kuzu etinden hazırlanan şişler, yüksek ateşte dışı hafif mühürlü içi yumuşacık olacak biçimde ızgarada pişirilir.',
    portion: '1 Porsiyon',
    price: 410,
    spiceNote: 'Acısız',
  },
  {
    id: 'izgara-tavuk-kanat',
    name: 'Izgara Tavuk Kanat',
    category: 'izgaralar',
    description:
      'Biber salçalı sosla marine edilmiş, dışı çıtır içi sulu kömürde tavuk kanat.',
    details: 'Taze kanatlar özel marinasyon sonrası közde çevrilerek köz sebzelerle sunulur.',
    portion: '1 Porsiyon',
    price: 270,
    spiceNote: 'Orta Acılı',
  },
  {
    id: 'tavuk-sis',
    name: 'Tavuk Şiş',
    category: 'izgaralar',
    description:
      'Kekik ve hafif baharatla terbiyelenmiş, yumuşacık kömürde tavuk şiş porsiyonu.',
    details: 'Tırnak pide, bulgur pilavı veya közlenmiş domates-biber eşliğinde servis edilir.',
    portion: '1 Porsiyon',
    price: 255,
    spiceNote: 'Acısız',
  },

  // ÇORBALAR
  {
    id: 'mercimek-corbasi',
    name: 'Süzme Mercimek Çorbası',
    category: 'corbalar',
    description:
      'Tereyağlı pul biber sosu ve taze limonla servis edilen sıcak başlangıç çorbası.',
    details: 'Her gün taze kaynatılan mercimek çorbası, kızgın tereyağı ve limon dilimi ile sıcak sunulur.',
    portion: '1 Kâse',
    price: 95,
    spiceNote: 'Acısız',
  },
  {
    id: 'ezogelin-corbasi',
    name: 'Ezogelin Çorbası',
    category: 'corbalar',
    description:
      'Gaziantep mutfağının simgesi; nane, pul biber ve bakliyat dengesiyle sıcak Ezogelin.',
    details: 'Kırmızı mercimek, pirinç, bulgur ve nane aromasıyla ağır ateşte hazırlanır.',
    portion: '1 Kâse',
    price: 100,
    spiceNote: 'Orta Acılı',
  },

  // İÇECEKLER & YAN ÜRÜNLER (Sofranı Oluştur için de kullanılır)
  {
    id: 'acik-ayran',
    name: 'Köpüklü Açık Ayran',
    category: 'icecekler',
    description: 'Soğuk, yoğun kıvamlı ve bol köpüklü taze ayran.',
    details: 'Tava ve kebap sofralarının vazgeçilmez tamamlayıcısı.',
    portion: '1 Bardak',
    price: 45,
  },
  {
    id: 'salgam',
    name: 'Şalgam Suyu',
    category: 'icecekler',
    description: 'Acılı veya acısız seçenekli soğuk şalgam suyu.',
    details: 'Kebap ve lahmacunla birebir uyum sağlayan ferahlatıcı eşlikçi.',
    portion: '300 ml',
    price: 45,
  },
  {
    id: 'kutu-icecek',
    name: 'Soğuk Kutu İçecek',
    category: 'icecekler',
    description: 'Kola, gazoz veya meyve suyu çeşitleri (sipariş notunda belirtebilirsiniz).',
    details: 'Buz gibi 330 ml kutu içecek seçenekleri.',
    portion: '330 ml',
    price: 60,
  },
  {
    id: 'turk-kahvesi-su',
    name: 'Su (Cam / Pet)',
    category: 'icecekler',
    description: 'Soğuk içme suyu.',
    details: '500 ml şişe su.',
    portion: '500 ml',
    price: 20,
  },
];

// Sofranı Oluştur — Yan ürünler (sepet hesaplamasına birebir eklenir)
export interface SideOptionItem {
  id: string;
  key: 'ayran' | 'salata' | 'meze' | 'icecek';
  name: string;
  description: string;
  pricePerUnit: number;
  unitLabel: string;
}

export const SIDE_OPTIONS: SideOptionItem[] = [
  {
    id: 'yan-ayran',
    key: 'ayran',
    name: 'Köpüklü Açık Ayran',
    description: 'Kişi sayısına göre soğuk, bol köpüklü ayran.',
    pricePerUnit: 45,
    unitLabel: 'Bardak',
  },
  {
    id: 'yan-salata',
    key: 'salata',
    name: 'Mevsim & Çoban Salata',
    description: 'Nar ekşili, zeytinyağlı taze Gaziantep salatası.',
    pricePerUnit: 75,
    unitLabel: 'Tabak',
  },
  {
    id: 'yan-meze',
    key: 'meze',
    name: 'Acılı Ezme & Köz Meze',
    description: 'Sofrayı zenginleştiren acılı ezme, haydari ve köz biber.',
    pricePerUnit: 90,
    unitLabel: 'Tabak',
  },
  {
    id: 'yan-icecek',
    key: 'icecek',
    name: 'Şalgam veya Kutu İçecek',
    description: 'Soğuk şalgam suyu veya kutu içecek seçimi.',
    pricePerUnit: 55,
    unitLabel: 'Adet',
  },
];

export type GuestCountKey = '1' | '2' | '3-4' | '5-6' | '7+';
export type MealFocusKey = 'tava' | 'kebap' | 'lahmacun' | 'pide' | 'karisik';

export interface GuestCountOption {
  key: GuestCountKey;
  label: string;
  servings: number;
  sideFactor: number;
}

export const GUEST_COUNT_OPTIONS: GuestCountOption[] = [
  { key: '1', label: '1 kişi', servings: 1, sideFactor: 1 },
  { key: '2', label: '2 kişi', servings: 2, sideFactor: 2 },
  { key: '3-4', label: '3–4 kişi', servings: 4, sideFactor: 3 },
  { key: '5-6', label: '5–6 kişi', servings: 6, sideFactor: 4 },
  { key: '7+', label: '7+ kişi', servings: 8, sideFactor: 5 },
];

export interface MealFocusOption {
  key: MealFocusKey;
  label: string;
  description: string;
}

export const MEAL_FOCUS_OPTIONS: MealFocusOption[] = [
  {
    key: 'tava',
    label: 'Tava',
    description: 'Kilis tava, Belen tava ve Eli Böğründe ağırlıklı taş fırın sofrası.',
  },
  {
    key: 'kebap',
    label: 'Kebap',
    description: 'Alinazik, Adana, Urfa ve fırın beyti odaklı ocakbaşı sofrası.',
  },
  {
    key: 'lahmacun',
    label: 'Lahmacun',
    description: 'Çıtır sarımsaklı Antep ve acılı lahmacun ağırlıklı sofra.',
  },
  {
    key: 'pide',
    label: 'Pide',
    description: 'Kuşbaşılı, kıymalı ve karışık taş fırın pideleri.',
  },
  {
    key: 'karisik',
    label: 'Karışık sofra',
    description: 'Tava, kebap, lahmacun ve pideyi bir araya getiren zengin Antep sofrası.',
  },
];

export interface BuilderRecommendation {
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  portion: string;
}

export function getMenuItemById(id: string): MenuItem | undefined {
  return MENU_ITEMS.find((item) => item.id === id);
}

export function buildRecommendedTable(
  guests: GuestCountKey,
  focus: MealFocusKey,
  selectedSides: Array<SideOptionItem['key']>
): {
  mains: BuilderRecommendation[];
  sides: BuilderRecommendation[];
  total: number;
} {
  const guestConfig = GUEST_COUNT_OPTIONS.find((g) => g.key === guests) ?? GUEST_COUNT_OPTIONS[1];
  const n = guestConfig.servings;
  const mains: BuilderRecommendation[] = [];

  const pushMain = (itemId: string, quantity: number) => {
    const item = getMenuItemById(itemId);
    if (!item || quantity <= 0) return;
    mains.push({
      itemId: item.id,
      name: item.name,
      quantity,
      unitPrice: item.price,
      portion: item.portion,
    });
  };

  if (focus === 'tava') {
    if (n === 1) {
      pushMain('kilis-tava', 1);
    } else if (n === 2) {
      pushMain('kilis-tava', 1);
      pushMain('belen-tava', 1);
    } else if (n === 4) {
      pushMain('kilis-tava', 2);
      pushMain('belen-tava', 1);
      pushMain('eli-bogrunde', 1);
    } else if (n === 6) {
      pushMain('kilis-tava', 2);
      pushMain('belen-tava', 2);
      pushMain('eli-bogrunde', 1);
      pushMain('sac-tava', 1);
    } else {
      pushMain('kilis-tava', 3);
      pushMain('belen-tava', 2);
      pushMain('eli-bogrunde', 2);
      pushMain('sac-tava', 1);
    }
  } else if (focus === 'kebap') {
    if (n === 1) {
      pushMain('alinazik', 1);
    } else if (n === 2) {
      pushMain('alinazik', 1);
      pushMain('adana-kebap', 1);
    } else if (n === 4) {
      pushMain('alinazik', 1);
      pushMain('adana-kebap', 1);
      pushMain('firin-beyti', 1);
      pushMain('patlicanli-kebap', 1);
    } else if (n === 6) {
      pushMain('alinazik', 2);
      pushMain('adana-kebap', 2);
      pushMain('firin-beyti', 1);
      pushMain('urfa-kebap', 1);
    } else {
      pushMain('alinazik', 2);
      pushMain('karisik-kebap', 2);
      pushMain('adana-kebap', 2);
      pushMain('firin-beyti', 2);
    }
  } else if (focus === 'lahmacun') {
    const lahmacunPerPerson = 3;
    const totalCount = n * lahmacunPerPerson;
    const garlicCount = Math.ceil(totalCount * 0.5);
    const spicyCount = Math.floor(totalCount * 0.25);
    const classicCount = Math.max(0, totalCount - garlicCount - spicyCount);
    pushMain('sarimsakli-antep-lahmacun', garlicCount);
    pushMain('klasik-lahmacun', classicCount);
    pushMain('acili-lahmacun', spicyCount);
  } else if (focus === 'pide') {
    if (n === 1) {
      pushMain('kusbasili-pide', 1);
    } else if (n === 2) {
      pushMain('kusbasili-pide', 1);
      pushMain('kiymali-pide', 1);
    } else if (n === 4) {
      pushMain('kusbasili-pide', 2);
      pushMain('kasarli-kusbasili-pide', 1);
      pushMain('kiymali-pide', 1);
    } else if (n === 6) {
      pushMain('kusbasili-pide', 2);
      pushMain('kasarli-kusbasili-pide', 2);
      pushMain('kiymali-pide', 1);
      pushMain('karisik-pide', 1);
    } else {
      pushMain('kusbasili-pide', 3);
      pushMain('kasarli-kusbasili-pide', 2);
      pushMain('karisik-pide', 2);
      pushMain('kiymali-pide', 1);
    }
  } else {
    // Karışık sofra
    if (n === 1) {
      pushMain('kilis-tava', 1);
      pushMain('sarimsakli-antep-lahmacun', 1);
    } else if (n === 2) {
      pushMain('kilis-tava', 1);
      pushMain('alinazik', 1);
      pushMain('sarimsakli-antep-lahmacun', 2);
    } else if (n === 4) {
      pushMain('kilis-tava', 1);
      pushMain('belen-tava', 1);
      pushMain('alinazik', 1);
      pushMain('kusbasili-pide', 1);
      pushMain('sarimsakli-antep-lahmacun', 4);
    } else if (n === 6) {
      pushMain('kilis-tava', 2);
      pushMain('eli-bogrunde', 1);
      pushMain('alinazik', 1);
      pushMain('firin-beyti', 1);
      pushMain('kusbasili-pide', 1);
      pushMain('sarimsakli-antep-lahmacun', 6);
    } else {
      pushMain('kilis-tava', 2);
      pushMain('belen-tava', 2);
      pushMain('alinazik', 2);
      pushMain('karisik-kebap', 1);
      pushMain('kusbasili-pide', 2);
      pushMain('sarimsakli-antep-lahmacun', 8);
    }
  }

  const sides: BuilderRecommendation[] = selectedSides.map((key) => {
    const side = SIDE_OPTIONS.find((s) => s.key === key)!;
    // Ayran ve içecek kişi başına, salata ve meze paylaşım oranında hesaplanır
    const quantity =
      key === 'ayran' || key === 'icecek' ? n : Math.max(1, Math.ceil(guestConfig.sideFactor / 2));
    return {
      itemId: side.id,
      name: side.name,
      quantity,
      unitPrice: side.pricePerUnit,
      portion: side.unitLabel,
    };
  });

  const mainTotal = mains.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const sideTotal = sides.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return {
    mains,
    sides,
    total: mainTotal + sideTotal,
  };
}

export function formatTL(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' TL';
}
