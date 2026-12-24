import { Check } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminPanelModal } from './components/AdminPanelModal';
import { CollectionPage } from './components/CollectionPage';
import { ExtrasPage } from './components/ExtrasPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { RoseConfigurator } from './components/RoseConfigurator';
import { TermsCarePage } from './components/TermsCarePage';
import { WeddingSection } from './components/WeddingSection';
import {
  copyOrderText,
  DEFAULT_SITE_CONFIG,
  INSTAGRAM_HANDLE,
  isWhatsAppConfigured,
  PageId,
  ReviewItem,
  SiteConfig,
} from './data/catalog';
import {
  fetchCloudStoreSnapshot,
  hideCloudReview,
  resolveMediaInConfig,
  saveCloudSiteConfig,
  submitCloudReview,
} from './data/cloudStore';
import {
  idbLoadSiteConfig,
  persistSiteConfig,
  PREV_STORAGE_KEY,
  STORAGE_KEY,
} from './data/storage';

const VALID_PAGES: PageId[] = [
  'home',
  'rozenboeketten',
  'trosrozen',
  'mixed',
  'extras',
  'bruiloften',
  'over-mira',
  'voorwaarden',
  'bloembasket',
  'eidbloemen',
  'moederdag',
  'valentijnsdag',
];

const SEASONAL_CATEGORY_IDS = [
  'bloembasket',
  'eidbloemen',
  'moederdag',
  'valentijnsdag',
] as const;

export interface SaveConfigResult {
  ok: boolean;
  cloudSynced: boolean;
  message?: string;
}

function getInitialPage(): PageId {
  const hash = window.location.hash.replace('#', '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

const LEGACY_MIXED_DESCRIPTIONS = new Set([
  'Zachte, volle pioenrozen in blush, ivoor of diep-magenta. Beschikbaar in het pioenenseizoen, samengesteld op jouw gewenste budget.',
  'Een artistieke mix van zachtroze calla lelies, gele craspedia, anjers en crème tuinrozen. Strak gebonden in botergeel of linnen papier.',
  'Luchtige witte en roze lelies gecombineerd met tientallen zachtroze en crème rozen, matthiola en fijn gipskruid.',
  'Dieproze calla lelies, pluimastilbe en donkerrode trosrozen in contrasterend matzwart papier.',
  'Volle witte hortensia’s gecombineerd met zachtroze trosrozen en het kenmerkende MIRA Blooms lint.',
  'Rijk gevulde mand met hortensia’s, anthuriums, allium en trosrozen, afgewerkt met een lange satijnen strik met eigen tekst.',
  'Vol en romantisch boeket van fijne crèmewitte en zachtroze trosrozen, speels verpakt in mat linnen papier.',
  'Rijke variëteiten met volle rozenknoppen in poederroze en lila tinten, strak gewikkeld in crisp wit papier.',
  'Uitbundig boeket vol witte, roze en diep-fuchsia trosrozen met subtiele accenten. Ideaal voor verloving, Eid of felicitaties.',
  'Zachte perzik- en roze trosrozen afgewerkt met een met parels bezette tule rand en goudkleurig gelegenheidslint.',
  'Romantische blush en witte trosrozen in zachtroze papier met een handgevormde naam in gipskruid.',
  'Indrukwekkend XL boeket van witte, roze en rode trosrozen afgewerkt met satijnen lint en datum.',
]);

const LEGACY_MIXED_PAGE_DESC =
  'Gemengde boeketten met seizoensbloemen zoals pioenrozen, lelies, calla lelies, hortensia’s en luxe bloemenmanden. Samengesteld op basis van jouw wensen en richtbudget.';

const LEGACY_SLUIER_DESC =
  'Luxe witte tule sluier om over een boeket te draperen, naar wens afgewerkt met fijne pareltjes of jouw eigen korte tekst in sierletters.';

const LEGACY_WINTERSTOP_NOTE =
  'Momenteel niet beschikbaar (winterstop bij de kweker)';

function hydrateParsedConfig(parsed: Partial<SiteConfig>): SiteConfig {
  const baseHydratedCatalog = parsed.catalogItems?.length
    ? parsed.catalogItems
        .filter((item) => item.id !== 'mixed-bloemenmand')
        .map((item) => {
          if (item.id === 'los-sluier' && item.description === LEGACY_SLUIER_DESC) {
            const freshSluier = DEFAULT_SITE_CONFIG.catalogItems.find(
              (d) => d.id === 'los-sluier'
            );
            return {
              ...item,
              description: freshSluier?.description ?? item.description,
            };
          }
          if (
            (item.category === 'mixed' || item.category === 'trosrozen') &&
            LEGACY_MIXED_DESCRIPTIONS.has(item.description)
          ) {
            const freshMatch = DEFAULT_SITE_CONFIG.catalogItems.find(
              (d) => d.id === item.id
            );
            return {
              ...item,
              subtitle: freshMatch?.subtitle ?? item.subtitle,
              description: '',
            };
          }
          return item;
        })
    : DEFAULT_SITE_CONFIG.catalogItems;

  const missingSeasonalCatalog = SEASONAL_CATEGORY_IDS.flatMap((catId) =>
    baseHydratedCatalog.some((item) => item.category === catId)
      ? []
      : DEFAULT_SITE_CONFIG.catalogItems.filter((item) => item.category === catId)
  );

  const hydratedCatalog = [...baseHydratedCatalog, ...missingSeasonalCatalog];

  const baseLookbookPhotos = parsed.lookbookPhotos?.length
    ? parsed.lookbookPhotos
    : DEFAULT_SITE_CONFIG.lookbookPhotos;

  const missingSeasonalPhotos = SEASONAL_CATEGORY_IDS.flatMap((catId) =>
    baseLookbookPhotos.some((photo) => photo.category === catId)
      ? []
      : DEFAULT_SITE_CONFIG.lookbookPhotos.filter(
          (photo) => photo.category === catId
        )
  );

  const hydratedLookbookPhotos = [
    ...baseLookbookPhotos,
    ...missingSeasonalPhotos,
  ].map((photo) => {
    if (photo.category === 'moederdag' && photo.categoryLabel === 'Moederdag') {
      return { ...photo, categoryLabel: 'Moederdag Bloemen' };
    }
    if (
      photo.category === 'valentijnsdag' &&
      photo.categoryLabel === 'Valentijnsdag'
    ) {
      return { ...photo, categoryLabel: 'Valentijnsdagbloemen' };
    }
    return photo;
  });

  const hydratedMixedDesc =
    parsed.texts?.pages?.mixedDescription === LEGACY_MIXED_PAGE_DESC
      ? DEFAULT_SITE_CONFIG.texts.pages.mixedDescription
      : parsed.texts?.pages?.mixedDescription ??
        DEFAULT_SITE_CONFIG.texts.pages.mixedDescription;

  const hydratedTrosNote =
    parsed.availability?.trosrozenNote === LEGACY_WINTERSTOP_NOTE
      ? DEFAULT_SITE_CONFIG.availability.trosrozenNote
      : parsed.availability?.trosrozenNote ??
        DEFAULT_SITE_CONFIG.availability.trosrozenNote;

  const hydratedOrderNote =
    parsed.texts?.about?.orderNote ===
    '@mirabloomsnl · Direct persoonlijk contact'
      ? DEFAULT_SITE_CONFIG.texts.about.orderNote
      : parsed.texts?.about?.orderNote ??
        DEFAULT_SITE_CONFIG.texts.about.orderNote;

  const hydratedOccasions = (
    parsed.occasions?.length
      ? parsed.occasions
      : DEFAULT_SITE_CONFIG.occasions
  ).map((occ) => {
    if (occ.id === 'moederdag' && occ.title === 'Moederdag') {
      return { ...occ, title: 'Moederdag Bloemen' };
    }
    if (occ.id === 'valentijnsdag' && occ.title === 'Valentijnsdag') {
      return { ...occ, title: 'Valentijnsdagbloemen' };
    }
    return occ;
  });

  return {
    ...DEFAULT_SITE_CONFIG,
    ...parsed,
    orderChannel:
      parsed.orderChannel === 'instagram' && !parsed.whatsappNumber?.trim()
        ? 'whatsapp'
        : parsed.orderChannel ?? 'whatsapp',
    whatsappNumber:
      parsed.whatsappNumber && parsed.whatsappNumber.trim()
        ? parsed.whatsappNumber
        : DEFAULT_SITE_CONFIG.whatsappNumber,
    logoSrc: parsed.logoSrc || DEFAULT_SITE_CONFIG.logoSrc,
    aboutPhotoSrc: parsed.aboutPhotoSrc || DEFAULT_SITE_CONFIG.aboutPhotoSrc,
    availability: {
      ...DEFAULT_SITE_CONFIG.availability,
      ...parsed.availability,
      trosrozenNote: hydratedTrosNote,
      mandenAvailable: parsed.availability?.mandenAvailable ?? true,
      mandenNote:
        parsed.availability?.mandenNote ??
        DEFAULT_SITE_CONFIG.availability.mandenNote,
      blockedDates: Array.isArray(parsed.availability?.blockedDates)
        ? parsed.availability.blockedDates
        : DEFAULT_SITE_CONFIG.availability.blockedDates,
    },
    occasions: hydratedOccasions,
    reviews: Array.isArray(parsed.reviews)
      ? parsed.reviews
      : DEFAULT_SITE_CONFIG.reviews,
    homepageCards: parsed.homepageCards?.length
      ? DEFAULT_SITE_CONFIG.homepageCards.map(
          (defCard) =>
            parsed.homepageCards?.find(
              (c) => c.id === defCard.id || c.targetPage === defCard.targetPage
            ) ?? defCard
        )
      : DEFAULT_SITE_CONFIG.homepageCards,
    roseColors: parsed.roseColors?.length
      ? parsed.roseColors
      : DEFAULT_SITE_CONFIG.roseColors,
    catalogItems: hydratedCatalog,
    weddingGallery: parsed.weddingGallery?.length
      ? parsed.weddingGallery
      : DEFAULT_SITE_CONFIG.weddingGallery,
    lookbookPhotos: hydratedLookbookPhotos,
    prices: parsed.prices ?? DEFAULT_SITE_CONFIG.prices,
    texts: {
      ...DEFAULT_SITE_CONFIG.texts,
      ...parsed.texts,
      about: {
        ...DEFAULT_SITE_CONFIG.texts.about,
        ...parsed.texts?.about,
        orderNote: hydratedOrderNote,
      },
      pages: {
        ...DEFAULT_SITE_CONFIG.texts.pages,
        ...parsed.texts?.pages,
        mixedDescription: hydratedMixedDesc,
      },
      termsAndCare: {
        ...DEFAULT_SITE_CONFIG.texts.termsAndCare,
        ...parsed.texts?.termsAndCare,
      },
      footer: {
        ...DEFAULT_SITE_CONFIG.texts.footer,
        ...parsed.texts?.footer,
      },
    },
  };
}

function hydrateSiteConfig(): SiteConfig {
  try {
    const savedV3 = localStorage.getItem(STORAGE_KEY);
    if (savedV3) {
      const parsed = JSON.parse(savedV3) as Partial<SiteConfig>;
      return hydrateParsedConfig(parsed);
    }

    const savedV2 = localStorage.getItem(PREV_STORAGE_KEY);
    if (savedV2) {
      const parsedV2 = JSON.parse(savedV2) as Partial<SiteConfig>;
      return {
        ...DEFAULT_SITE_CONFIG,
        orderChannel: parsedV2.orderChannel ?? DEFAULT_SITE_CONFIG.orderChannel,
        whatsappNumber:
          parsedV2.whatsappNumber && parsedV2.whatsappNumber.trim()
            ? parsedV2.whatsappNumber
            : DEFAULT_SITE_CONFIG.whatsappNumber,
        prices: parsedV2.prices ?? DEFAULT_SITE_CONFIG.prices,
      };
    }
  } catch {
    // Ignore storage errors and fall back to default config
  }
  return DEFAULT_SITE_CONFIG;
}

function mergeReviews(
  cloudReviews: ReviewItem[],
  configReviews: ReviewItem[]
): ReviewItem[] {
  const seen = new Set<string>();
  const merged: ReviewItem[] = [];
  for (const r of [...cloudReviews, ...configReviews]) {
    if (!seen.has(r.id)) {
      seen.add(r.id);
      merged.push(r);
    }
  }
  return merged;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(hydrateSiteConfig);
  const [toastTitle, setToastTitle] = useState<string | null>(null);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const hasCloudConfigRef = useRef(false);
  const cloudReviewsRef = useRef<ReviewItem[]>([]);

  // Load local IndexedDB cache immediately as fallback before cloud snapshot arrives
  useEffect(() => {
    let active = true;
    void idbLoadSiteConfig().then((stored) => {
      if (!active || !stored || hasCloudConfigRef.current) return;
      setSiteConfig(hydrateParsedConfig(stored));
    });
    return () => {
      active = false;
    };
  }, []);

  // Efficient one-time cloud fetch on load with permanent IndexedDB media caching
  useEffect(() => {
    let active = true;
    void fetchCloudStoreSnapshot()
      .then(({ rawConfig, mediaMap, reviews }) => {
        if (!active) return;
        cloudReviewsRef.current = reviews;
        if (rawConfig) {
          hasCloudConfigRef.current = true;
          const resolved = resolveMediaInConfig(
            rawConfig,
            mediaMap,
            DEFAULT_SITE_CONFIG
          );
          const hydrated = hydrateParsedConfig(resolved);
          const merged: SiteConfig = {
            ...hydrated,
            reviews: mergeReviews(reviews, hydrated.reviews),
          };
          setSiteConfig(merged);
          void persistSiteConfig(merged);
        } else if (reviews.length > 0) {
          setSiteConfig((prev) => ({
            ...prev,
            reviews: mergeReviews(reviews, prev.reviews),
          }));
        }
      })
      .catch((err) => {
        console.warn('Cloud snapshot fallback active:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveConfig = useCallback(
    async (next: SiteConfig, passcode: string): Promise<SaveConfigResult> => {
      setSiteConfig(next);
      void persistSiteConfig(next);

      try {
        const nextReviewIds = new Set(next.reviews.map((r) => r.id));
        const removedCloudReviews = cloudReviewsRef.current.filter(
          (r) => !nextReviewIds.has(r.id)
        );
        for (const rev of removedCloudReviews) {
          await hideCloudReview(rev.id, passcode);
        }

        const cloudOnlyIds = new Set(cloudReviewsRef.current.map((r) => r.id));
        const configToSave: SiteConfig = {
          ...next,
          reviews: next.reviews.filter((r) => !cloudOnlyIds.has(r.id)),
        };

        await saveCloudSiteConfig(configToSave, passcode);
        hasCloudConfigRef.current = true;
        return { ok: true, cloudSynced: true };
      } catch (err) {
        return {
          ok: false,
          cloudSynced: false,
          message:
            err instanceof Error
              ? `Opslaan naar de live server is mislukt: ${err.message}`
              : 'Opslaan naar de live server is mislukt. Probeer het opnieuw.',
        };
      }
    },
    []
  );

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageId;
      if (VALID_PAGES.includes(hash)) {
        setCurrentPage(hash);
      } else {
        setCurrentPage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: PageId) => {
    setCurrentPage(page);
    const nextHash = page === 'home' ? '' : `#${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDirectOrder = useCallback(
    (title: string, message: string) => {
      copyOrderText(message);
      if (
        siteConfig.orderChannel !== 'instagram' &&
        isWhatsAppConfigured(siteConfig)
      ) {
        return;
      }
      setToastTitle(title);
      window.setTimeout(() => {
        setToastTitle((prev) => (prev === title ? null : prev));
      }, 6000);
    },
    [siteConfig]
  );

  const handleAddReview = useCallback(
    async (author: string, occasion: string, text: string): Promise<void> => {
      const created = await submitCloudReview(author, occasion, text);
      cloudReviewsRef.current = [created, ...cloudReviewsRef.current];
      setSiteConfig((prev) => {
        const next: SiteConfig = {
          ...prev,
          reviews: mergeReviews([created], prev.reviews),
        };
        void persistSiteConfig(next);
        return next;
      });
    },
    []
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1D1917]">
      <Navbar
        currentPage={currentPage}
        siteConfig={siteConfig}
        onNavigate={navigateTo}
        onOpenQuickOrder={handleDirectOrder}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            siteConfig={siteConfig}
            onNavigate={navigateTo}
            onAddReview={handleAddReview}
          />
        )}

        {currentPage === 'rozenboeketten' && (
          <RoseConfigurator
            siteConfig={siteConfig}
            onNavigate={navigateTo}
            onSubmitOrder={handleDirectOrder}
          />
        )}

        {currentPage === 'trosrozen' && (
          <CollectionPage
            mode="trosrozen"
            siteConfig={siteConfig}
            onNavigate={navigateTo}
            onSubmitOrder={handleDirectOrder}
          />
        )}

        {(currentPage === 'mixed' ||
          currentPage === 'bloembasket' ||
          currentPage === 'eidbloemen' ||
          currentPage === 'moederdag' ||
          currentPage === 'valentijnsdag') && (
          <CollectionPage
            mode={currentPage}
            siteConfig={siteConfig}
            onNavigate={navigateTo}
            onSubmitOrder={handleDirectOrder}
          />
        )}

        {currentPage === 'extras' && (
          <ExtrasPage
            siteConfig={siteConfig}
            onNavigate={navigateTo}
            onSubmitOrder={handleDirectOrder}
          />
        )}

        {currentPage === 'bruiloften' && (
          <WeddingSection
            siteConfig={siteConfig}
            onNavigate={navigateTo}
            onSubmitOrder={handleDirectOrder}
          />
        )}

        {currentPage === 'over-mira' && (
          <AboutSection
            siteConfig={siteConfig}
            onNavigate={navigateTo}
            onSubmitOrder={handleDirectOrder}
          />
        )}

        {currentPage === 'voorwaarden' && (
          <TermsCarePage siteConfig={siteConfig} onNavigate={navigateTo} />
        )}
      </main>

      <Footer
        siteConfig={siteConfig}
        onNavigate={navigateTo}
        onOpenAdminPanel={() => setAdminPanelOpen(true)}
      />

      {toastTitle && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-lg border border-[#E6E0D8] bg-[#1D1917] px-4 py-3 text-xs text-[#FAF8F5] shadow-lg"
        >
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C5E0C9]" />
          <div>
            <p className="font-medium">
              Besteltekst gekopieerd ({toastTitle})
            </p>
            <p className="mt-0.5 text-[#D8D1C7]">
              {siteConfig.orderChannel === 'instagram'
                ? `Plak de tekst in de chat met @${INSTAGRAM_HANDLE} en druk op verzenden.`
                : 'Stel in het Beheringspaneel een WhatsApp-nummer in zodat de chat meteen opent met dit nummer.'}
            </p>
          </div>
        </div>
      )}

      <AdminPanelModal
        isOpen={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        siteConfig={siteConfig}
        onSaveConfig={handleSaveConfig}
      />
    </div>
  );
}
