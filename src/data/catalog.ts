export type SeasonMode = 'standaard' | 'valentijn';

export type PageId =
  | 'home'
  | 'rozenboeketten'
  | 'trosrozen'
  | 'mixed'
  | 'extras'
  | 'bruiloften'
  | 'over-mira'
  | 'voorwaarden'
  | OccasionId;

export type RoseColorId = 'rood' | 'wit' | 'roze' | 'bijzonder';

export type RoseQuantity = 20 | 30 | 40 | 50 | 60 | 80 | 100;

export interface RoseExtraPrices {
  sluier: number;
  lint: number;
  gipsnaam: number;
  gipsrand: number;
}

export interface StandaloneExtraPrices {
  losseSluier: number;
  losLint: number;
}

export interface PriceConfig {
  activeSeason: SeasonMode;
  seasonLabel: string;
  roses: {
    standaard: Record<RoseQuantity, number>;
    valentijn: Record<RoseQuantity, number>;
  };
  extrasWithBouquet: RoseExtraPrices;
  standaloneExtras: StandaloneExtraPrices;
  startingPrices: {
    trosrozen: number;
    mixed: number;
    manden: number;
  };
}

export interface HomepageCardConfig {
  id: string;
  targetPage: Exclude<PageId, 'home' | 'over-mira' | 'voorwaarden'>;
  label: string;
  sublabel: string;
  imageSrc: string;
}

export type OrderChannel = 'instagram' | 'whatsapp';

export interface TermsAndCareTexts {
  pageTitle: string;
  pageSubtitle: string;
  careTitle: string;
  careTips: string[];
  termsTitle: string;
  termsItems: string[];
}

export interface SiteTexts {
  brandTitle: string;
  brandTitleItalic: string;
  navCtaLabel: string;
  reviewsHeading: string;
  reviewsSubheading: string;
  occasionsHeading: string;
  occasionsSubheading: string;
  about: {
    eyebrow: string;
    heading: string;
    paragraph1: string;
    paragraph2: string;
    pickupLabel: string;
    pickupValue: string;
    pickupNote: string;
    orderLabel: string;
    orderNote: string;
    qualityLabel: string;
    qualityValue: string;
    qualityNote: string;
    portfolioLinkLabel: string;
  };
  pages: {
    rozenTitle: string;
    rozenDescription: string;
    rozenPackagingNote: string;
    trosrozenTitle: string;
    trosrozenDescription: string;
    mixedTitle: string;
    mixedDescription: string;
    extrasTitle: string;
    extrasDescription: string;
    bruiloftenTitle: string;
    bruiloftenDescription: string;
    bruiloftenFormTitle: string;
    bruiloftenFormDescription: string;
    portfolioTitle: string;
    portfolioDescription: string;
  };
  termsAndCare: TermsAndCareTexts;
  footer: {
    description: string;
    pickupLine: string;
    bottomNote: string;
  };
}

export interface WeddingGalleryItem {
  src: string;
  title: string;
}

export type RibbonFontStyle = 'sierletters' | 'normaal';

export interface BlockedDateRange {
  id: string;
  startDate: string;
  endDate: string;
  reason?: string;
}

export interface AvailabilityConfig {
  trosrozenAvailable: boolean;
  trosrozenNote: string;
  pioenenAvailable: boolean;
  pioenenNote: string;
  mandenAvailable: boolean;
  mandenNote: string;
  blockedDates: BlockedDateRange[];
}

export type OccasionId =
  | 'bloembasket'
  | 'eidbloemen'
  | 'moederdag'
  | 'valentijnsdag';

export interface SpecialOccasionItem {
  id: OccasionId;
  title: string;
  subtitle: string;
  description: string;
  startingPrice: number;
  imageSrc: string;
  visible: boolean;
  budgetOptions: string[];
}

export interface ReviewItem {
  id: string;
  author: string;
  occasion: string;
  text: string;
}

export interface SiteConfig {
  heroSubtitle: string;
  heroCtaLabel: string;
  orderChannel: OrderChannel;
  whatsappNumber: string;
  logoSrc: string;
  aboutPhotoSrc: string;
  availability: AvailabilityConfig;
  occasions: SpecialOccasionItem[];
  reviews: ReviewItem[];
  homepageCards: HomepageCardConfig[];
  roseColors: RoseColorOption[];
  catalogItems: CatalogItem[];
  weddingGallery: WeddingGalleryItem[];
  lookbookPhotos: LookbookPhoto[];
  prices: PriceConfig;
  texts: SiteTexts;
}

export const DEFAULT_PRICE_CONFIG: PriceConfig = {
  activeSeason: 'standaard',
  seasonLabel: 'Valentijnstarief (Seizoensprijzen)',
  roses: {
    standaard: {
      20: 45,
      30: 65,
      40: 85,
      50: 105,
      60: 125,
      80: 165,
      100: 195,
    },
    valentijn: {
      20: 65,
      30: 95,
      40: 120,
      50: 145,
      60: 175,
      80: 225,
      100: 265,
    },
  },
  extrasWithBouquet: {
    sluier: 25,
    lint: 15,
    gipsnaam: 20,
    gipsrand: 15,
  },
  standaloneExtras: {
    losseSluier: 25,
    losLint: 15,
  },
  startingPrices: {
    trosrozen: 55,
    mixed: 55,
    manden: 75,
  },
};

export const INSTAGRAM_HANDLE = 'mirabloomsnl';
export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/mirabloomsnl/';
export const INSTAGRAM_DM_URL = 'https://ig.me/m/mirabloomsnl';
export const LOGO_PATH = '/assets/aistudio/IMG_1077_d341da83.jpeg';

export interface RoseColorOption {
  id: RoseColorId;
  name: string;
  subtitle: string;
  description: string;
  onRequestOnly?: boolean;
  swatchHex: string;
  images: { src: string; caption: string }[];
}

export const ROSE_COLORS: RoseColorOption[] = [
  {
    id: 'rood',
    name: 'Rode Rozen',
    subtitle: 'Dieprood · Klassiek',
    description:
      'Volle, fluweelrode rozen met lange stelen, strak verpakt in wit of zwart luxe papier. Ideaal voor aanzoeken, jubilea of een onvergetelijk gebaar.',
    swatchHex: '#6F1420',
    images: [
      {
        src: '/assets/aistudio/IMG_1076_cfcbf239.jpeg',
        caption: '100 rode rozen in wit papier met gepersonaliseerd satijnen lint',
      },
      {
        src: '/assets/aistudio/IMG_1062_e2100846.jpeg',
        caption: 'Rode rozen in zwart papier met zwart-gouden lint',
      },
      {
        src: '/assets/aistudio/IMG_1086_6c85d18f.jpeg',
        caption: 'Rode rozen met gipskruid initialen en parel-sluier',
      },
      {
        src: '/assets/aistudio/IMG_1045_516ea8a1.jpeg',
        caption: 'Rode rozen met gipskruid rand en gepersonaliseerd lint',
      },
      {
        src: '/assets/aistudio/IMG_1041_07e85625.jpeg',
        caption: 'Rode rozen afgewerkt met bedrukte witte tule sluier',
      },
      {
        src: '/assets/aistudio/IMG_1092_f031dcde.jpeg',
        caption: 'Rode rozen met gipskruid naam en handgeschreven kaart',
      },
    ],
  },
  {
    id: 'wit',
    name: 'Witte Rozen',
    subtitle: 'Ivoorwit · Tijdloos',
    description:
      'Pure, volle witte rozen in helder wit of zacht linnen papier. Geliefd voor bruiloften, Nikah, kraambezoek en elegante verrassingen.',
    swatchHex: '#F3EFE6',
    images: [
      {
        src: '/assets/aistudio/IMG_1075_94ec4dc6.jpeg',
        caption: 'Witte rozen in wit papier met wit satijnen lint',
      },
      {
        src: '/assets/aistudio/IMG_1090_f4425cee.jpeg',
        caption: 'XL wit rozenboeket met persoonlijk satijnen lint',
      },
      {
        src: '/assets/aistudio/IMG_1109_41ff7930.jpeg',
        caption: 'Detailopname wit rozenboeket met bruidshenna',
      },
      {
        src: '/assets/aistudio/IMG_1111_d4100895.jpeg',
        caption: 'Luxe trio met witte en rode rozen en MIRA Blooms lint',
      },
    ],
  },
  {
    id: 'roze',
    name: 'Roze Rozen',
    subtitle: 'Zachtroze & Blush',
    description:
      'Romantische zachtroze en blush rozen, prachtig te combineren met witte parel-tule of een gipskruid naam in het midden.',
    swatchHex: '#DFA8B3',
    images: [
      {
        src: '/assets/aistudio/IMG_1093_3c97a22f.jpeg',
        caption: 'Blush roze rozen met gipskruid naam en parel-sluier',
      },
      {
        src: '/assets/aistudio/IMG_1087_ed453463.jpeg',
        caption: 'Roze rozen in wit papier met gipskruid naam',
      },
      {
        src: '/assets/aistudio/IMG_1082_64424b17.jpeg',
        caption: 'Donkerroze en rode rozen met pareldetails in zwart papier',
      },
    ],
  },
  {
    id: 'bijzonder',
    name: 'Bijzondere Kleuren',
    subtitle: 'Lichtblauw, paars & maatwerk · Op aanvraag',
    description:
      'Op zoek naar lichtblauwe, lila, paarse of tweekleurige rozen? Deze kleuren worden speciaal per veilingdag ingekocht. De prijs bespreken we vooraf op aanvraag.',
    onRequestOnly: true,
    swatchHex: '#A7CFE0',
    images: [
      {
        src: '/assets/aistudio/IMG_1059_c9569ea9.jpeg',
        caption: 'Lichtblauwe & witte rozen met gipskruid naam in blauw papier',
      },
      {
        src: '/assets/aistudio/IMG_1035_d6e707c3.jpeg',
        caption: 'Paarse & lila tinten gecombineerd met zachtroze rozen',
      },
      {
        src: '/assets/aistudio/IMG_1082_64424b17.jpeg',
        caption: 'Tweekleurig rood en roze met parelaccenten',
      },
    ],
  },
];

export interface CatalogItem {
  id: string;
  category: 'trosrozen' | 'mixed' | 'losse-extras' | OccasionId;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  extraImages?: string[];
  priceType: 'starting' | 'fixed';
  startingPriceKey?: 'trosrozen' | 'mixed' | 'manden';
  fixedPriceKey?: 'losseSluier' | 'losLint';
  note: string;
  budgetOptions?: string[];
}

export const CATALOG_ITEMS: CatalogItem[] = [
  // Trosrozen
  {
    id: 'tros-creme-blush',
    category: 'trosrozen',
    title: 'Crème & Blush Trosrozen',
    subtitle: 'Trosrozen · Meerdere bloemknoppen per steel',
    description: '',
    image: '/assets/aistudio/IMG_1091_7ebff67a.jpeg',
    priceType: 'starting',
    startingPriceKey: 'trosrozen',
    note: 'Prijs varieert door soort & seizoen',
    budgetOptions: ['€55 – €75', '€75 – €110', '€110 – €150', '€150+'],
  },
  {
    id: 'tros-blush-lila',
    category: 'trosrozen',
    title: 'Blush, Oudroze & Lila Trosrozen',
    subtitle: 'Trosrozen · Garden-stijl',
    description: '',
    image: '/assets/aistudio/IMG_1080_2dc5b8af.jpeg',
    priceType: 'starting',
    startingPriceKey: 'trosrozen',
    note: 'Ook mogelijk met gipskruid naam',
    budgetOptions: ['€55 – €75', '€75 – €110', '€110 – €150', '€150+'],
  },
  {
    id: 'tros-kleurrijk-mix',
    category: 'trosrozen',
    title: 'Kleurrijke Trosrozen Mix',
    subtitle: 'Trosrozen · Wit, fuchsia & perzik',
    description: '',
    image: '/assets/aistudio/IMG_1084_df8a57e0.jpeg',
    priceType: 'starting',
    startingPriceKey: 'trosrozen',
    note: 'Verkrijgbaar met satijnen lint',
    budgetOptions: ['€65 – €95', '€95 – €135', '€135 – €180', '€180+'],
  },
  {
    id: 'tros-parel-feest',
    category: 'trosrozen',
    title: 'Trosrozen met Pareltule & Lint',
    subtitle: 'Trosrozen · Feestelijke afwerking',
    description: '',
    image: '/assets/aistudio/IMG_1078_485ecc00.jpeg',
    priceType: 'starting',
    startingPriceKey: 'trosrozen',
    note: 'Linttekst volledig naar wens',
    budgetOptions: ['€65 – €95', '€95 – €135', '€135 – €180', '€180+'],
  },
  {
    id: 'tros-sofia-gipsnaam',
    category: 'trosrozen',
    title: 'Blush Trosrozen met Gipskruid Naam',
    subtitle: 'Trosrozen · Gepersonaliseerd',
    description: '',
    image: '/assets/aistudio/IMG_1106_c6393e57.jpeg',
    priceType: 'starting',
    startingPriceKey: 'trosrozen',
    note: 'Naam of initialen naar wens',
    budgetOptions: ['€65 – €95', '€95 – €135', '€135 – €180', '€180+'],
  },
  {
    id: 'tros-xl-verloving',
    category: 'trosrozen',
    title: 'XL Trosrozen Verlovingsboeket',
    subtitle: 'Trosrozen · Groot formaat',
    description: '',
    image: '/assets/aistudio/IMG_1107_cb9fc042.jpeg',
    priceType: 'starting',
    startingPriceKey: 'trosrozen',
    note: 'Ideaal voor verloving & Nikah',
    budgetOptions: ['€95 – €135', '€135 – €175', '€175 – €225', '€225+'],
  },

  // Mixed Bouquets & Bloemenmanden
  {
    id: 'mixed-pioenen',
    category: 'mixed',
    title: 'Pioenrozen Boeket',
    subtitle: 'Mixed & Seizoensbloemen',
    description: '',
    image: '/assets/aistudio/IMG_1079_bfcd2533.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Seizoensgebonden bloemsoort',
    budgetOptions: ['€55 – €80', '€80 – €115', '€115 – €150', '€150+'],
  },
  {
    id: 'mixed-calla-craspedia',
    category: 'mixed',
    title: 'Pastel Mix met Calla & Craspedia',
    subtitle: 'Mixed Bouquet · Op maat & budget',
    description: '',
    image: '/assets/aistudio/IMG_1103_359571b9.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Samenstelling afgestemd op budget',
    budgetOptions: ['€55 – €75', '€75 – €110', '€110 – €150', '€150+'],
  },
  {
    id: 'mixed-lelie-roos',
    category: 'mixed',
    title: 'Lelie & Rozen Statement Boeket',
    subtitle: 'Mixed Bouquet · Op maat & budget',
    description: '',
    image: '/assets/aistudio/lelie_boeket_insta.jpg',
    extraImages: ['/assets/aistudio/IMG_1088_354e1f3f.jpeg'],
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Ook mogelijk als cadeauboeket',
    budgetOptions: ['€65 – €95', '€95 – €130', '€130 – €175', '€175+'],
  },
  {
    id: 'mixed-calla-zwart',
    category: 'mixed',
    title: 'Donkere Calla & Astilbe Mix',
    subtitle: 'Mixed Bouquet · Modern',
    description: '',
    image: '/assets/aistudio/IMG_1036_cb5bce2a.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Samenstelling naar dagverse voorraad',
    budgetOptions: ['€55 – €80', '€80 – €115', '€115 – €150', '€150+'],
  },
  {
    id: 'mixed-hortensia-roos',
    category: 'mixed',
    title: 'Witte Hortensia & Roze Trosrozen',
    subtitle: 'Mixed Bouquet · Luxe vorm',
    description: '',
    image: '/assets/aistudio/IMG_1042_8f962426.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Volle ronde vorm',
    budgetOptions: ['€65 – €95', '€95 – €130', '€130 – €170', '€170+'],
  },

  // Losse Extra's
  {
    id: 'los-sluier',
    category: 'losse-extras',
    title: 'Losse Sluier (Veil)',
    subtitle: 'Losse verkoop · Afhalen in Lisserbroek',
    description:
      'Luxe witte tule sluier om over een boeket te draperen, naar wens afgewerkt met jouw eigen korte tekst in sierletters.',
    image: '/assets/aistudio/IMG_1043_331a8875.jpeg',
    priceType: 'fixed',
    fixedPriceKey: 'losseSluier',
    note: 'Ook direct bij een rozenboeket te bestellen',
  },
  {
    id: 'los-lint',
    category: 'losse-extras',
    title: 'Los Gepersonaliseerd Lint',
    subtitle: 'Losse verkoop · Satijn naar wens bedrukt',
    description:
      'Breed satijnen lint bedrukt met namen, een datum, Eid Mubarak, Umrah Mubarak of een eigen lieve boodschap in goud, zwart of zilver.',
    image: '/assets/aistudio/IMG_1076_cfcbf239.jpeg',
    priceType: 'fixed',
    fixedPriceKey: 'losLint',
    note: 'Kleur lint & opdruk volledig naar keuze',
  },

  // Bloembasket
  {
    id: 'basket-duo-op-maat',
    category: 'bloembasket',
    title: 'Rieten Bloemenmand op Maat',
    subtitle: 'Bloembasket · Satijnen strik & lint',
    description: '',
    image: '/assets/aistudio/IMG_1097_7034ec4e.jpeg',
    priceType: 'starting',
    startingPriceKey: 'manden',
    note: 'Afhalen op afspraak in Lisserbroek',
    budgetOptions: ['€75 – €100', '€100 – €140', '€140 – €180', '€180+'],
  },
  {
    id: 'basket-hortensia-roze',
    category: 'bloembasket',
    title: 'Roze Hortensia Bloemenmand',
    subtitle: 'Bloembasket · Cadeau & kraamfeest',
    description: '',
    image: '/assets/aistudio/IMG_1048_7982ea86.jpeg',
    priceType: 'starting',
    startingPriceKey: 'manden',
    note: 'Inclusief gepersonaliseerd lint naar wens',
    budgetOptions: ['€75 – €100', '€100 – €140', '€140 – €180', '€180+'],
  },
  {
    id: 'basket-wit-anthurium',
    category: 'bloembasket',
    title: 'Witte Hortensia & Anthurium Mand',
    subtitle: 'Bloembasket · Luxe uitvoering',
    description: '',
    image: '/assets/aistudio/IMG_1050_abb6be99.jpeg',
    priceType: 'starting',
    startingPriceKey: 'manden',
    note: 'Ook met persoonlijke tekst',
    budgetOptions: ['€75 – €100', '€100 – €140', '€140 – €180', '€180+'],
  },

  // Eid Bloemen
  {
    id: 'eid-feest-boeket',
    category: 'eidbloemen',
    title: 'Eid Feestboeket met Lint',
    subtitle: 'Eid Bloemen · Feestelijke tinten',
    description: '',
    image: '/assets/aistudio/IMG_1078_485ecc00.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Afgewerkt met Eid Mubarak lint',
    budgetOptions: ['€55 – €80', '€80 – €120', '€120 – €160', '€160+'],
  },
  {
    id: 'eid-bloemenmand',
    category: 'eidbloemen',
    title: 'Eid Bloemenmand',
    subtitle: 'Eid Bloemen · Rijk gevuld cadeau',
    description: '',
    image: '/assets/aistudio/IMG_1050_abb6be99.jpeg',
    priceType: 'starting',
    startingPriceKey: 'manden',
    note: 'Afhalen op afspraak in Lisserbroek',
    budgetOptions: ['€75 – €100', '€100 – €140', '€140 – €180', '€180+'],
  },

  // Moederdag
  {
    id: 'moederdag-mand',
    category: 'moederdag',
    title: 'Moederdag Bloemenmand',
    subtitle: 'Moederdag · Liefdevol gebaar',
    description: '',
    image:
      '/assets/aistudio/temp_image_B27FF6DC-883F-4046-91C4-5668A129647B_060e6d45.jpeg',
    priceType: 'starting',
    startingPriceKey: 'manden',
    note: 'Met persoonlijke boodschap op lint',
    budgetOptions: ['€75 – €100', '€100 – €140', '€140 – €180', '€180+'],
  },
  {
    id: 'moederdag-pastel-boeket',
    category: 'moederdag',
    title: 'Moederdag Pastel Boeket',
    subtitle: 'Moederdag · Zachte voorjaarstinten',
    description: '',
    image: '/assets/aistudio/IMG_1042_8f962426.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Afhalen op afspraak in Lisserbroek',
    budgetOptions: ['€55 – €80', '€80 – €120', '€120 – €160', '€160+'],
  },

  // Valentijnsdag
  {
    id: 'valentijn-rode-rozen',
    category: 'valentijnsdag',
    title: 'Valentijnsdag Rode Rozen',
    subtitle: 'Valentijnsdag · Romantische editie',
    description: '',
    image: '/assets/aistudio/IMG_1076_cfcbf239.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Ook met sluier of liefdeslint',
    budgetOptions: ['€65 – €120', '€120 – €175', '€175 – €245', '€245+'],
  },
  {
    id: 'valentijn-parel-sluier',
    category: 'valentijnsdag',
    title: 'Valentijnsboeket met Sluier & Initialen',
    subtitle: 'Valentijnsdag · Luxe afwerking',
    description: '',
    image: '/assets/aistudio/IMG_1086_6c85d18f.jpeg',
    priceType: 'starting',
    startingPriceKey: 'mixed',
    note: 'Gepersonaliseerd naar wens',
    budgetOptions: ['€95 – €145', '€145 – €210', '€210+'],
  },
];

export type LookbookCategory =
  | 'alles'
  | 'rozenboeketten'
  | 'trosrozen'
  | 'mixed'
  | 'extras'
  | 'bruiloften'
  | OccasionId;

export interface LookbookPhoto {
  id: string;
  src: string;
  title: string;
  category: Exclude<LookbookCategory, 'alles'>;
  categoryLabel: string;
  detail: string;
}

export const LOOKBOOK_PHOTOS: LookbookPhoto[] = [
  {
    id: 'lb-1',
    src: '/assets/aistudio/IMG_1076_cfcbf239.jpeg',
    title: 'XL Rode Rozen · Satijnen Lint',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Rode rozen in strak wit papier met persoonlijk lint "Fouad & Bahija"',
  },
  {
    id: 'lb-2',
    src: '/assets/aistudio/IMG_1075_94ec4dc6.jpeg',
    title: 'Witte Rozen · Klassiek Wit',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Vol rond boeket witte rozen met wit satijnen lint',
  },
  {
    id: 'lb-3',
    src: '/assets/aistudio/IMG_1093_3c97a22f.jpeg',
    title: 'Blush Rozen · Gipskruid Naam',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Zachtroze rozen met handgevormde naam "Layan" en parel-sluier',
  },
  {
    id: 'lb-4',
    src: '/assets/aistudio/IMG_1059_c9569ea9.jpeg',
    title: 'Lichtblauwe & Witte Rozen',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Bijzondere kleur op aanvraag met gipskruid naam "Suleyman"',
  },
  {
    id: 'lb-5',
    src: '/assets/aistudio/IMG_1090_f4425cee.jpeg',
    title: 'XL Witte Rozen · Opdrachtlint',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Groot boeket witte rozen met uitgebreid tekstlint',
  },
  {
    id: 'lb-6',
    src: '/assets/aistudio/IMG_1087_ed453463.jpeg',
    title: 'Roze Rozen · Gipskruid "Sara"',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Roze rozen met handgemaakte naam in gipskruid',
  },
  {
    id: 'lb-7',
    src: '/assets/aistudio/IMG_1060_0770c9e2.jpeg',
    title: 'Rode Rozen · Zwart MIRA Lint',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Dieprode rozen afgewerkt met zwart MIRA Blooms lint',
  },
  {
    id: 'lb-8',
    src: '/assets/aistudio/IMG_1062_e2100846.jpeg',
    title: 'Rode Rozen · "An answered dua"',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'XL rode rozen in zwart papier met goudbedrukt zwart lint',
  },
  {
    id: 'lb-9',
    src: '/assets/aistudio/IMG_1074_20ecf423.jpeg',
    title: 'Duo Rode Rozen · Gipskruid Rand',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Rode rozen omlijst met een rand van gipskruid en zwart lint',
  },
  {
    id: 'lb-10',
    src: '/assets/aistudio/IMG_1086_6c85d18f.jpeg',
    title: 'Rode Rozen · Initialen "H & C"',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Gipskruid initialen met hartje en witte tule parel-sluier',
  },
  {
    id: 'lb-11',
    src: '/assets/aistudio/IMG_1081_057da72a.jpeg',
    title: 'Umrah Mubarak · Gipskruid Tekst',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Volledige tekst gevormd uit gipskruid op rode rozen',
  },
  {
    id: 'lb-12',
    src: '/assets/aistudio/IMG_1043_331a8875.jpeg',
    title: 'Sluier met Persoonlijke Tekst',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Witte tule sluier met sierletters over rode rozen',
  },
  {
    id: 'lb-13',
    src: '/assets/aistudio/IMG_1041_07e85625.jpeg',
    title: 'Verjaardags-sluier over Rode Rozen',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Fijne witte sluier "Happy birthday Princess"',
  },
  {
    id: 'lb-14',
    src: '/assets/aistudio/IMG_1045_516ea8a1.jpeg',
    title: 'Gipskruid Rand & Goudlint',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Rode rozen met gipskruid rand en crèmekleurig datumlint',
  },
  {
    id: 'lb-15',
    src: '/assets/aistudio/IMG_1092_f031dcde.jpeg',
    title: 'Rode Rozen · "Dilara" & Lakzegel',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Gipskruid naam op dieprode rozen met luxe envelop',
  },
  {
    id: 'lb-16',
    src: '/assets/aistudio/IMG_1082_64424b17.jpeg',
    title: 'Rood & Roze Rozen met Parels',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Tweekleurig rozenboeket met parelaccenten en parelrand',
  },
  {
    id: 'lb-17',
    src: '/assets/aistudio/IMG_1109_41ff7930.jpeg',
    title: 'Henna & Witte Rozen',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Detailopname van een groot wit rozenboeket met lint',
  },
  {
    id: 'lb-18',
    src: '/assets/aistudio/IMG_1111_d4100895.jpeg',
    title: 'Trio Cadeauboeketten',
    category: 'rozenboeketten',
    categoryLabel: 'Rozenboeketten',
    detail: 'Witte, rode en blush boeketten afgewerkt met MIRA Blooms lint',
  },
  {
    id: 'lb-19',
    src: '/assets/aistudio/IMG_1080_2dc5b8af.jpeg',
    title: 'Blush & Lila Trosrozen',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Volle trosrozen in zachtroze en lila tinten',
  },
  {
    id: 'lb-20',
    src: '/assets/aistudio/IMG_1091_7ebff67a.jpeg',
    title: 'Crème & Blush Trosrozen',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Zachte tuin- en trosrozen met gepersonaliseerd satijnen lint',
  },
  {
    id: 'lb-21',
    src: '/assets/aistudio/IMG_1084_df8a57e0.jpeg',
    title: 'Wit, Fuchsia & Perzik Trosrozen',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Witte, koraalroze en magenta trosrozen met blauwe details',
  },
  {
    id: 'lb-22',
    src: '/assets/aistudio/IMG_1107_cb9fc042.jpeg',
    title: 'XL Trosrozen · "Zehra & Bilal"',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Groot boeket witte, roze en rode trosrozen voor verloving',
  },
  {
    id: 'lb-23',
    src: '/assets/aistudio/IMG_1078_485ecc00.jpeg',
    title: 'Trosrozen met Parel-tule',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Perzik en roze trosrozen met gouden Eid Mubarak lint en parelrand',
  },
  {
    id: 'lb-24',
    src: '/assets/aistudio/IMG_1037_7628c956.jpeg',
    title: 'Pastel Trosrozen · Umrah Mubarak',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Zachte perzik- en roze trosrozen in wit papier',
  },
  {
    id: 'lb-25',
    src: '/assets/aistudio/IMG_1055_a650c011.jpeg',
    title: 'Ivoor & Blush Trosrozen · "S & Y"',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Romantisch verlovingsboeket in taupe papier',
  },
  {
    id: 'lb-26',
    src: '/assets/aistudio/IMG_1057_b5b7dd74.jpeg',
    title: 'Crème & Roze Trosrozen',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Trosrozen met fijn gipskruid en wit satijnen lint',
  },
  {
    id: 'lb-27',
    src: '/assets/aistudio/IMG_1054_58b0e5c2.jpeg',
    title: 'Naturel Trosrozen & Tuinrozen',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Zonder lint, pure focus op de bloemen in taupe papier',
  },
  {
    id: 'lb-28',
    src: '/assets/aistudio/IMG_1106_c6393e57.jpeg',
    title: 'Blush Trosrozen · "Sofia"',
    category: 'trosrozen',
    categoryLabel: 'Trosrozen',
    detail: 'Zachtroze en crème trosrozen in roze papier met gipskruid naam',
  },
  {
    id: 'lb-29',
    src: '/assets/aistudio/IMG_1079_bfcd2533.jpeg',
    title: 'Roze Pioenrozen Boeket',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Volle lichtroze pioenrozen in wit papier',
  },
  {
    id: 'lb-30',
    src: '/assets/aistudio/IMG_1058_45dff6db.jpeg',
    title: 'Roze & Witte Pioenrozen',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Pioenrozen afgewerkt met transparant MIRA Blooms lint',
  },
  {
    id: 'lb-31',
    src: '/assets/aistudio/IMG_1061_d338ae4b.jpeg',
    title: 'Magenta & Witte Pioenrozen',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Contrasterende pioenrozen met Eid Mubarak lint',
  },
  {
    id: 'lb-32',
    src: '/assets/aistudio/IMG_1108_4e1fb177.jpeg',
    title: 'Champagne Tuinrozen & Anjers',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Zachte champagne- en oudroze tinten in wit papier',
  },
  {
    id: 'lb-33a',
    src: '/assets/aistudio/lelie_boeket_insta.jpg',
    title: 'Roze Lelies, Rozen & Gipskruid',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Rijk gemengd boeket met roze lelies, blush rozen, matthiola en gipskruid',
  },
  {
    id: 'lb-33',
    src: '/assets/aistudio/IMG_1088_354e1f3f.jpeg',
    title: 'Lelies & Rozen in Organza Papier',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Witte en roze lelies met blush rozen in gelaagd papier',
  },
  {
    id: 'lb-34',
    src: '/assets/aistudio/IMG_1089_25ae6fc8.jpeg',
    title: 'Detail Lelie & Rozen Boeket',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Close-up van openende lelies en MIRA Blooms lint',
  },
  {
    id: 'lb-35',
    src: '/assets/aistudio/IMG_1085_05c4b2f6.jpeg',
    title: 'Lelie Cadeauboeket op Maat',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Roze lelies en gipskruid gecombineerd met knuffel',
  },
  {
    id: 'lb-36',
    src: '/assets/aistudio/IMG_1103_359571b9.jpeg',
    title: 'Calla, Craspedia & Tuinrozen',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Pastel gemengd boeket in warm lichtgeel papier',
  },
  {
    id: 'lb-37',
    src: '/assets/aistudio/IMG_1104_c3f83466.jpeg',
    title: 'Detail Calla & Craspedia',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Textuurrijk gemengd boeket met roze calla lelies',
  },
  {
    id: 'lb-38',
    src: '/assets/aistudio/IMG_1105_86f6afe2.jpeg',
    title: 'Afstudeerboeket · Mondhygiënist',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Gemengd boeket met persoonlijk afstudeerlint',
  },
  {
    id: 'lb-39',
    src: '/assets/aistudio/IMG_1036_cb5bce2a.jpeg',
    title: 'Roze Calla & Astilbe in Zwart',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Stijlvol donker boeket met fuchsia trosrozen en calla',
  },
  {
    id: 'lb-40',
    src: '/assets/aistudio/IMG_1035_d6e707c3.jpeg',
    title: 'Paarse Chrysanten & Blush Rozen',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Rijke paarse en pastelroze combinatie in oudroze papier',
  },
  {
    id: 'lb-41',
    src: '/assets/aistudio/IMG_1042_8f962426.jpeg',
    title: 'Witte Hortensia & Roze Trosrozen',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Vol wolkerig boeket met witte hortensia en roze trosrozen',
  },
  {
    id: 'lb-42',
    src: '/assets/aistudio/IMG_1097_7034ec4e.jpeg',
    title: 'Duo Bloemenmanden op Maat',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Twee luxe rieten manden met persoonlijke satijnen strik',
  },
  {
    id: 'lb-43',
    src: '/assets/aistudio/IMG_1047_d7e8ab70.jpeg',
    title: 'Kraamcadeau Bloemenmand',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Roze en witte hortensia’s met rode anthurium',
  },
  {
    id: 'lb-44',
    src: '/assets/aistudio/IMG_1048_7982ea86.jpeg',
    title: 'Roze Hortensia Bloemenmand',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Volle roze hortensiamand met satijnen felicitatielint',
  },
  {
    id: 'lb-45',
    src: '/assets/aistudio/IMG_1050_abb6be99.jpeg',
    title: 'Witte Hortensia & Groene Anthurium',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Bloemenmand met paarse allium en tekst "With hardship comes ease"',
  },
  {
    id: 'lb-46',
    src: '/assets/aistudio/temp_image_B27FF6DC-883F-4046-91C4-5668A129647B_060e6d45.jpeg',
    title: 'Moederdag / Familie Bloemenmand',
    category: 'mixed',
    categoryLabel: 'Mixed Bouquets',
    detail: 'Witte hortensia’s, anthurium en roze trosrozen in mand',
  },
  {
    id: 'lb-46b',
    src: '/assets/aistudio/IMG_1051_89c309ab.jpeg',
    title: 'Detail Groene Anthurium & Allium',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Close-up van handgedrukt satijnen lint op bloemenmand',
  },
  {
    id: 'lb-46c',
    src: '/assets/aistudio/IMG_1053_5ac8d7ce.jpeg',
    title: 'Detail Rode Anthurium & Lint',
    category: 'extras',
    categoryLabel: 'Losse Extra’s',
    detail: 'Satijnen kraamlint "Welcome to the world babygirl"',
  },
  {
    id: 'lb-47',
    src: '/assets/aistudio/IMG_1094_7d156930.jpeg',
    title: 'Bruidsboeket · Witte Calla & Veronica',
    category: 'bruiloften',
    categoryLabel: 'Bruiloften',
    detail: 'Modern handgebonden bruidsboeket met witte calla lelies en rozen',
  },
  {
    id: 'lb-48',
    src: '/assets/aistudio/IMG_1095_efed392d.jpeg',
    title: 'Bruidsboeket in Avondlicht',
    category: 'bruiloften',
    categoryLabel: 'Bruiloften',
    detail: 'Witte calla lelies, avalanche rozen en veronica',
  },
  {
    id: 'lb-49',
    src: '/assets/aistudio/IMG_1113_85774ef8.jpeg',
    title: 'Bruidsboeket · Roze Calla & Anjers',
    category: 'bruiloften',
    categoryLabel: 'Bruiloften',
    detail: 'Zachtroze calla lelies en perzik anjers bij kanten bruidsjurk',
  },
  {
    id: 'lb-50',
    src: '/assets/aistudio/IMG_1046_8de95aff.jpeg',
    title: 'Detailopname Bruidsboeket',
    category: 'bruiloften',
    categoryLabel: 'Bruiloften',
    detail: 'Witte lisianthus, roze calla en satijnen handvat',
  },
  {
    id: 'lb-51',
    src: '/assets/aistudio/IMG_1096_19191d71.jpeg',
    title: 'Trouwauto Motorkap Bloemstuk',
    category: 'bruiloften',
    categoryLabel: 'Bruiloften',
    detail: 'Hortensia, rozen en eucalyptus op de motorkap van de trouwauto',
  },
  {
    id: 'lb-52',
    src: '/assets/aistudio/IMG_1039_59779a99.jpeg',
    title: 'Trouwauto Portier Corsage',
    category: 'bruiloften',
    categoryLabel: 'Bruiloften',
    detail: 'Fijne portierdecoratie met oudroze rozen, gipskruid en wit lint',
  },
  {
    id: 'lb-53',
    src: '/assets/aistudio/IMG_1097_7034ec4e.jpeg',
    title: 'Duo Bloemenmanden',
    category: 'bloembasket',
    categoryLabel: 'Bloembasket',
    detail: 'Rieten bloemenmanden met satijnen strik op maat',
  },
  {
    id: 'lb-54',
    src: '/assets/aistudio/IMG_1047_d7e8ab70.jpeg',
    title: 'Kraamcadeau Bloemenmand',
    category: 'bloembasket',
    categoryLabel: 'Bloembasket',
    detail: 'Hortensia’s en anthuriums in luxe rieten mand',
  },
  {
    id: 'lb-55',
    src: '/assets/aistudio/IMG_1078_485ecc00.jpeg',
    title: 'Feestelijk Eid Boeket',
    category: 'eidbloemen',
    categoryLabel: 'Eid Bloemen',
    detail: 'Pastelbloemen met feestelijk lint en parel-afwerking',
  },
  {
    id: 'lb-56',
    src: '/assets/aistudio/temp_image_B27FF6DC-883F-4046-91C4-5668A129647B_060e6d45.jpeg',
    title: 'Moederdag Bloemenmand',
    category: 'moederdag',
    categoryLabel: 'Moederdag Bloemen',
    detail: 'Witte hortensia’s, roze rozen en persoonlijk lint voor mama',
  },
  {
    id: 'lb-57',
    src: '/assets/aistudio/IMG_1076_cfcbf239.jpeg',
    title: 'Valentijnsdag XL Rode Rozen',
    category: 'valentijnsdag',
    categoryLabel: 'Valentijnsdagbloemen',
    detail: 'Dieprode rozen met satijnen lint en romantische boodschap',
  },
  {
    id: 'lb-58',
    src: '/assets/aistudio/IMG_1048_7982ea86.jpeg',
    title: 'Roze Hortensia Bloemenmand',
    category: 'bloembasket',
    categoryLabel: 'Bloembasket',
    detail: 'Volle roze hortensiamand met satijnen felicitatielint',
  },
  {
    id: 'lb-59',
    src: '/assets/aistudio/IMG_1050_abb6be99.jpeg',
    title: 'Witte Hortensia & Groene Anthurium',
    category: 'bloembasket',
    categoryLabel: 'Bloembasket',
    detail: 'Bloemenmand met paarse allium en persoonlijke boodschap',
  },
  {
    id: 'lb-60',
    src: '/assets/aistudio/IMG_1050_abb6be99.jpeg',
    title: 'Eid Bloemenmand Wit & Groen',
    category: 'eidbloemen',
    categoryLabel: 'Eid Bloemen',
    detail: 'Luxe bloemenmand afgewerkt met persoonlijk Eid-lint',
  },
  {
    id: 'lb-61',
    src: '/assets/aistudio/IMG_1042_8f962426.jpeg',
    title: 'Moederdag Boeket Hortensia & Rozen',
    category: 'moederdag',
    categoryLabel: 'Moederdag Bloemen',
    detail: 'Witte hortensia’s en zachtroze trosrozen met lint',
  },
  {
    id: 'lb-62',
    src: '/assets/aistudio/IMG_1086_6c85d18f.jpeg',
    title: 'Valentijnsboeket met Sluier & Initialen',
    category: 'valentijnsdag',
    categoryLabel: 'Valentijnsdagbloemen',
    detail: 'Rode rozen met gipskruid initialen en witte parel-sluier',
  },
];

export const WEDDING_GALLERY: WeddingGalleryItem[] = [
  {
    src: '/assets/aistudio/IMG_1094_7d156930.jpeg',
    title: 'Bruidsboeket Witte Calla & Rozen',
  },
  {
    src: '/assets/aistudio/IMG_1113_85774ef8.jpeg',
    title: 'Bruidsboeket Roze Calla & Anjers',
  },
  {
    src: '/assets/aistudio/IMG_1096_19191d71.jpeg',
    title: 'Trouwauto Motorkap Decoratie',
  },
  {
    src: '/assets/aistudio/IMG_1039_59779a99.jpeg',
    title: 'Trouwauto Portier Corsage',
  },
  {
    src: '/assets/aistudio/IMG_1046_8de95aff.jpeg',
    title: 'Detail Handgebonden Bruidsboeket',
  },
];

export const DEFAULT_OCCASIONS: SpecialOccasionItem[] = [
  {
    id: 'bloembasket',
    title: 'Bloembasket',
    subtitle: 'Rijk gevulde bloemenmand · Op maat',
    description:
      'Luxe rieten mand gevuld met verse seizoensbloemen zoals hortensia’s, anthuriums en rozen, afgewerkt met een breed satijnen lint.',
    startingPrice: 75,
    imageSrc: '/assets/aistudio/IMG_1097_7034ec4e.jpeg',
    visible: true,
    budgetOptions: ['€75 – €100', '€100 – €140', '€140 – €180', '€180+'],
  },
  {
    id: 'eidbloemen',
    title: 'Eid Bloemen',
    subtitle: 'Feestelijk cadeau · Inclusief Eid Mubarak lint',
    description:
      'Speciale Eid-boeketten en bloemenmanden in zachte of feestelijke tinten, persoonlijk afgewerkt met een Eid Mubarak lint.',
    startingPrice: 55,
    imageSrc: '/assets/aistudio/IMG_1078_485ecc00.jpeg',
    visible: false,
    budgetOptions: ['€55 – €80', '€80 – €120', '€120 – €160', '€160+'],
  },
  {
    id: 'moederdag',
    title: 'Moederdag Bloemen',
    subtitle: 'Liefdevol gebaar · Boeketten & manden',
    description:
      'Zachte voorjaarstinten en rijke bloemenmanden om moeders in het zonnetje te zetten, met een persoonlijke boodschap op het lint.',
    startingPrice: 55,
    imageSrc:
      '/assets/aistudio/temp_image_B27FF6DC-883F-4046-91C4-5668A129647B_060e6d45.jpeg',
    visible: false,
    budgetOptions: ['€55 – €80', '€80 – €120', '€120 – €160', '€160+'],
  },
  {
    id: 'valentijnsdag',
    title: 'Valentijnsdagbloemen',
    subtitle: 'Romantische editie · Rode & blush rozen',
    description:
      'Dieprode en zachtroze rozenboeketten, eventueel met een luxe tule sluier, gipskruid naam of persoonlijk liefdeslint.',
    startingPrice: 65,
    imageSrc: '/assets/aistudio/IMG_1076_cfcbf239.jpeg',
    visible: false,
    budgetOptions: ['€65 – €120', '€120 – €175', '€175 – €245', '€245+'],
  },
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Sarah',
    occasion: '100 Rode Rozen met lint',
    text: 'Prachtig boeket en zo mooi verpakt! Het lint met eigen tekst maakte het cadeau helemaal compleet.',
  },
  {
    id: 'rev-2',
    author: 'Amina & Bilal',
    occasion: 'Verlovingsboeket',
    text: 'De kleuren en details waren precies zoals we hoopten. Je merkt dat elk boeket met zoveel aandacht wordt gemaakt.',
  },
  {
    id: 'rev-3',
    author: 'Nadia',
    occasion: 'Bloemenmand cadeau',
    text: 'Een schitterende bloemenmand als kraamcadeau besteld. De bloemen bleven ontzettend lang mooi vers.',
  },
  {
    id: 'rev-4',
    author: 'Yasmin',
    occasion: 'Bruidsboeket & trouwauto',
    text: 'Mijn bruidsboeket en de bloemen voor de auto waren adembenemend. Fijn en snel contact vooraf.',
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroSubtitle: 'Where every bloom tells a story',
  heroCtaLabel: 'STEL BOEKET SAMEN',
  orderChannel: 'whatsapp',
  whatsappNumber: '0615115200',
  logoSrc: LOGO_PATH,
  aboutPhotoSrc: '/assets/aistudio/IMG_1058_45dff6db.jpeg',
  availability: {
    trosrozenAvailable: false,
    trosrozenNote: 'Momenteel niet beschikbaar',
    pioenenAvailable: false,
    pioenenNote:
      'Seizoensgebonden · Voorjaar / Zomer (momenteel niet beschikbaar)',
    mandenAvailable: true,
    mandenNote: 'Momenteel niet op voorraad',
    blockedDates: [],
  },
  occasions: DEFAULT_OCCASIONS,
  reviews: DEFAULT_REVIEWS,
  homepageCards: [
    {
      id: 'card-rozen',
      targetPage: 'rozenboeketten',
      label: 'Rozenboeketten',
      sublabel: 'Rood, wit, roze & op aanvraag',
      imageSrc: '/assets/aistudio/IMG_1076_cfcbf239.jpeg',
    },
    {
      id: 'card-mixed',
      targetPage: 'mixed',
      label: 'Mixed Bouquets',
      sublabel: 'Pioenen, lelies, calla & manden',
      imageSrc: '/assets/aistudio/IMG_1079_bfcd2533.jpeg',
    },
    {
      id: 'card-bruiloften',
      targetPage: 'bruiloften',
      label: 'Bruiloften',
      sublabel: 'Bruidsboeket & trouwauto',
      imageSrc: '/assets/aistudio/IMG_1094_7d156930.jpeg',
    },
    {
      id: 'card-trosrozen',
      targetPage: 'trosrozen',
      label: 'Trosrozen',
      sublabel: 'Volle knoppen & zachte tinten',
      imageSrc: '/assets/aistudio/IMG_1091_7ebff67a.jpeg',
    },
    {
      id: 'card-extras',
      targetPage: 'extras',
      label: 'Losse Extra’s',
      sublabel: 'Sluier €25 & lint €15',
      imageSrc: '/assets/aistudio/IMG_1093_3c97a22f.jpeg',
    },
  ],
  roseColors: ROSE_COLORS,
  catalogItems: CATALOG_ITEMS,
  weddingGallery: WEDDING_GALLERY,
  lookbookPhotos: LOOKBOOK_PHOTOS,
  prices: DEFAULT_PRICE_CONFIG,
  texts: {
    brandTitle: 'MIRA',
    brandTitleItalic: 'Blooms',
    navCtaLabel: 'Stel een vraag',
    reviewsHeading: 'Kind words from you',
    reviewsSubheading: 'Ervaringen van klanten die een boeket of bloemenmand lieten samenstellen',
    occasionsHeading: 'Seizoen & Gelegenheden',
    occasionsSubheading: 'Speciale collecties en bloemenmanden voor bijzondere momenten',
    about: {
      eyebrow: 'Het verhaal achter MIRA Blooms',
      heading: 'Passie voor bloemen, aandacht voor elk detail',
      paragraph1:
        'Al ruim drie jaar werk ik met veel liefde in de bloemenwereld. Die passie voor bloemen combineer ik met mijn studie Bedrijfskunde aan de Vrije Universiteit en mijn plezier in ondernemen.',
      paragraph2:
        'De naam MIRA Blooms heeft voor mij een mooie betekenis. Blooms staat voor opbloeien, omdat ik geloof dat je na elke beproeving weer tot bloei kunt komen. Met elk boeket wil ik dat gevoel van aandacht en elegantie meegeven.',
      pickupLabel: 'Afhaallocatie',
      pickupValue: 'Lisserbroek',
      pickupNote: 'Uitsluitend afhalen op afspraak',
      orderLabel: 'Bestellen',
      orderNote: 'WhatsApp · Direct persoonlijk contact',
      qualityLabel: 'Kwaliteit',
      qualityValue: 'Dagvers ingekocht',
      qualityNote: 'Elk boeket wordt vers op bestelling gemaakt',
      portfolioLinkLabel: 'Bekijk alle eerdere creaties in het portfolio',
    },
    pages: {
      rozenTitle: 'Rozenboeketten',
      rozenDescription:
        'Kies jouw rozenkleur, het gewenste aantal en eventuele persoonlijke extra’s.',
      rozenPackagingNote:
        'Prijzen zijn inclusief luxe papierverpakking · Afhalen in Lisserbroek',
      trosrozenTitle: 'Trosrozen',
      trosrozenDescription:
        'Meerdere volle bloemknoppen op één steel in zachte pastel- of feestelijke tinten. Omdat soorten en beschikbaarheid per veilingdag verschillen, kies je eenvoudig een stijl en jouw gewenste budget.',
      mixedTitle: 'Mixed Bouquets & Bloemenmanden',
      mixedDescription:
        'Stel hieronder zelf jouw Mixed Bouquet samen op basis van kleurenpalet, budget en extra’s, of laat je inspireren door een van de voorbeelden.',
      extrasTitle: 'Losse Sluier & Gepersonaliseerd Lint',
      extrasDescription:
        'Wil je een eigen boeket of cadeau persoonlijk afmaken? Onze tule sluiers en bedrukte satijnen linten zijn zowel los als direct bij een boeket te bestellen.',
      bruiloftenTitle: 'Bruiloften & Special Occasions',
      bruiloftenDescription:
        'Handgebonden bruidsboeketten, corsages, bloemstukken voor op de trouwauto en stijlvolle tafeldecoraties. Alles wordt op aanvraag afgestemd op jullie dag en inspiratiefoto’s.',
      bruiloftenFormTitle: 'Aanvraagformulier bruidswerk & events',
      bruiloftenFormDescription:
        'Vul je gegevens en wensen in. Je aanvraag wordt overzichtelijk klaargezet voor de chat, waar je ook direct inspiratiefoto’s kunt meesturen.',
      portfolioTitle: 'Alle Creaties',
      portfolioDescription:
        'Klik op een foto om het boeket van dichtbij te bekijken of direct een vergelijkbare stijl aan te vragen.',
    },
    termsAndCare: {
      pageTitle: 'Algemene Voorwaarden & Bloemverzorging',
      pageSubtitle:
        'Alles over de verzorging van jouw verse bloemen en onze werkwijze bij MIRA Blooms in Lisserbroek.',
      careTitle: 'Tips voor bloemverzorging',
      careTips: [
        'Snijd de stelen bij thuiskomst ongeveer 1 tot 2 cm schuin af met een schoon, scherp mesje (liever geen schaar).',
        'Gebruik een schone vaas met vers, koel kraanwater en verwijder eventuele bladeren die onder de waterlijn komen.',
        'Ververs het water om de 2 tot 3 dagen en snijd de stelen opnieuw een klein stukje schuin aan voor een langere bloeitijd.',
        'Zet het boeket niet op de tocht, in de felle zon, naast een verwarming of direct naast een fruitschaal (rijpend fruit versnelt het verwelken).',
        'Bij bloemenmanden zit het steekschuim in water: geef om de dag voorzichtig een klein scheutje water in het midden van de mand.',
      ],
      termsTitle: 'Algemene voorwaarden',
      termsItems: [
        'Alle boeketten en bloemstukken worden dagvers en speciaal op bestelling gemaakt. Uitsluitend afhalen op afspraak in Lisserbroek.',
        'Bloemen zijn een natuurproduct: kleuren, vormen en beschikbaarheid kunnen per veilingdag en seizoen licht variëren (zoals pioenrozen in het voorjaar/zomer).',
        'Bijzondere kleuren en gepersonaliseerde linten, sluiers of gipskruid-namen worden in overleg vooraf vastgelegd. Na akkoord op maatwerk is kosteloos annuleren kort voor de afhaaldatum niet mogelijk in verband met verse inkoop.',
        'Seizoenspieken zoals Valentijnsdag en Moederdag kennen aangepaste inkoop- en verkoopprijzen.',
        'Toch niet helemaal tevreden over de versheid bij ontvangst? Laat het ons binnen 24 uur na afhalen weten met een duidelijke foto, dan kijken we direct met je mee naar een passende oplossing.',
      ],
    },
    footer: {
      description:
        'Handgemaakte rozenboeketten, trosrozen, gemengde boeketten en bruidswerk. Uitsluitend afhalen op afspraak in Lisserbroek.',
      pickupLine: 'Afhaallocatie: Lisserbroek (op afspraak)',
      bottomNote: 'Bestellen via chat · Vers op bestelling gemaakt',
    },
  },
};

export function compressImageFile(
  file: File,
  maxDim = 1400,
  quality = 0.9
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Kon afbeelding niet lezen'));
    reader.onload = () => {
      const originalDataUrl = String(reader.result ?? '');
      const isSupportedOriginal =
        /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(originalDataUrl);

      // Keep exact original file bytes with zero quality loss if already within Firestore limit
      if (isSupportedOriginal && originalDataUrl.length <= 450000) {
        resolve(originalDataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Ongeldige afbeelding'));
      img.onload = () => {
        const isPngOrTransparent =
          file.type === 'image/png' ||
          originalDataUrl.startsWith('data:image/png');

        const renderAt = (dim: number, q: number): string => {
          let { width, height } = img;
          if (width > dim || height > dim) {
            if (width >= height) {
              height = Math.round((height * dim) / width);
              width = dim;
            } else {
              width = Math.round((width * dim) / height);
              height = dim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return originalDataUrl;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          // WebP supports transparency and provides superior sharpness per byte
          const webpUrl = canvas.toDataURL('image/webp', q);
          if (webpUrl.startsWith('data:image/webp')) {
            return webpUrl;
          }
          if (isPngOrTransparent) {
            const pngUrl = canvas.toDataURL('image/png');
            if (pngUrl.length <= 450000) {
              return pngUrl;
            }
          }
          return canvas.toDataURL('image/jpeg', q);
        };

        const steps: [number, number][] = [
          [maxDim, quality],
          [1200, 0.85],
          [980, 0.8],
          [780, 0.72],
          [600, 0.62],
        ];

        let result = renderAt(steps[0][0], steps[0][1]);
        for (let i = 1; i < steps.length && result.length > 450000; i++) {
          result = renderAt(steps[i][0], steps[i][1]);
        }

        if (result.length > 480000) {
          reject(new Error('Afbeelding is zelfs na verkleinen nog te groot.'));
          return;
        }
        resolve(result);
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function formatEuro(amount: number): string {
  return `€${amount.toFixed(0)}`;
}

export function normalizeWhatsAppNumber(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('310') && digits.length >= 11) {
    digits = `31${digits.slice(3)}`;
  } else if (digits.startsWith('0') && digits.length === 10) {
    digits = `31${digits.slice(1)}`;
  } else if (digits.startsWith('6') && digits.length === 9) {
    digits = `31${digits}`;
  }
  return digits;
}

export function isWhatsAppConfigured(siteConfig: SiteConfig): boolean {
  return (
    siteConfig.orderChannel === 'whatsapp' &&
    normalizeWhatsAppNumber(siteConfig.whatsappNumber).length >= 9
  );
}

export function buildOrderChatUrl(siteConfig: SiteConfig, message: string): string {
  if (siteConfig.orderChannel === 'instagram') {
    return INSTAGRAM_DM_URL;
  }
  const waDigits = normalizeWhatsAppNumber(siteConfig.whatsappNumber);
  const encodedText = encodeURIComponent(message);

  if (waDigits.length >= 9) {
    return `https://wa.me/${waDigits}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function copyOrderText(text: string): void {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    document.execCommand('copy');
    document.body.removeChild(textarea);
  } catch {
    // Fallback below
  }

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      void navigator.clipboard.writeText(text);
    }
  } catch {
    // Ignore clipboard API restrictions
  }
}

export interface DisplayCategoryCard {
  id: string;
  targetPage: PageId;
  label: string;
  sublabel: string;
  imageSrc: string;
}

export function getOrderedCategoryCards(
  siteConfig: SiteConfig
): DisplayCategoryCard[] {
  const mainCards: DisplayCategoryCard[] = siteConfig.homepageCards.map(
    (card) => ({
      id: card.id,
      targetPage: card.targetPage as PageId,
      label: card.label,
      sublabel: card.sublabel,
      imageSrc: card.imageSrc,
    })
  );

  const activeOccasionCards: DisplayCategoryCard[] = siteConfig.occasions
    .filter((occ) => occ.visible)
    .map((occ) => ({
      id: `home-occ-${occ.id}`,
      targetPage: occ.id as PageId,
      label: occ.title,
      sublabel: occ.subtitle,
      imageSrc: occ.imageSrc,
    }));

  const isTrosrozen = (c: DisplayCategoryCard) => c.targetPage === 'trosrozen';
  const isExtras = (c: DisplayCategoryCard) => c.targetPage === 'extras';

  const trosrozenCard = mainCards.find(isTrosrozen);
  const extrasCard = mainCards.find(isExtras);
  const middleMainCards = mainCards.filter(
    (c) => !isTrosrozen(c) && !isExtras(c)
  );
  const firstCard = middleMainCards[0];
  const restMainCards = middleMainCards.slice(1);

  const ordered: DisplayCategoryCard[] = [];
  if (firstCard) ordered.push(firstCard);

  if (siteConfig.availability.trosrozenAvailable && trosrozenCard) {
    ordered.push(trosrozenCard);
  }

  ordered.push(...restMainCards, ...activeOccasionCards);

  if (!siteConfig.availability.trosrozenAvailable && trosrozenCard) {
    ordered.push(trosrozenCard);
  }

  if (extrasCard) {
    ordered.push(extrasCard);
  }

  return ordered;
}

export function isIsoDateBlocked(
  isoDate: string,
  blockedDates: BlockedDateRange[] = []
): BlockedDateRange | undefined {
  if (!isoDate) return undefined;
  return blockedDates.find((range) => {
    const start = range.startDate;
    const end = range.endDate || range.startDate;
    if (!start) return false;
    return isoDate >= start && isoDate <= end;
  });
}

const DUTCH_MONTHS = [
  'januari',
  'februari',
  'maart',
  'april',
  'mei',
  'juni',
  'juli',
  'augustus',
  'september',
  'oktober',
  'november',
  'december',
];

const DUTCH_WEEKDAYS_SHORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

export function formatDutchDateLabel(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return isoDate;
  }
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  const weekday = DUTCH_WEEKDAYS_SHORT[dt.getDay()] ?? '';
  const monthName = DUTCH_MONTHS[m - 1] ?? '';
  return `${weekday} ${d} ${monthName} ${y}`.trim();
}

function stripNegatedAndComparisonPhrases(
  text: string,
  flowerPattern: string
): string {
  return text
    .toLowerCase()
    .replace(
      new RegExp(
        `(?:doet|doen)\\s+denken\\s+aan\\s+(?:de\\s+|een\\s+|echte\\s+)?${flowerPattern}[a-z-]*`,
        'g'
      ),
      ' '
    )
    .replace(
      new RegExp(
        `(?:lijkt|lijken|lijkend|lijken\\s+wat)\\s+op\\s+(?:de\\s+|een\\s+|echte\\s+)?${flowerPattern}[a-z-]*`,
        'g'
      ),
      ' '
    )
    .replace(
      new RegExp(
        `(?:vergelijkbaar|in\\s+de\\s+stijl|alternatief)\\s+(?:met|van|voor)\\s+(?:de\\s+|een\\s+|echte\\s+)?${flowerPattern}[a-z-]*`,
        'g'
      ),
      ' '
    )
    .replace(
      new RegExp(
        `(?:geen|zonder|niet\\s+met|niet\\s+in)\\s+(?:een\\s+|de\\s+|echte\\s+)?${flowerPattern}[a-z-]*`,
        'g'
      ),
      ' '
    )
    .replace(
      new RegExp(
        `${flowerPattern}(?:roos|rozen|os|zen)?[\\s-]*(?:achtig[a-z]*|look|stijl|uitstraling|effect|geïnspireerd|geinspireerd)`,
        'g'
      ),
      ' '
    )
    .replace(
      new RegExp(
        `(?:doet|doen)\\s+(?:\\w+\\s+)?denken\\s+aan\\s+(?:de\\s+|een\\s+|echte\\s+)?${flowerPattern}[a-z-]*`,
        'g'
      ),
      ' '
    )
    .replace(
      new RegExp(
        `(?:lijkt|lijken|lijkend)\\s+(?:\\w+\\s+)?op\\s+(?:de\\s+|een\\s+|echte\\s+)?${flowerPattern}[a-z-]*`,
        'g'
      ),
      ' '
    );
}

function mentionsRealPeonies(text: string): boolean {
  const cleaned = stripNegatedAndComparisonPhrases(text, 'pioen');
  return /\bpioen(?:roos|rozen|en)?\b/.test(cleaned);
}

function mentionsRealSprayRoses(text: string): boolean {
  const cleaned = stripNegatedAndComparisonPhrases(text, 'trosro');
  return /\btrosro(?:os|zen)\b/.test(cleaned);
}

function mentionsRealBaskets(text: string): boolean {
  const cleaned = stripNegatedAndComparisonPhrases(
    text,
    '(?:bloemen|bloem|hortensia|cadeau|roos|rozen|kraam|eid|moederdag)?(?:mand|basket)'
  );
  return /\b(?:bloemen|bloem|hortensia|cadeau|roos|rozen|kraam|eid|moederdag)?mand(?:je|jes|en)?\b|\b(?:bloem(?:en)?)?basket(?:s)?\b/.test(
    cleaned
  );
}

export function isLookbookPhotoUnavailable(
  photo: LookbookPhoto,
  availability: AvailabilityConfig
): { unavailable: boolean; reason?: string } {
  if (!availability.trosrozenAvailable && photo.category === 'trosrozen') {
    return {
      unavailable: true,
      reason:
        availability.trosrozenNote || 'Trosrozen zijn momenteel niet beschikbaar',
    };
  }
  if (
    !availability.mandenAvailable &&
    (photo.category === 'bloembasket' ||
      (photo.category !== 'extras' &&
        (mentionsRealBaskets(photo.title) ||
          mentionsRealBaskets(photo.detail))))
  ) {
    return {
      unavailable: true,
      reason:
        availability.mandenNote ||
        'Bloemenmanden zijn momenteel niet op voorraad',
    };
  }
  if (
    !availability.pioenenAvailable &&
    (mentionsRealPeonies(photo.title) || mentionsRealPeonies(photo.detail))
  ) {
    return {
      unavailable: true,
      reason:
        availability.pioenenNote ||
        'Pioenrozen zijn momenteel buiten het seizoen niet beschikbaar',
    };
  }
  return { unavailable: false };
}

export function containsUnavailableFlowerRequest(
  text: string,
  availability: AvailabilityConfig
): string | null {
  const clean = text.trim();
  if (!clean) return null;
  if (!availability.mandenAvailable && mentionsRealBaskets(clean)) {
    return (
      availability.mandenNote ||
      'Bloemenmanden zijn momenteel niet op voorraad. Verwijder mandjes uit je wensen om een aanvraag te sturen.'
    );
  }
  if (!availability.pioenenAvailable && mentionsRealPeonies(clean)) {
    return (
      availability.pioenenNote ||
      'Pioenrozen zijn momenteel niet beschikbaar. Verwijder pioenrozen uit je wensen om een aanvraag te sturen.'
    );
  }
  if (!availability.trosrozenAvailable && mentionsRealSprayRoses(clean)) {
    return (
      availability.trosrozenNote ||
      'Trosrozen zijn momenteel niet beschikbaar. Verwijder trosrozen uit je wensen om door te gaan.'
    );
  }
  return null;
}

export function formatRibbonStyleLabel(style: RibbonFontStyle): string {
  return style === 'sierletters' ? 'Sierletters' : 'Normaal lettertype';
}
