import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ReviewItem, SiteConfig } from './catalog';
import { idbLoadMediaMap, idbSaveMediaEntries } from './storage';

export const MEDIA_PREFIX = 'fb-media://';
const WRITE_TIMEOUT_MS = 15000;

const uploadedMediaCache = new Set<string>();
const knownActiveMediaIds = new Set<string>();

function createWriteId(): string {
  return `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function computeMediaId(dataUrl: string): string {
  let hash = 2166136261;
  for (let i = 0; i < dataUrl.length; i++) {
    hash ^= dataUrl.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  return `m_${hex}_${dataUrl.length}`;
}

function clampString(val: string, maxLen: number): string {
  return val.length > maxLen ? val.slice(0, maxLen) : val;
}

function withTimeout<T>(
  promise: Promise<T>,
  ms = WRITE_TIMEOUT_MS,
  timeoutMessage = 'De verbinding duurde te lang. Controleer je internet en probeer opnieuw.'
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, ms);
    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function dehydrateSiteConfig(config: SiteConfig): {
  cloudFields: Omit<SiteConfig, 'logoSrc' | 'aboutPhotoSrc'> & {
    logoSrc: string;
    aboutPhotoSrc: string;
  };
  mediaEntries: Map<string, string>;
} {
  const mediaEntries = new Map<string, string>();

  const toMediaRef = (src: string): string => {
    if (!src.startsWith('data:image/')) {
      return clampString(src, 300);
    }
    const id = computeMediaId(src);
    mediaEntries.set(id, src);
    return `${MEDIA_PREFIX}${id}`;
  };

  const cloudFields = {
    heroSubtitle: clampString(config.heroSubtitle, 300),
    heroCtaLabel: clampString(config.heroCtaLabel || 'Bestellen', 100),
    orderChannel: config.orderChannel,
    whatsappNumber: clampString(config.whatsappNumber, 40),
    logoSrc:
      toMediaRef(config.logoSrc) || '/assets/aistudio/IMG_1077_d341da83.jpeg',
    aboutPhotoSrc:
      toMediaRef(config.aboutPhotoSrc) ||
      '/assets/aistudio/IMG_1077_d341da83.jpeg',
    availability: {
      trosrozenAvailable: Boolean(config.availability.trosrozenAvailable),
      trosrozenNote: clampString(config.availability.trosrozenNote, 400),
      pioenenAvailable: Boolean(config.availability.pioenenAvailable),
      pioenenNote: clampString(config.availability.pioenenNote, 400),
      mandenAvailable: Boolean(config.availability.mandenAvailable ?? true),
      mandenNote: clampString(
        config.availability.mandenNote ?? 'Momenteel niet op voorraad',
        400
      ),
      blockedDates: (config.availability.blockedDates ?? [])
        .slice(0, 60)
        .filter((b) => Boolean(b.startDate))
        .map((b) => ({
          id: clampString(b.id || `blk-${b.startDate}`, 60),
          startDate: clampString(b.startDate, 20),
          endDate: clampString(b.endDate || b.startDate, 20),
          reason: clampString(b.reason ?? '', 120),
        })),
    },
    occasions: config.occasions.slice(0, 10).map((occ) => ({
      ...occ,
      imageSrc: toMediaRef(occ.imageSrc),
    })),
    reviews: config.reviews.slice(0, 100),
    homepageCards: config.homepageCards.slice(0, 12).map((card) => ({
      ...card,
      imageSrc: toMediaRef(card.imageSrc),
    })),
    roseColors: config.roseColors.slice(0, 12).map((rc) => ({
      ...rc,
      images: rc.images.map((im) => ({
        ...im,
        src: toMediaRef(im.src),
      })),
    })),
    catalogItems: config.catalogItems.slice(0, 60).map((ci) => ({
      ...ci,
      image: toMediaRef(ci.image),
    })),
    weddingGallery: config.weddingGallery.slice(0, 60).map((wg) => ({
      ...wg,
      src: toMediaRef(wg.src),
    })),
    lookbookPhotos: config.lookbookPhotos.slice(0, 200).map((lp) => ({
      ...lp,
      src: toMediaRef(lp.src),
    })),
    prices: {
      activeSeason: config.prices.activeSeason,
      seasonLabel: clampString(config.prices.seasonLabel, 120),
      roses: config.prices.roses,
      extrasWithBouquet: config.prices.extrasWithBouquet,
      standaloneExtras: config.prices.standaloneExtras,
      startingPrices: config.prices.startingPrices,
    },
    texts: {
      brandTitle: config.texts.brandTitle,
      brandTitleItalic: config.texts.brandTitleItalic,
      navCtaLabel: config.texts.navCtaLabel,
      reviewsHeading: config.texts.reviewsHeading,
      reviewsSubheading: config.texts.reviewsSubheading,
      occasionsHeading: config.texts.occasionsHeading,
      occasionsSubheading: config.texts.occasionsSubheading,
      about: config.texts.about,
      pages: config.texts.pages,
      termsAndCare: config.texts.termsAndCare,
      footer: config.texts.footer,
    },
  };

  return { cloudFields, mediaEntries };
}

function collectReferencedMediaIds(raw: Partial<SiteConfig>): string[] {
  const ids = new Set<string>();
  const check = (src?: string) => {
    if (src && src.startsWith(MEDIA_PREFIX)) {
      ids.add(src.slice(MEDIA_PREFIX.length));
    }
  };
  check(raw.logoSrc);
  check(raw.aboutPhotoSrc);
  raw.occasions?.forEach((o) => check(o.imageSrc));
  raw.homepageCards?.forEach((c) => check(c.imageSrc));
  raw.roseColors?.forEach((rc) => rc.images?.forEach((im) => check(im.src)));
  raw.catalogItems?.forEach((ci) => check(ci.image));
  raw.weddingGallery?.forEach((wg) => check(wg.src));
  raw.lookbookPhotos?.forEach((lp) => check(lp.src));
  return Array.from(ids);
}

export function resolveMediaInConfig(
  raw: Partial<SiteConfig>,
  mediaMap: Map<string, string>,
  fallbackConfig: SiteConfig
): Partial<SiteConfig> {
  const resolveSrc = (src: string | undefined, fallback: string): string => {
    if (!src) return fallback;
    if (src.startsWith(MEDIA_PREFIX)) {
      const id = src.slice(MEDIA_PREFIX.length);
      return mediaMap.get(id) ?? fallback;
    }
    return src;
  };

  return {
    ...raw,
    logoSrc: resolveSrc(raw.logoSrc, fallbackConfig.logoSrc),
    aboutPhotoSrc: resolveSrc(raw.aboutPhotoSrc, fallbackConfig.aboutPhotoSrc),
    occasions: raw.occasions?.map((occ, i) => ({
      ...occ,
      imageSrc: resolveSrc(
        occ.imageSrc,
        fallbackConfig.occasions[i]?.imageSrc ?? fallbackConfig.aboutPhotoSrc
      ),
    })),
    homepageCards: raw.homepageCards?.map((card, i) => ({
      ...card,
      imageSrc: resolveSrc(
        card.imageSrc,
        fallbackConfig.homepageCards[i]?.imageSrc ?? fallbackConfig.aboutPhotoSrc
      ),
    })),
    roseColors: raw.roseColors?.map((rc, i) => ({
      ...rc,
      images: rc.images.map((im, j) => ({
        ...im,
        src: resolveSrc(
          im.src,
          fallbackConfig.roseColors[i]?.images[j]?.src ??
            fallbackConfig.aboutPhotoSrc
        ),
      })),
    })),
    catalogItems: raw.catalogItems?.map((ci, i) => ({
      ...ci,
      image: resolveSrc(
        ci.image,
        fallbackConfig.catalogItems[i]?.image ?? fallbackConfig.aboutPhotoSrc
      ),
    })),
    weddingGallery: raw.weddingGallery?.map((wg, i) => ({
      ...wg,
      src: resolveSrc(
        wg.src,
        fallbackConfig.weddingGallery[i]?.src ?? fallbackConfig.aboutPhotoSrc
      ),
    })),
    lookbookPhotos: raw.lookbookPhotos?.map((lp, i) => ({
      ...lp,
      src: resolveSrc(
        lp.src,
        fallbackConfig.lookbookPhotos[i]?.src ?? fallbackConfig.aboutPhotoSrc
      ),
    })),
  };
}

export async function saveCloudSiteConfig(
  config: SiteConfig,
  passcode: string
): Promise<void> {
  const { cloudFields, mediaEntries } = dehydrateSiteConfig(config);
  const newlyConfirmedMedia = new Map<string, string>();

  for (const [mediaId, dataUrl] of mediaEntries.entries()) {
    if (uploadedMediaCache.has(mediaId)) continue;
    const mediaPath = `siteMedia/${mediaId}`;
    const writeId = createWriteId();
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'adminWrites', writeId), {
        passcode,
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, 'siteMedia', mediaId), {
        id: mediaId,
        dataUrl,
        active: true,
        lastWriteId: writeId,
        updatedAt: serverTimestamp(),
      });
      await withTimeout(batch.commit());
      uploadedMediaCache.add(mediaId);
      knownActiveMediaIds.add(mediaId);
      newlyConfirmedMedia.set(mediaId, dataUrl);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, mediaPath);
    }
  }

  if (newlyConfirmedMedia.size > 0) {
    void idbSaveMediaEntries(newlyConfirmedMedia);
  }

  const configPath = 'siteConfig/main';
  const configWriteId = createWriteId();
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'adminWrites', configWriteId), {
      passcode,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'siteConfig', 'main'), {
      ...cloudFields,
      lastWriteId: configWriteId,
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit());
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, configPath);
  }

  const unusedIds = Array.from(knownActiveMediaIds).filter(
    (activeId) => !mediaEntries.has(activeId)
  );
  if (unusedIds.length > 0) {
    try {
      const cleanupWriteId = createWriteId();
      const cleanupBatch = writeBatch(db);
      cleanupBatch.set(doc(db, 'adminWrites', cleanupWriteId), {
        passcode,
        createdAt: serverTimestamp(),
      });
      for (const activeId of unusedIds) {
        cleanupBatch.update(doc(db, 'siteMedia', activeId), {
          active: false,
          lastWriteId: cleanupWriteId,
          updatedAt: serverTimestamp(),
        });
      }
      await withTimeout(cleanupBatch.commit());
      for (const activeId of unusedIds) {
        knownActiveMediaIds.delete(activeId);
        uploadedMediaCache.delete(activeId);
      }
    } catch {
      // Non-critical cleanup; never fail the primary save if an old media doc is already gone
    }
  }
}

export async function submitCloudReview(
  author: string,
  occasion: string,
  text: string
): Promise<ReviewItem> {
  const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const cleanAuthor = clampString(author.trim(), 80);
  const cleanOccasion = clampString(occasion.trim() || 'Boeket op maat', 80);
  const cleanText = clampString(text.trim(), 600);
  const path = `reviews/${reviewId}`;

  try {
    await withTimeout(
      setDoc(doc(db, 'reviews', reviewId), {
        id: reviewId,
        author: cleanAuthor,
        occasion: cleanOccasion,
        text: cleanText,
        visible: true,
        createdAt: serverTimestamp(),
      })
    );
    return {
      id: reviewId,
      author: cleanAuthor,
      occasion: cleanOccasion,
      text: cleanText,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function hideCloudReview(
  reviewId: string,
  passcode: string
): Promise<void> {
  const path = `reviews/${reviewId}`;
  const writeId = createWriteId();
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'adminWrites', writeId), {
      passcode,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'reviews', reviewId), {
      visible: false,
      lastWriteId: writeId,
    });
    await withTimeout(batch.commit());
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface CloudSnapshotResult {
  rawConfig: Partial<SiteConfig> | null;
  mediaMap: Map<string, string>;
  reviews: ReviewItem[];
}

export async function fetchCloudStoreSnapshot(): Promise<CloudSnapshotResult> {
  const mediaMap = await idbLoadMediaMap();

  let rawConfig: Partial<SiteConfig> | null = null;
  try {
    const configSnap = await withTimeout(getDoc(doc(db, 'siteConfig', 'main')));
    if (configSnap.exists()) {
      rawConfig = configSnap.data() as Partial<SiteConfig>;
    }
  } catch (error) {
    console.warn('Could not fetch siteConfig/main, using cached config:', error);
  }

  if (rawConfig) {
    const neededMediaIds = collectReferencedMediaIds(rawConfig);
    const missingMediaIds = neededMediaIds.filter((id) => !mediaMap.has(id));
    for (const id of neededMediaIds) {
      knownActiveMediaIds.add(id);
      if (mediaMap.has(id)) {
        uploadedMediaCache.add(id);
      }
    }

    if (missingMediaIds.length > 0) {
      const newlyFetched = new Map<string, string>();
      await Promise.all(
        missingMediaIds.map(async (id) => {
          try {
            const mediaSnap = await withTimeout(getDoc(doc(db, 'siteMedia', id)));
            if (mediaSnap.exists()) {
              const data = mediaSnap.data() as { dataUrl?: string };
              if (data.dataUrl) {
                mediaMap.set(id, data.dataUrl);
                newlyFetched.set(id, data.dataUrl);
                uploadedMediaCache.add(id);
              }
            }
          } catch {
            // Skip individual failed media reads safely; fallback image stays visible
          }
        })
      );
      if (newlyFetched.size > 0) {
        void idbSaveMediaEntries(newlyFetched);
      }
    }
  }

  const reviews: ReviewItem[] = [];
  try {
    const reviewsQuery = query(
      collection(db, 'reviews'),
      where('visible', '==', true),
      limit(50)
    );
    const revSnap = await withTimeout(getDocs(reviewsQuery));
    const list: { item: ReviewItem; ts: number }[] = [];
    revSnap.forEach((d) => {
      const data = d.data() as {
        id?: string;
        author?: string;
        occasion?: string;
        text?: string;
        createdAt?: { toMillis?: () => number };
      };
      if (data.author && data.text) {
        list.push({
          item: {
            id: data.id || d.id,
            author: data.author,
            occasion: data.occasion || 'Boeket op maat',
            text: data.text,
          },
          ts: data.createdAt?.toMillis ? data.createdAt.toMillis() : 0,
        });
      }
    });
    list.sort((a, b) => b.ts - a.ts);
    for (const entry of list) {
      reviews.push(entry.item);
    }
  } catch (error) {
    console.warn('Could not fetch cloud reviews, using cached reviews:', error);
  }

  return { rawConfig, mediaMap, reviews };
}
