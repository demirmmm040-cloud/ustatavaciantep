export type MenuCategoryId = string;

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
}

export interface MenuVariant {
  id: string;
  label: string;
  price: number;
  image?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategoryId;
  description: string;
  /** Ürün detay penceresinde gösterilecek içerik / hazırlık açıklaması */
  details: string;
  /** Porsiyon bilgisi (ör. "1 Porsiyon", "1 Adet", "2 Kişilik") */
  portion: string;
  /** Tek fiyatlı ürünlerde veya varyantlı ürünlerde başlangıç fiyatı (TL) */
  price: number;
  /** Alt seçenek / varyant listesi (ör. Kıyma / Kuşbaşı / Karışık) */
  variants?: MenuVariant[];
  /** Menü fotoğrafı (kullanıcı tarafından sağlandıkça buraya eklenir) */
  image?: string;
  imageAlt?: string;
  /** İsteğe bağlı acılık notu */
  spiceNote?: 'Acısız' | 'Orta Acılı' | 'Acılı';
  /** Taş fırın ürünü mü? */
  stoneOven?: boolean;
}

export interface FeaturedShowcaseItem {
  id: string;
  name: string;
  description: string;
  details: string;
  portion: string;
  image: string;
  imageAlt: string;
  spiceNote?: 'Acısız' | 'Orta Acılı' | 'Acılı';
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
 * Özel sipariş hattı numarasını değiştirmek için yalnızca aşağıdaki alanları güncellemeniz yeterlidir.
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
  quickOrderWhatsappNumber: '905303429927',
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

/**
 * ÖNE ÇIKAN LEZZETLER (Lezzet Rehberi — menü değişikliklerinden bağımsız korunur)
 */
export const FEATURED_SHOWCASE_ITEMS: FeaturedShowcaseItem[] = [
  {
    id: 'kilis-tava',
    name: 'Kilis Tava',
    description:
      'Patlıcan yatağında ince zırh kıyması, közlenmiş biber, domates ve sarımsakla taş fırında pişirilen klasik tava.',
    details:
      'Geleneksel bakır ve sac tepsilerde ince açılmış zırh kıyması; taze domates, sivri biber, bütün sarımsak ve köz patlıcan eşliğinde odun ateşli taş fırında kendi suyunda pişirilir. Sıcak tırnak pide ve yeşillik ile servis edilir.',
    portion: '1 Porsiyon',
    image: ASSETS.kilisTava,
    imageAlt: 'Taş fırından çıkmış köz domates ve biberli Kilis Tava',
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'belen-tava',
    name: 'Belen Tava',
    description:
      'Kuşbaşı et, arpacık soğan, biber, domates ve sarımsakla kendi suyunda fırınlanan nefis tava.',
    details:
      'Özenle doğranmış yumuşacık kuzu kuşbaşı; yeşil biber, kapya biber, olgun domates, sarımsak ve baharat dengesiyle yüksek ısılı taş fırında suyunu kaybetmeden ağır ağır pişirilir.',
    portion: '1 Porsiyon',
    image: ASSETS.belenTava,
    imageAlt: 'Sıcak tepside arpacık soğanlı ve biberli Belen Tava',
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'eli-bogrunde',
    name: 'Eli Böğründe',
    description:
      'Kuzu kuşbaşı etin domates, biber, sarımsak ve kuyruk yağı dokunuşuyla taş fırında ağır pişmiş hali.',
    details:
      'Her bölümü tepsiye ayrı ayrı yerleştirilen taze kuzu eti, doğranmış domates, sivri biber ve sarımsakla odun fırınında lokum kıvamına gelene dek pişirilir. Lavaşı ve sumaklı soğanı ile sunulur.',
    portion: '1 Porsiyon',
    image: ASSETS.eliBogrunde,
    imageAlt: 'Domates, biber ve sarımsak bölmeleriyle taş fırında pişmiş Eli Böğründe',
    spiceNote: 'Acısız',
    stoneOven: true,
  },
  {
    id: 'sac-tava',
    name: 'Sac Tava',
    description:
      'Yüksek ateşte sac üzerinde sotelenmiş kuşbaşı et, ince kıyılmış biber, domates ve taze baharatlar.',
    details:
      'Kızgın sac tavada hızlı mühürlenen dana veya kuzu kuşbaşı et; doğranmış sivri biber, domates ve Antep pul biberiyle lezzetlendirilir, sıcak sıcak servis edilir.',
    portion: '1 Porsiyon',
    image: ASSETS.sacTava,
    imageAlt: 'Çift kulplu döküm sac tavada biberli ve domatesli Sac Tava',
    spiceNote: 'Orta Acılı',
  },
  {
    id: 'alinazik',
    name: 'Alinazik',
    description:
      'Közlenmiş patlıcan ve sarımsaklı yoğurt yatağında, tereyağlı ve biberli lokum kuşbaşı kebap.',
    details:
      'Gaziantep mutfağının baş tacı Alinazik; odun ateşinde közlenen patlıcanların sarımsaklı süzme yoğurtla ezilip üzerine zırh veya kuşbaşı kuzu etinin kızgın tereyağı ve pul biberle gezdirilmesiyle hazırlanır.',
    portion: '1 Porsiyon',
    image: ASSETS.alinazik,
    imageAlt: 'Köz patlıcanlı yoğurt üzerinde tereyağlı Alinazik Kebabı',
    spiceNote: 'Orta Acılı',
  },
  {
    id: 'sarimsakli-antep-lahmacun',
    name: 'Sarımsaklı Antep Lahmacun',
    description:
      'İncecik çıtır hamur üzerinde sarımsak, maydanoz, biber ve zırh kıymalı gerçek Antep lahmacunu.',
    details:
      'Soğan yerine sarımsakla hazırlanan geleneksel Gaziantep harcı, taş fırının kızgın zemininde kenarları çıtırlaşana kadar pişirilir. Bol maydanoz ve limonla servis edilir.',
    portion: '1 Adet',
    image: ASSETS.antepLahmacun,
    imageAlt: 'Taş fırında pişmiş çıtır Sarımsaklı Antep Lahmacun',
    spiceNote: 'Orta Acılı',
    stoneOven: true,
  },
  {
    id: 'kusbasili-pide',
    name: 'Kuşbaşılı Pide',
    description:
      'Doğranmış kuzu eti, yeşil biber ve olgun domateslerle taş fırında altın renginde pişmiş pide.',
    details:
      'İnce kenarlı elde açılan hamurun üzerine bol kuzu kuşbaşı ve doğranmış sebzeler yayılır, taş fırından çıkar çıkmaz kenarları hafifçe tereyağlanır.',
    portion: '1 Porsiyon',
    image: ASSETS.kusbasiliPide,
    imageAlt: 'Taş fırında kızarmış dilimlenmiş Kuşbaşılı Pide',
    spiceNote: 'Acısız',
    stoneOven: true,
  },
  {
    id: 'firin-beyti',
    name: 'Fırın Beyti',
    description:
      'Lavaşla sarılıp dilimlenen kebap, domates sosu ve yoğurt eşliğinde taş fırında üzeri kızartılarak sunulur.',
    details:
      'Zırh kıymasından hazırlanan acısız veya orta acılı kebap ince lavaşa sarılır, taş fırında tereyağlı domates sosu gezdirilerek pişirilir ve çırpılmış süzme yoğurtla servis edilir.',
    portion: '1 Porsiyon',
    image: ASSETS.firinBeyti,
    imageAlt: 'Domates soslu ve süzme yoğurtlu Fırın Beyti',
    spiceNote: 'Acısız',
    stoneOven: true,
  },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'kelle-paca-beyran', label: 'Kelle Paça ile Beyran' },
  { id: 'ara-sicak', label: 'Ara Sıcak' },
  { id: 'kebaplar', label: 'Kebaplar' },
  { id: 'durum', label: 'Dürüm' },
  { id: 'tava', label: 'Tava' },
  { id: 'special', label: 'Special' },
  { id: 'firin', label: 'Fırın' },
  { id: 'tatli', label: 'Tatlı' },
  { id: 'icecekler', label: 'İçecekler' },
];

/**
 * USTA TAVACI GÜNCEL DİJİTAL MENÜSÜ
 * Her ürünün `image` alanı, sağlayacağınız ürün fotoğraflarıyla doğrudan doldurulmaya hazırdır.
 */
export const MENU_ITEMS: MenuItem[] = [
  // 1. KELLE PAÇA İLE BEYRAN
  {
    id: 'kelle-paca',
    name: 'Kelle Paça',
    category: 'kelle-paca-beyran',
    description: 'Geleneksel usulde uzun süre kaynatılmış, sıcak servis edilen şifalı kelle paça.',
    details: 'Sarımsak, sirke ve baharat eşliğinde sıcak olarak servis edilir.',
    portion: '1 Porsiyon',
    price: 300,
    image: '/assets/aistudio/33592ddc-5efb-423e-9a17-004af44eb466_639014715817050544_b483172e.webp',
  },
  {
    id: 'beyran',
    name: 'Beyran',
    category: 'kelle-paca-beyran',
    description: 'Gaziantep usulü yüksek ateşte hazırlanan, bol etli ve pirinçli gerçek beyran.',
    details: 'Uzun saatler ağır ateşte pişen kuzu eti, pirinç, sarımsak, biber ve et suyu ile bakır sahanda kaynatılarak servis edilir.',
    portion: '1 Porsiyon',
    price: 350,
    spiceNote: 'Orta Acılı',
    image: '/assets/aistudio/0edbaeb3-kuzu-butlu-beyran_e4ee5d04.webp',
  },

  // 2. ARA SICAK
  {
    id: 'mercimek-corba',
    name: 'Mercimek Çorba',
    category: 'ara-sicak',
    description: 'Günlük taze hazırlanan sıcak süzme mercimek çorbası (Tam veya Az seçenekli).',
    details: 'İsteğe göre limon ve pul biber eşliğinde sıcak servis edilir.',
    portion: 'Tam / Az',
    price: 100,
    image: '/assets/aistudio/images__37__40f34d88.jpg',
    variants: [
      { id: 'tam', label: 'Tam', price: 100 },
      { id: 'az', label: 'Az Çorba', price: 50 },
    ],
  },
  {
    id: 'findik-lahmacun',
    name: 'Fındık Lahmacun',
    category: 'ara-sicak',
    description: 'Sofraya sıcak başlangıç için çıtır fındık boy lahmacun (Antep veya Urfa).',
    details: 'Taş fırında ince hamurla pişirilen Antep (sarımsaklı) veya Urfa (soğanlı) fındık lahmacun.',
    portion: '1 Adet',
    price: 60,
    stoneOven: true,
    image: '/assets/aistudio/antep-findik-lahmacun694accb06072e_b30f49cc.webp',
    variants: [
      { id: 'antep-findik', label: 'Antep Fındık', price: 60 },
      { id: 'urfa-findik', label: 'Urfa Fındık', price: 60 },
    ],
  },
  {
    id: 'tabakalti-lahmacun',
    name: 'Tabakaltı Lahmacun',
    category: 'ara-sicak',
    description: 'Kebap ve tavaların altına özel tabakaltı lahmacun (Antep veya Urfa).',
    details: 'Taş fırından sıcak çıkan, Antep veya Urfa harçlı tabakaltı lahmacun.',
    portion: '1 Adet',
    price: 80,
    stoneOven: true,
    image: '/assets/aistudio/antep-ceviz-lahmacun694acd49147c7_385aec11.webp',
    variants: [
      { id: 'antep-tabakalti', label: 'Antep Tabakaltı', price: 80 },
      { id: 'urfa-tabakalti', label: 'Urfa Tabakaltı', price: 80 },
    ],
  },
  {
    id: 'patates-kizartmasi',
    name: 'Patates Kızartması',
    category: 'ara-sicak',
    description: 'Altın sarısı çıtır patates kızartması.',
    details: 'Sıcak ve çıtır olarak servis edilen porsiyon patates kızartması.',
    portion: '1 Porsiyon',
    price: 180,
    image: '/assets/aistudio/patates-kizartmasi_03b2ba68.webp',
  },
  {
    id: 'patlican-sogurme',
    name: 'Patlıcan Söğürme',
    category: 'ara-sicak',
    description: 'Közlenmiş patlıcan, biber ve domatesin zeytinyağlı sıcak buluşması.',
    details: 'Meşe közünde pişirilmiş patlıcanların ince doğranıp baharatlarla harmanlanmasıyla hazırlanır.',
    portion: '1 Porsiyon',
    price: 100,
    image: '/assets/aistudio/patlican-sogurme694ace1411d65_bcd55e5c.webp',
  },
  {
    id: 'kiremitte-sarimsak',
    name: 'Kiremitte Sarımsak',
    category: 'ara-sicak',
    description: 'Taş fırında kiremit kapta lokum gibi pişirilmiş bütün sarımsak.',
    details: 'Kebap ve tavaların en sevilen eşlikçisi; fırında yumuşacık pişirilmiş kiremitte sarımsak.',
    portion: '1 Porsiyon',
    price: 150,
    stoneOven: true,
    image: '/assets/aistudio/kiremitte-sarimsak694ace5286164_a057c365.webp',
  },
  {
    id: 'cigkofte',
    name: 'Çiğköfte',
    category: 'ara-sicak',
    description: 'Yeşillik ve limon eşliğinde porsiyon çiğköfte.',
    details: 'Taze marul, nane ve limonla servis edilen porsiyon çiğköfte.',
    portion: '1 Porsiyon',
    price: 150,
    spiceNote: 'Orta Acılı',
    image: '/assets/aistudio/cigkofte694acea4c1dcf_34e0be45.webp',
  },

  // 3. KEBAPLAR
  {
    id: 'iki-kisilik-karisik-kebap-menusu',
    name: 'İki Kişilik Karışık Kebap Menüsü',
    category: 'kebaplar',
    description:
      '1 şiş kanat, 1 şiş tavuk sarma, 1 şiş kuşbaşı, 1 şiş (acılı ya da acısız) kıyma, 2 adet pirzola, 2 adet Antep fındık lahmacun.',
    details:
      'İki kişi için zengin ocakbaşı menüsü: 1 şiş kanat, 1 şiş tavuk sarma, 1 şiş kuşbaşı, 1 şiş (acılı ya da acısız) kıyma, 2 adet pirzola ve 2 adet Antep fındık lahmacun.',
    portion: '2 Kişilik',
    price: 1300,
    image: '/assets/aistudio/6a05a6f4a7474_e1a64c3e.webp',
  },
  {
    id: 'kusbasi-kebap',
    name: 'Kuşbaşı Kebap',
    category: 'kebaplar',
    description: 'Meşe kömüründe özenle pişirilmiş yumuşacık kuzu kuşbaşı kebap.',
    details: 'Közlenmiş domates, biber ve sıcak pide eşliğinde servis edilir.',
    portion: '1 Porsiyon',
    price: 700,
    image: '/assets/aistudio/images__40__eeadc4d0.jpg',
  },
  {
    id: 'acili-kiyma',
    name: 'Acılı Kıyma',
    category: 'kebaplar',
    description: 'Acı biberle zırhta hazırlanıp kömür ateşinde pişirilen klasik acılı kıyma kebap.',
    details: 'Köz sebzeler, sumaklı soğan ve sıcak pide ile servis edilir.',
    portion: '1 Porsiyon',
    price: 380,
    spiceNote: 'Acılı',
    image: '/assets/aistudio/6af020f7f1b96_8fbec199.webp',
  },
  {
    id: 'sade-kiyma',
    name: 'Sade Kıyma',
    category: 'kebaplar',
    description: 'Acısız, sade et lezzetini öne çıkaran zırh kıyması kebap.',
    details: 'Kömür ateşinde sululuğunu koruyarak pişirilir, sıcak pide ve köz sebzelerle sunulur.',
    portion: '1 Porsiyon',
    price: 380,
    spiceNote: 'Acısız',
    image: '/assets/aistudio/sade-kiyma-kebap_cc2d897b.jpg',
  },
  {
    id: 'hashas-kebap',
    name: 'Haşhaş Kebap',
    category: 'kebaplar',
    description: 'Geleneksel baharat dengesiyle hazırlanan özel Haşhaş kebap.',
    details: 'Kömür ateşinde pişirilip sıcak pide ve yeşillik eşliğinde sunulur.',
    portion: '1 Porsiyon',
    price: 380,
    image: '/assets/aistudio/images__11__633a1a9c.jpg',
  },
  {
    id: 'domatesli-kebap',
    name: 'Domatesli Kebap',
    category: 'kebaplar',
    description: 'Taze domateslerle şişte birlikte pişen, sulu ve aromatik kebap.',
    details: 'Közlenmiş domateslerin suyuyla lezzetlenen kebap sıcak servis edilir.',
    portion: '1 Porsiyon',
    price: 400,
    image: '/assets/aistudio/Domatesli-Kebap-1024x768_76e34e02.jpg',
  },
  {
    id: 'patlican-kebap',
    name: 'Patlıcan Kebap',
    category: 'kebaplar',
    description: '1 şiş patlıcan ve 1 şiş domatesli kebaptan oluşan doyurucu porsiyon.',
    details: '1 şiş patlıcanlı kebap ve 1 şiş domatesli kebap olarak köz ateşinde hazırlanır.',
    portion: '1 Porsiyon',
    price: 600,
    image: '/assets/aistudio/images__12__7eb0e285.jpg',
  },
  {
    id: 'tavuk-sarma',
    name: 'Tavuk Sarma',
    category: 'kebaplar',
    description: 'Porsiyon 2 şiş olarak köz ateşinde pişirilen yumuşak tavuk sarma.',
    details: 'Özel sosla dinlendirilmiş 2 şiş tavuk sarma, köz sebze ve sıcak ekmek ile servis edilir.',
    portion: 'Porsiyon (2 Şiş)',
    price: 240,
    image: '/assets/aistudio/6a2c2313b5806_aa1b097a.webp',
  },
  {
    id: 'tavuk-kanat',
    name: 'Tavuk Kanat',
    category: 'kebaplar',
    description: 'Dışı kızarmış, içi sulu meşe kömüründe ızgara tavuk kanat.',
    details: 'Özel marinasyonla közde pişirilen tavuk kanat porsiyonu.',
    portion: '1 Porsiyon',
    price: 380,
    image: '/assets/aistudio/images__13__329fd344.jpg',
  },

  // 4. DÜRÜM
  {
    id: 'tavuk-sis-gogusten-durum',
    name: 'Tavuk Şiş (Göğüsten)',
    category: 'durum',
    description: 'Kömürde pişmiş tavuk göğüs şiş, yeşillik ve sıcak lavaş dürüm.',
    details: 'Taze göğüs etinden hazırlanan tavuk şiş, domates ve yeşillikle sıcak lavaşa sarılır.',
    portion: '1 Dürüm',
    price: 95,
    image: '/assets/aistudio/tavuk-sis-gogusten6ae1b44e96219_91a276c0.webp',
  },
  {
    id: 'kusbasi-durum',
    name: 'Kuşbaşı Dürüm',
    category: 'durum',
    description: 'Kömür ateşinde pişmiş yumuşacık kuşbaşı etten hazırlanan dürüm.',
    details: 'Sumaklı soğan, maydanoz ve köz biber eşliğinde sıcak lavaş dürüm.',
    portion: '1 Dürüm',
    price: 350,
    image: '/assets/aistudio/kusbasi-durumu-resim-935516_w600_h400_67bd9a13.png',
  },
  {
    id: 'acili-kiyma-durum',
    name: 'Acılı Kıyma Dürüm',
    category: 'durum',
    description: 'Acılı zırh kıyması kebap, yeşillik ve köz biberle sıcak dürüm.',
    details: 'Kömürde pişen acılı kıyma kebap taze lavaşa sarılarak servis edilir.',
    portion: '1 Dürüm',
    price: 190,
    spiceNote: 'Acılı',
    image: '/assets/aistudio/1639690199762_500x375_04922096.jpeg',
  },
  {
    id: 'sade-kiyma-durum',
    name: 'Sade Kıyma Dürüm',
    category: 'durum',
    description: 'Acısız zırh kıyması kebap ve taze garnitürlerle hazırlanan dürüm.',
    details: 'Acısız kebap sevenler için sıcak lavaş içinde sade kıyma dürüm.',
    portion: '1 Dürüm',
    price: 190,
    spiceNote: 'Acısız',
    image: '/assets/aistudio/images__39__21ecbb4f.jpg',
  },
  {
    id: 'hashas-durum',
    name: 'Haşhaş Dürüm',
    category: 'durum',
    description: 'Özel Haşhaş kebap ile hazırlanan doyurucu sıcak dürüm.',
    details: 'Közde pişen Haşhaş kebap, yeşillik ve domatesle sıcak lavaşta sunulur.',
    portion: '1 Dürüm',
    price: 190,
    image: '/assets/aistudio/haha_day_b136626e.jpeg',
  },
  {
    id: 'tavuk-sarma-durum',
    name: 'Tavuk Sarma Dürüm',
    category: 'durum',
    description: 'Közde pişmiş tavuk sarma ve taze yeşilliklerle sıcak lavaş dürüm.',
    details: 'Yumuşacık tavuk sarma parçaları sıcak lavaş içinde servis edilir.',
    portion: '1 Dürüm',
    price: 120,
    image: '/assets/aistudio/images__17__a8f1b41a.jpg',
  },
  {
    id: 'cigkofte-durum',
    name: 'Çiğköfte Dürüm',
    category: 'durum',
    description: 'Marul, yeşillik ve nar ekşisi ile hazırlanan çiğköfte dürüm.',
    details: 'Lavaş arasında taze yeşilliklerle servis edilen pratik çiğköfte dürüm.',
    portion: '1 Dürüm',
    price: 80,
    spiceNote: 'Orta Acılı',
    image: '/assets/aistudio/images__18__a28dc53f.jpg',
  },

  // 5. TAVA
  {
    id: 'sac-kavurma',
    name: 'Sac Kavurma',
    category: 'tava',
    description: 'Yüksek ateşte sacda sotelenmiş, biber ve domatesli nefis sac kavurma.',
    details: 'Kızgın sacda mühürlenerek pişirilen lokum et, biber, domates ve baharatlarla sıcak servis edilir.',
    portion: '1 Porsiyon',
    price: 590,
    image: '/assets/aistudio/sac_kavurma_f6c8a020.png',
  },
  {
    id: 'besni-tava',
    name: 'Besni Tava',
    category: 'tava',
    description: 'Yöresel usulde taş fırında kendi suyunda ağır pişirilmiş Besni tava.',
    details: 'Seçilmiş et ve taze sebzelerin uyumuyla taş fırında hazırlanan geleneksel Besni tava.',
    portion: '1 Porsiyon',
    price: 590,
    stoneOven: true,
    image: '/assets/aistudio/images__19__56404d5c.jpg',
  },
  {
    id: 'kilis-tava',
    name: 'Kilis Tava',
    category: 'tava',
    description: 'Patlıcan yatağında ince zırh kıyması, köz domates, biber ve sarımsakla Kilis tava.',
    details: 'Odun ateşli taş fırında kendi suyunda pişirilen klasik Kilis tava, sıcak pideyle sunulur.',
    portion: '1 Porsiyon',
    price: 390,
    stoneOven: true,
    image: '/assets/aistudio/kilis-tava_dfe3e6d2.jpg',
  },
  {
    id: 'eli-bogrunde',
    name: 'Eli Böğründe',
    category: 'tava',
    description: 'Kuşbaşı et, domates, biber ve sarımsağın tepside ayrı bölmelerde taş fırında piştiği spesiyal.',
    details: 'Taş fırında ağır ağır lokum kıvamına gelen geleneksel Eli Böğründe.',
    portion: '1 Porsiyon',
    price: 590,
    stoneOven: true,
    image: '/assets/aistudio/56718-1250x833_c4e464d4.webp',
  },
  {
    id: 'kusbasi-kasar-tava',
    name: 'Kuşbaşı Kaşar Tava',
    category: 'tava',
    description: 'Taş fırında pişen kuşbaşı tava üzerinde kızarmış bol kaşar peyniri.',
    details: 'Yumuşacık kuşbaşı et ve sebzelerin fırından çıkmadan eriyen kaşar peyniriyle buluşması.',
    portion: '1 Porsiyon',
    price: 650,
    stoneOven: true,
    image: '/assets/aistudio/kusbasi-kasar-tava694e9eb211571_5e69a77c.jpg',
  },
  {
    id: 'pirzola-tava',
    name: 'Pirzola Tava',
    category: 'tava',
    description: '4 adet kuzu pirzola ile sebzeli taş fırın pirzola tava.',
    details: '4 adet seçkin pirzola, domates, biber ve sarımsakla taş fırında kendi lezzetinde pişirilir.',
    portion: '4 Adet Pirzola',
    price: 800,
    stoneOven: true,
    image: '/assets/aistudio/images__20__68cc1ae4.jpg',
  },
  {
    id: 'siverek-tava',
    name: 'Siverek Tava',
    category: 'tava',
    description: 'Yöresel baharat ve taze sebzelerle taş fırında pişen Siverek tava.',
    details: 'Taş fırında suyunu kaybetmeden ağır ağır pişirilen yöresel Siverek tava.',
    portion: '1 Porsiyon',
    price: 590,
    stoneOven: true,
    image: '/assets/aistudio/images__42__a549c49d.jpg',
  },
  {
    id: 'belen-tava',
    name: 'Belen Tava',
    category: 'tava',
    description: 'Kuşbaşı et, biber, domates ve sarımsakla kendi sosunda fırınlanan Belen tava.',
    details: 'Yüksek ısılı taş fırında suyunu koruyarak pişirilen nefis Belen tava.',
    portion: '1 Porsiyon',
    price: 590,
    stoneOven: true,
    image: '/assets/aistudio/images__22__19cf4f99.jpg',
  },

  // 6. SPECIAL
  {
    id: 'kiremitte-kasarli-tavuk',
    name: 'Kiremitte Kaşarlı Tavuk',
    category: 'special',
    description: 'Kiremit kapta sebzeli tavuk sote üzerinde fırınlanmış erimiş kaşar peyniri.',
    details: 'Taş fırında kiremit içinde üzeri nar gibi kızartılarak sıcak servis edilir.',
    portion: '1 Porsiyon',
    price: 390,
    stoneOven: true,
    image: '/assets/aistudio/images__23__310e8519.jpg',
  },
  {
    id: 'alti-ezmeli',
    name: 'Altı Ezmeli',
    category: 'special',
    description: 'Közlenmiş domates ve biber ezmesi yatağında kebap (Kıyma, Kuşbaşı veya Karışık).',
    details: 'Köz domates ve biber ezmesi üzerine tercihinize göre kıyma, kuşbaşı veya karışık kebap ile servis edilir.',
    portion: '1 Porsiyon',
    price: 500,
    image: '/assets/aistudio/sddefault_1d1e2949.jpg',
    variants: [
      { id: 'kiyma', label: 'Kıyma', price: 500 },
      { id: 'kusbasi', label: 'Kuşbaşı', price: 800 },
      { id: 'karisik', label: 'Karışık', price: 650 },
    ],
  },
  {
    id: 'ali-nazik',
    name: 'Ali Nazik',
    category: 'special',
    description: 'Köz patlıcanlı sarımsaklı yoğurt yatağında tereyağlı kebap (Kıyma, Kuşbaşı veya Karışık).',
    details: 'Gaziantep mutfağının baş tacı Ali Nazik; seçtiğiniz et türü ve kızgın tereyağı sosuyla hazırlanır.',
    portion: '1 Porsiyon',
    price: 550,
    image: '/assets/aistudio/_0002s_0022_ali_nazik_sis_5099b6e4.jpg',
    variants: [
      { id: 'kiyma', label: 'Kıyma', price: 550 },
      { id: 'kusbasi', label: 'Kuşbaşı', price: 800 },
      { id: 'karisik', label: 'Karışık', price: 700 },
    ],
  },
  {
    id: 'pasa-kebabi',
    name: 'Paşa Kebabı',
    category: 'special',
    description: 'Özel sos ve sunumuyla Usta Tavacı Paşa Kebabı (Kıyma veya Kuşbaşı).',
    details: 'Tercihinize göre zırh kıyma veya kuzu kuşbaşı ile hazırlanan özel Paşa Kebabı.',
    portion: '1 Porsiyon',
    price: 490,
    image: '/assets/aistudio/pasa-kebabi694ea4ce5b8f7_33d6d076.webp',
    variants: [
      { id: 'kiyma', label: 'Kıyma', price: 490 },
      { id: 'kusbasi', label: 'Kuşbaşı', price: 600 },
    ],
  },
  {
    id: 'yogurtlu-kebap',
    name: 'Yoğurtlu Kebap',
    category: 'special',
    description: 'Sıcak pide üzerinde domates soslu ve süzme yoğurtlu kebap (Kıyma veya Kuşbaşı).',
    details: 'Kızgın tereyağı, domates sosu ve süzme yoğurt eşliğinde kıyma veya kuşbaşı seçenekli.',
    portion: '1 Porsiyon',
    price: 550,
    image: '/assets/aistudio/images__25__76195b64.jpg',
    variants: [
      { id: 'kiyma', label: 'Kıyma', price: 550 },
      { id: 'kusbasi', label: 'Kuşbaşı', price: 700 },
    ],
  },
  {
    id: 'yogurtlu-beyti',
    name: 'Yoğurtlu Beyti',
    category: 'special',
    description: 'Lavaşla sarılıp dilimlenen kebap, domates sosu, tereyağı ve yoğurt eşliğinde.',
    details: 'Fırınlanmış lavaş sarma beyti, domates sosu ve süzme yoğurtla servis edilir.',
    portion: '1 Porsiyon',
    price: 500,
    stoneOven: true,
    image: '/assets/aistudio/134_Rezept_Beyti-Yogurtlu-Naturjoghurt_cc0cf9b5.jpg',
  },
  {
    id: 'kasarli-beyti',
    name: 'Kaşarlı Beyti',
    category: 'special',
    description: 'Erimiş kaşar peyniriyle fırınlanmış, soslu ve yoğurtlu özel beyti.',
    details: 'Lavaş sarma beytinin taş fırında kaşar peyniriyle kızartılmış özel yorumu.',
    portion: '1 Porsiyon',
    price: 500,
    stoneOven: true,
    image: '/assets/aistudio/images__27__caabae19.jpg',
  },
  {
    id: 'kiremitte-kasarli-kebap',
    name: 'Kiremitte Kaşarlı Kebap',
    category: 'special',
    description: 'Kiremit kapta domates soslu kebap üzerinde kızarmış kaşar peyniri.',
    details: 'Taş fırında kiremit içinde sıcaklığıyla masaya gelen kaşarlı kebap.',
    portion: '1 Porsiyon',
    price: 600,
    stoneOven: true,
    image: '/assets/aistudio/kiremitte-kasarli-kebap694ea87572329_7c3babc6.webp',
  },
  {
    id: 'iki-kisilik-tava-menusu',
    name: 'İki Kişilik Tava Menüsü',
    category: 'special',
    description: '1 Eli Böğründe tava, 1 Kilis tava, 2 adet fındık lahmacun, 2 adet açık ayran.',
    details:
      'İki kişi için hazırlanmış doyurucu tava menüsü: 1 adet Eli Böğründe tava, 1 adet Kilis tava, 2 adet fındık lahmacun ve 2 adet açık ayran.',
    portion: '2 Kişilik',
    price: 1000,
    stoneOven: true,
  },

  // 7. FIRIN
  {
    id: 'lahmacun',
    name: 'Lahmacun',
    category: 'firin',
    description: 'Taş fırında çıtır pişmiş Antep veya Urfa lahmacun (sade ve kaşarlı seçeneklerle).',
    details: 'El açması ince hamur üzerinde taze harçla taş fırında pişirilir; yeşillik ve limonla servis edilir.',
    portion: '1 Adet',
    price: 120,
    stoneOven: true,
    image: '/assets/aistudio/236_346cd11e.jpeg',
    variants: [
      {
        id: 'antep-lahmacun',
        label: 'Antep Lahmacun',
        price: 120,
        image: '/assets/aistudio/236_346cd11e.jpeg',
      },
      {
        id: 'urfa-lahmacun',
        label: 'Urfa Lahmacun',
        price: 120,
        image: '/assets/aistudio/307382-1250x833_8212ba82.webp',
      },
      {
        id: 'antep-kasarli',
        label: 'Antep Kaşarlı',
        price: 160,
        image: '/assets/aistudio/_0003s_0011_kasarli_lahmacun_00c292ee.jpg',
      },
      {
        id: 'urfa-kasarli',
        label: 'Urfa Kaşarlı',
        price: 160,
        image: '/assets/aistudio/images__41__45e1fbeb.jpg',
      },
    ],
  },
  {
    id: 'karisik-pizza',
    name: 'Karışık Pizza',
    category: 'firin',
    description: 'Taş fırında bol malzemeli ve kaşarlı karışık pizza.',
    details: 'Günlük hamurla taş fırında çıtır kenarlı olarak hazırlanan karışık pizza.',
    portion: '1 Porsiyon',
    price: 380,
    stoneOven: true,
    image: '/assets/aistudio/images__30__e5d66070.jpg',
  },
  {
    id: 'ali-baba-pizza',
    name: 'Ali Baba Pizza',
    category: 'firin',
    description: 'Zengin özel içeriğiyle taş fırından Ali Baba Pizza.',
    details: 'Usta Tavacı taş fırınında özel malzeme seçimiyle hazırlanan doyurucu pizza.',
    portion: '1 Porsiyon',
    price: 500,
    stoneOven: true,
    image: '/assets/aistudio/bavarian-pizza_897f2399.jpg',
  },
  {
    id: 'kusbasili-kasarli-pide',
    name: 'Kuşbaşılı Kaşarlı Pide',
    category: 'firin',
    description: 'Kuzu kuşbaşı etli taş fırın pidesi (Sade Kuşbaşılı veya Kuşbaşı Kaşarlı).',
    details: 'El açması hamur üzerinde kuzu kuşbaşı ve sebzelerle taş fırında kızartılır.',
    portion: '1 Porsiyon',
    price: 400,
    stoneOven: true,
    image: '/assets/aistudio/images__31___1__e369558a.jpg',
    variants: [
      { id: 'kusbasili-pide', label: 'Kuşbaşılı Pide', price: 400 },
      { id: 'kusbasi-kasar', label: 'Kuşbaşı Kaşar', price: 450 },
    ],
  },
  {
    id: 'kiymali-kasarli-pide',
    name: 'Kıymalı Kaşarlı Pide',
    category: 'firin',
    description: 'Baharatlı kıyma harçlı taş fırın pidesi (Kıymalı veya Kıyma Kaşarlı).',
    details: 'Günlük hamur ve taze kıyma harcıyla taş fırında altın renginde pişirilir.',
    portion: '1 Porsiyon',
    price: 300,
    stoneOven: true,
    image: '/assets/aistudio/kiymali-kasarli-pide_6207fae9e89e6f7__1__55adb629.jpg',
    variants: [
      { id: 'kiymali-pide', label: 'Kıymalı Pide', price: 300 },
      { id: 'kiyma-kasar-pide', label: 'Kıyma Kaşar Pide', price: 350 },
    ],
  },
  {
    id: 'karisik-pide',
    name: 'Karışık Pide',
    category: 'firin',
    description: 'Kuşbaşı, kıyma ve kaşar peynirinin birleştiği zengin taş fırın pidesi.',
    details: 'Taş fırında kızartılarak dilimlenmiş olarak servis edilen karışık pide.',
    portion: '1 Porsiyon',
    price: 450,
    stoneOven: true,
    image: '/assets/aistudio/images__32___1__987ac516.jpg',
  },
  {
    id: 'kasarli-pide',
    name: 'Kaşarlı Pide',
    category: 'firin',
    description: 'Bol taze kaşar peynirli, çıtır kenarlı taş fırın pidesi.',
    details: 'Sıcak servis edilen, kenarları hafifçe tereyağlanmış kaşarlı pide.',
    portion: '1 Porsiyon',
    price: 300,
    stoneOven: true,
    image: '/assets/aistudio/images__33___1__d57c0304.jpg',
  },
  {
    id: 'sucuk-kasar-pide',
    name: 'Sucuk Kaşar Pide',
    category: 'firin',
    description: 'Seçilmiş sucuk dilimleri ve erimiş kaşar peynirli taş fırın pidesi.',
    details: 'Taş fırında nar gibi kızaran sucuklu kaşarlı pide.',
    portion: '1 Porsiyon',
    price: 350,
    stoneOven: true,
    image: '/assets/aistudio/images__34___1__36cb015d.jpg',
  },
  {
    id: 'mevlana-pide',
    name: 'Mevlana Pide',
    category: 'firin',
    description: 'İnce kıyım et ve kaşar uyumuyla taş fırından Mevlana pide.',
    details: 'Geleneksel Mevlana harcıyla taş fırında çıtır pişirilir.',
    portion: '1 Porsiyon',
    price: 450,
    stoneOven: true,
    image: '/assets/aistudio/images__35___1__a8f649a5.jpg',
  },
  {
    id: 'gorele-pide',
    name: 'Görele Pide',
    category: 'firin',
    description: 'Özel harcı ve tereyağı aromasıyla taş fırından Görele pide.',
    details: 'Usta elinden çıkan, sıcak servis edilen Görele pide.',
    portion: '1 Porsiyon',
    price: 450,
    stoneOven: true,
    image: '/assets/aistudio/yl7s-listing__1__bb3666fe.webp',
  },
  {
    id: 'bicak-arasi-pide',
    name: 'Bıçak Arası Pide',
    category: 'firin',
    description: 'Bıçakla incecik doğranmış seçme etlerle hazırlanan özel taş fırın pidesi.',
    details: 'Zırh / bıçak kıyması tadında ince doğranmış et ve sebzelerle hazırlanan Bıçak Arası Pide.',
    portion: '1 Porsiyon',
    price: 600,
    stoneOven: true,
    image: '/assets/aistudio/images__36___2__58673631.jpg',
  },

  // 8. TATLI (KÜNEFE & ŞEKERLİ BÖREK)
  {
    id: 'kunefe',
    name: 'Künefe',
    category: 'tatli',
    description: 'Sıcak şerbetli, uzayan peynirli 1 kişilik taze künefe.',
    details: 'Sipariş üzerine kızartılarak sıcak servis edilen 1 kişilik künefe.',
    portion: '1 Kişilik',
    price: 160,
    image: '/assets/aistudio/images__28__8bc5d97d.jpg',
  },
  {
    id: 'sekerli-borek-pide',
    name: 'Şekerli Börek (Pide)',
    category: 'tatli',
    description: 'Taş fırından çıkan porsiyon geleneksel şekerli börek (pide).',
    details: 'Geleneksel lezzet, taş fırında sıcak hazırlanıp porsiyon olarak servis edilir.',
    portion: 'Porsiyon',
    price: 350,
    stoneOven: true,
    image: '/assets/aistudio/7f975f7c-sekerli-pide__1__d783891c.webp',
  },

  // 9. İÇECEKLER
  {
    id: 'su',
    name: 'Su',
    category: 'icecekler',
    description: 'Soğuk içme suyu.',
    details: 'Soğuk servis edilir.',
    portion: '1 Adet',
    price: 20,
    image: '/assets/aistudio/1763165261_idsoj_d56fff60.jpg',
  },
  {
    id: 'soda',
    name: 'Soda',
    category: 'icecekler',
    description: 'Soğuk maden suyu.',
    details: 'Soğuk servis edilir.',
    portion: '1 Adet',
    price: 30,
    image: '/assets/aistudio/soda_13c6d841.webp',
  },
  {
    id: 'ayran',
    name: 'Ayran',
    category: 'icecekler',
    description: 'Soğuk, bol köpüklü taze ayran.',
    details: 'Tava, kebap ve lahmacunun vazgeçilmez eşlikçisi.',
    portion: '1 Adet',
    price: 40,
    image: '/assets/aistudio/ayran_05fe2442.webp',
  },
  {
    id: 'salgam',
    name: 'Şalgam',
    category: 'icecekler',
    description: 'Acılı veya acısız seçenekli soğuk şalgam suyu.',
    details: 'Tercihinize göre acılı veya acısız soğuk şalgam.',
    portion: '1 Adet',
    price: 50,
    image: '/assets/aistudio/images__29__77dd2b9f.jpg',
    variants: [
      { id: 'acili', label: 'Acılı', price: 50 },
      { id: 'acisiz', label: 'Acısız', price: 50 },
    ],
  },
  {
    id: 'kutu-icecekler',
    name: 'Kutu İçecekler',
    category: 'icecekler',
    description: 'Kola, Fanta, Sprite, Ice Tea, Meyve Suyu ve Meysu Kola çeşitleri.',
    details: 'Soğuk kutu içecek seçeneklerinden dilediğinizi seçebilirsiniz.',
    portion: '1 Kutu',
    price: 50,
    image: '/assets/aistudio/kutu-icecekler694eb3b3a608d_0081086a.jpg',
    variants: [
      { id: 'kola', label: 'Kola', price: 60 },
      { id: 'fanta', label: 'Fanta', price: 60 },
      { id: 'sprite', label: 'Sprite', price: 60 },
      { id: 'icetea', label: 'Ice Tea', price: 60 },
      { id: 'meyve-suyu', label: 'Meyve Suyu', price: 60 },
      { id: 'meysu-kola', label: 'Meysu Kola', price: 50 },
    ],
  },
];

// Sofranı Oluştur — Yan ürünler (gerçek menü fiyatlarıyla uyumlu)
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
    id: 'ayran',
    key: 'ayran',
    name: 'Ayran',
    description: 'Kişi sayısına göre soğuk ayran.',
    pricePerUnit: 40,
    unitLabel: 'Adet',
  },
  {
    id: 'patlican-sogurme',
    key: 'salata',
    name: 'Patlıcan Söğürme',
    description: 'Közlenmiş patlıcan, biber ve domatesli sıcak ara sıcak.',
    pricePerUnit: 100,
    unitLabel: 'Porsiyon',
  },
  {
    id: 'cigkofte',
    key: 'meze',
    name: 'Çiğköfte',
    description: 'Yeşillik ve limon eşliğinde porsiyon çiğköfte.',
    pricePerUnit: 150,
    unitLabel: 'Porsiyon',
  },
  {
    id: 'salgam__acisiz',
    key: 'icecek',
    name: 'Şalgam veya Kutu İçecek',
    description: 'Soğuk şalgam veya kutu içecek (notunuzda çeşidi belirtebilirsiniz).',
    pricePerUnit: 50,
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
    description: 'Kilis tava, Belen tava, Eli Böğründe ve Sac Kavurma ağırlıklı taş fırın sofrası.',
  },
  {
    key: 'kebap',
    label: 'Kebap',
    description: 'Ali Nazik, Acılı/Sade Kıyma, Yoğurtlu Beyti ve Karışık Kebap sofrası.',
  },
  {
    key: 'lahmacun',
    label: 'Lahmacun',
    description: 'Taş fırından çıtır Antep, Urfa ve kaşarlı lahmacun ağırlıklı sofra.',
  },
  {
    key: 'pide',
    label: 'Pide',
    description: 'Kuşbaşılı, kıymalı, karışık ve Mevlana taş fırın pideleri.',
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

export function getMenuItemById(
  id: string,
  sourceItems: MenuItem[] = MENU_ITEMS
): MenuItem | undefined {
  const baseId = id.split('__')[0];
  return sourceItems.find((item) => item.id === baseId);
}

export function buildRecommendedTable(
  guests: GuestCountKey,
  focus: MealFocusKey,
  selectedSides: Array<SideOptionItem['key']>,
  sourceItems: MenuItem[] = MENU_ITEMS
): {
  mains: BuilderRecommendation[];
  sides: BuilderRecommendation[];
  total: number;
} {
  const guestConfig = GUEST_COUNT_OPTIONS.find((g) => g.key === guests) ?? GUEST_COUNT_OPTIONS[1];
  const n = guestConfig.servings;
  const mains: BuilderRecommendation[] = [];

  const pushMain = (itemId: string, quantity: number, variantId?: string) => {
    const item = sourceItems.find((m) => m.id === itemId);
    if (!item || quantity <= 0) return;

    if (variantId && item.variants) {
      const variant = item.variants.find((v) => v.id === variantId);
      if (variant) {
        mains.push({
          itemId: `${item.id}__${variant.id}`,
          name: `${item.name} (${variant.label})`,
          quantity,
          unitPrice: variant.price,
          portion: item.portion,
        });
        return;
      }
    }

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
      pushMain('iki-kisilik-tava-menusu', 1);
    } else if (n === 4) {
      pushMain('kilis-tava', 2);
      pushMain('belen-tava', 1);
      pushMain('eli-bogrunde', 1);
    } else if (n === 6) {
      pushMain('kilis-tava', 2);
      pushMain('belen-tava', 2);
      pushMain('eli-bogrunde', 1);
      pushMain('sac-kavurma', 1);
    } else {
      pushMain('kilis-tava', 3);
      pushMain('belen-tava', 2);
      pushMain('eli-bogrunde', 2);
      pushMain('sac-kavurma', 1);
    }
  } else if (focus === 'kebap') {
    if (n === 1) {
      pushMain('ali-nazik', 1, 'kiyma');
    } else if (n === 2) {
      pushMain('iki-kisilik-karisik-kebap-menusu', 1);
    } else if (n === 4) {
      pushMain('ali-nazik', 1, 'kiyma');
      pushMain('acili-kiyma', 1);
      pushMain('yogurtlu-beyti', 1);
      pushMain('patlican-kebap', 1);
    } else if (n === 6) {
      pushMain('iki-kisilik-karisik-kebap-menusu', 1);
      pushMain('ali-nazik', 2, 'kiyma');
      pushMain('acili-kiyma', 1);
      pushMain('sade-kiyma', 1);
    } else {
      pushMain('iki-kisilik-karisik-kebap-menusu', 2);
      pushMain('ali-nazik', 2, 'karisik');
      pushMain('yogurtlu-beyti', 2);
    }
  } else if (focus === 'lahmacun') {
    const lahmacunPerPerson = 3;
    const totalCount = n * lahmacunPerPerson;
    const antepCount = Math.ceil(totalCount * 0.5);
    const kasarCount = Math.floor(totalCount * 0.25);
    const urfaCount = Math.max(0, totalCount - antepCount - kasarCount);
    pushMain('lahmacun', antepCount, 'antep-lahmacun');
    pushMain('lahmacun', urfaCount, 'urfa-lahmacun');
    pushMain('lahmacun', kasarCount, 'antep-kasarli');
  } else if (focus === 'pide') {
    if (n === 1) {
      pushMain('kusbasili-kasarli-pide', 1, 'kusbasili-pide');
    } else if (n === 2) {
      pushMain('kusbasili-kasarli-pide', 1, 'kusbasili-pide');
      pushMain('kiymali-kasarli-pide', 1, 'kiymali-pide');
    } else if (n === 4) {
      pushMain('kusbasili-kasarli-pide', 2, 'kusbasili-pide');
      pushMain('kusbasili-kasarli-pide', 1, 'kusbasi-kasar');
      pushMain('karisik-pide', 1);
    } else if (n === 6) {
      pushMain('kusbasili-kasarli-pide', 2, 'kusbasili-pide');
      pushMain('karisik-pide', 2);
      pushMain('mevlana-pide', 1);
      pushMain('kiymali-kasarli-pide', 1, 'kiymali-pide');
    } else {
      pushMain('kusbasili-kasarli-pide', 3, 'kusbasili-pide');
      pushMain('karisik-pide', 2);
      pushMain('mevlana-pide', 2);
      pushMain('kiymali-kasarli-pide', 1, 'kiyma-kasar-pide');
    }
  } else {
    // Karışık sofra
    if (n === 1) {
      pushMain('kilis-tava', 1);
      pushMain('lahmacun', 1, 'antep-lahmacun');
    } else if (n === 2) {
      pushMain('kilis-tava', 1);
      pushMain('ali-nazik', 1, 'kiyma');
      pushMain('lahmacun', 2, 'antep-lahmacun');
    } else if (n === 4) {
      pushMain('kilis-tava', 1);
      pushMain('belen-tava', 1);
      pushMain('ali-nazik', 1, 'kiyma');
      pushMain('kusbasili-kasarli-pide', 1, 'kusbasili-pide');
      pushMain('lahmacun', 4, 'antep-lahmacun');
    } else if (n === 6) {
      pushMain('kilis-tava', 2);
      pushMain('eli-bogrunde', 1);
      pushMain('ali-nazik', 1, 'karisik');
      pushMain('yogurtlu-beyti', 1);
      pushMain('karisik-pide', 1);
      pushMain('lahmacun', 6, 'antep-lahmacun');
    } else {
      pushMain('iki-kisilik-karisik-kebap-menusu', 1);
      pushMain('kilis-tava', 2);
      pushMain('belen-tava', 2);
      pushMain('kusbasili-kasarli-pide', 2, 'kusbasili-pide');
      pushMain('lahmacun', 8, 'antep-lahmacun');
    }
  }

  const sides: BuilderRecommendation[] = selectedSides
    .map((key) => {
      const side = SIDE_OPTIONS.find((s) => s.key === key)!;
      const liveItem = getMenuItemById(side.id, sourceItems);
      const quantity =
        key === 'ayran' || key === 'icecek' ? n : Math.max(1, Math.ceil(guestConfig.sideFactor / 2));
      return {
        itemId: side.id,
        name: liveItem ? liveItem.name : side.name,
        quantity,
        unitPrice: liveItem ? liveItem.price : side.pricePerUnit,
        portion: liveItem ? liveItem.portion : side.unitLabel,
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
  return (
    new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount) + ' ₺'
  );
}
