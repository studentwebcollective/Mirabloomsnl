import { DEFAULT_SITE_CONFIG, SiteConfig } from './catalog';

export const STORAGE_KEY = 'mirablooms_site_config_v3';
export const PREV_STORAGE_KEY = 'mirablooms_site_config_v2';

const IDB_NAME = 'mira_blooms_db';
const IDB_VERSION = 2;
const IDB_STORE = 'config';
const IDB_MEDIA_STORE = 'media';
const IDB_KEY = 'site_config_v3';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
      if (!db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
        db.createObjectStore(IDB_MEDIA_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB open failed'));
  });
}

export async function idbLoadSiteConfig(): Promise<Partial<SiteConfig> | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result;
        db.close();
        resolve(
          val && typeof val === 'object' ? (val as Partial<SiteConfig>) : null
        );
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
      tx.onabort = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function idbLoadMediaMap(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      if (!db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
        db.close();
        resolve(map);
        return;
      }
      const tx = db.transaction(IDB_MEDIA_STORE, 'readonly');
      const store = tx.objectStore(IDB_MEDIA_STORE);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
            map.set(cursor.key, cursor.value);
          }
          cursor.continue();
        } else {
          db.close();
          resolve(map);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(map);
      };
      tx.onabort = () => {
        db.close();
        resolve(map);
      };
    });
  } catch {
    return map;
  }
}

export async function idbSaveMediaEntries(
  entries: Map<string, string>
): Promise<void> {
  if (entries.size === 0) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve) => {
      if (!db.objectStoreNames.contains(IDB_MEDIA_STORE)) {
        db.close();
        resolve();
        return;
      }
      const tx = db.transaction(IDB_MEDIA_STORE, 'readwrite');
      const store = tx.objectStore(IDB_MEDIA_STORE);
      for (const [id, dataUrl] of entries.entries()) {
        store.put(dataUrl, id);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore IDB errors safely
  }
}

let pendingConfig: SiteConfig | null = null;
let idbWriteInFlight: Promise<boolean> | null = null;

async function writeOnceToIdb(config: SiteConfig): Promise<boolean> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(config, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
      tx.onabort = () => {
        db.close();
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

export async function idbSaveSiteConfig(config: SiteConfig): Promise<boolean> {
  pendingConfig = config;
  if (idbWriteInFlight) {
    return idbWriteInFlight;
  }

  idbWriteInFlight = (async () => {
    let lastResult = false;
    while (pendingConfig) {
      const nextToWrite = pendingConfig;
      pendingConfig = null;
      lastResult = await writeOnceToIdb(nextToWrite);
    }
    return lastResult;
  })();

  try {
    return await idbWriteInFlight;
  } finally {
    idbWriteInFlight = null;
  }
}

function stripLargeDataUrlsForLocalStorage(config: SiteConfig): SiteConfig {
  const safeImg = (val: string, fallback: string) =>
    val.startsWith('data:image/') ? fallback : val;

  return {
    ...config,
    logoSrc: safeImg(config.logoSrc, DEFAULT_SITE_CONFIG.logoSrc),
    aboutPhotoSrc: safeImg(
      config.aboutPhotoSrc,
      DEFAULT_SITE_CONFIG.aboutPhotoSrc
    ),
    homepageCards: config.homepageCards.map((card, i) => ({
      ...card,
      imageSrc: safeImg(
        card.imageSrc,
        DEFAULT_SITE_CONFIG.homepageCards[i]?.imageSrc ??
          DEFAULT_SITE_CONFIG.aboutPhotoSrc
      ),
    })),
    occasions: config.occasions.map((occ, i) => ({
      ...occ,
      imageSrc: safeImg(
        occ.imageSrc,
        DEFAULT_SITE_CONFIG.occasions[i]?.imageSrc ??
          DEFAULT_SITE_CONFIG.aboutPhotoSrc
      ),
    })),
    roseColors: config.roseColors.map((rc, i) => ({
      ...rc,
      images: rc.images.map((im, j) => ({
        ...im,
        src: safeImg(
          im.src,
          DEFAULT_SITE_CONFIG.roseColors[i]?.images[j]?.src ??
            DEFAULT_SITE_CONFIG.aboutPhotoSrc
        ),
      })),
    })),
    catalogItems: config.catalogItems.map((ci, i) => ({
      ...ci,
      image: safeImg(
        ci.image,
        DEFAULT_SITE_CONFIG.catalogItems[i]?.image ??
          DEFAULT_SITE_CONFIG.aboutPhotoSrc
      ),
    })),
    weddingGallery: config.weddingGallery.map((wg, i) => ({
      ...wg,
      src: safeImg(
        wg.src,
        DEFAULT_SITE_CONFIG.weddingGallery[i]?.src ??
          DEFAULT_SITE_CONFIG.aboutPhotoSrc
      ),
    })),
    lookbookPhotos: config.lookbookPhotos.map((lp, i) => ({
      ...lp,
      src: safeImg(
        lp.src,
        DEFAULT_SITE_CONFIG.lookbookPhotos[i]?.src ??
          DEFAULT_SITE_CONFIG.aboutPhotoSrc
      ),
    })),
  };
}

export async function persistSiteConfig(config: SiteConfig): Promise<boolean> {
  let localOk = false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    localOk = true;
  } catch {
    // Fallback if uploaded images exceed localStorage's 5MB cap: keep all settings & texts in localStorage while IndexedDB holds all photos
    try {
      const compact = stripLargeDataUrlsForLocalStorage(config);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      localOk = true;
    } catch {
      localOk = false;
    }
  }
  const idbOk = await idbSaveSiteConfig(config);
  return idbOk || localOk;
}
