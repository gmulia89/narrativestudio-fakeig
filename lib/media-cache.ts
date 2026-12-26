const DB_NAME = 'narrative_studio_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media_cache';
const IDB_REF_PREFIX = 'idb://';

let dbPromise: Promise<IDBDatabase | null> | null = null;

export function isRasterDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return (
    value.startsWith('data:image/webp') ||
    value.startsWith('data:image/jpeg') ||
    value.startsWith('data:image/jpg') ||
    value.startsWith('data:image/png') ||
    value.startsWith('data:image/gif')
  );
}

export function isIdbRef(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(IDB_REF_PREFIX);
}

export function extractIdbKey(value: string): string {
  return value.slice(IDB_REF_PREFIX.length);
}

export function makeDriveMediaKey(driveFileId: string): string {
  return `drive:${driveFileId}`;
}

export function makeLocalMediaKey(slotKey: string): string {
  return `local:${slotKey}`;
}

export function toIdbRef(key: string): string {
  return `${IDB_REF_PREFIX}${key}`;
}

function getDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase | null>((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          console.warn('IndexedDB tidak dapat dibuka:', req.error);
          resolve(null);
        };
      } catch (err) {
        console.warn('IndexedDB gagal diinisialisasi:', err);
        resolve(null);
      }
    });
  }
  return dbPromise;
}

export async function idbGet(key: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        resolve(typeof req.result === 'string' ? req.result : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbPut(key: string, dataUrl: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function idbClearAll(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function idbEstimateBytes(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  return new Promise((resolve) => {
    try {
      let total = 0;
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.value === 'string') {
            total += cursor.value.length;
          }
          cursor.continue();
        } else {
          resolve(total);
        }
      };
      req.onerror = () => resolve(total);
    } catch {
      resolve(0);
    }
  });
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

async function dehydrateSingleImageField(
  obj: Record<string, unknown>,
  field: string,
  driveFileId: unknown,
  slotKey: string,
  writes: Array<Promise<void>>
) {
  const val = obj[field];
  if (!isRasterDataUrl(val)) return;
  const key =
    typeof driveFileId === 'string' && driveFileId
      ? makeDriveMediaKey(driveFileId)
      : makeLocalMediaKey(slotKey);
  writes.push(idbPut(key, val));
  obj[field] = toIdbRef(key);
}

/**
 * Replaces raster data URLs (webp/jpeg/png/gif) inside a cloned JSON snapshot
 * with lightweight `idb://...` references and stores the binary strings in IndexedDB.
 */
export async function dehydrateSnapshotToIdb<T>(snapshot: T): Promise<{
  dehydrated: T;
  idbBytes: number;
}> {
  const cloned = JSON.parse(JSON.stringify(snapshot)) as unknown;
  const writes: Array<Promise<void>> = [];

  const processProfile = (profRaw: unknown, pFallbackIdx: number) => {
    const prof = asRecord(profRaw);
    if (!prof) return;
    const profId =
      typeof prof.id === 'string' && prof.id ? prof.id : `p_${pFallbackIdx}`;

    const identity = asRecord(prof.profile);
    if (identity) {
      void dehydrateSingleImageField(
        identity,
        'avatar',
        identity.avatarDriveFileId,
        `avatar:${profId}`,
        writes
      );
      void dehydrateSingleImageField(
        identity,
        'viewerAvatar',
        identity.viewerAvatarDriveFileId,
        `viewer:${profId}`,
        writes
      );
    }

    const hlCfg = asRecord(prof.highlightsConfig);
    if (hlCfg && Array.isArray(hlCfg.items)) {
      hlCfg.items.forEach((hlRaw, hIdx) => {
        const hl = asRecord(hlRaw);
        if (!hl) return;
        const hlId =
          typeof hl.id === 'string' || typeof hl.id === 'number'
            ? String(hl.id)
            : `h_${hIdx}`;
        void dehydrateSingleImageField(
          hl,
          'img',
          hl.driveFileId,
          `hl:${profId}:${hlId}`,
          writes
        );
      });
    }

    if (Array.isArray(prof.contents)) {
      prof.contents.forEach((cRaw, cIdx) => {
        const c = asRecord(cRaw);
        if (!c) return;
        const cId = typeof c.id === 'string' && c.id ? c.id : `c_${cIdx}`;

        if (Array.isArray(c.photos)) {
          c.photos.forEach((slRaw, sIdx) => {
            const sl = asRecord(slRaw);
            if (!sl) return;
            const slId =
              typeof sl.id === 'string' && sl.id ? sl.id : `s_${sIdx}`;
            void dehydrateSingleImageField(
              sl,
              'img',
              sl.driveFileId,
              `slide:${cId}:${slId}`,
              writes
            );
          });
        }

        if (Array.isArray(c.comments)) {
          c.comments.forEach((cmRaw, cmIdx) => {
            const cm = asRecord(cmRaw);
            if (!cm) return;
            const cmId =
              typeof cm.id === 'string' && cm.id ? cm.id : `cm_${cmIdx}`;
            void dehydrateSingleImageField(
              cm,
              'avatar',
              undefined,
              `comment:${cmId}`,
              writes
            );
            if (Array.isArray(cm.replies)) {
              cm.replies.forEach((rRaw, rIdx) => {
                const r = asRecord(rRaw);
                if (!r) return;
                const rId =
                  typeof r.id === 'string' && r.id ? r.id : `r_${rIdx}`;
                void dehydrateSingleImageField(
                  r,
                  'avatar',
                  undefined,
                  `reply:${rId}`,
                  writes
                );
              });
            }
          });
        }
      });
    }

    if (Array.isArray(prof.stories)) {
      prof.stories.forEach((stRaw, stIdx) => {
        const st = asRecord(stRaw);
        if (!st) return;
        const stId = typeof st.id === 'string' && st.id ? st.id : `st_${stIdx}`;
        void dehydrateSingleImageField(
          st,
          'img',
          st.driveFileId,
          `story:${stId}`,
          writes
        );
      });
    }
  };

  const root = asRecord(cloned);
  if (root && Array.isArray(root.projects)) {
    root.projects.forEach((projRaw) => {
      const proj = asRecord(projRaw);
      if (proj && Array.isArray(proj.profiles)) {
        proj.profiles.forEach((p, idx) => processProfile(p, idx));
      }
    });
  } else if (root && Array.isArray(root.profiles)) {
    root.profiles.forEach((p, idx) => processProfile(p, idx));
  }

  await Promise.all(writes);
  const idbBytes = await idbEstimateBytes();
  return { dehydrated: cloned as T, idbBytes };
}

async function hydrateSingleImageField(
  obj: Record<string, unknown>,
  field: string,
  driveFileId: unknown,
  slotKey: string,
  driveToken?: string | null,
  fetchFromDrive?: (token: string, fileId: string) => Promise<string>
) {
  const val = obj[field];
  const hasDriveId = typeof driveFileId === 'string' && driveFileId.length > 0;

  if (isRasterDataUrl(val)) {
    // Keep IndexedDB warm with any inline raster image encountered
    const key = hasDriveId
      ? makeDriveMediaKey(driveFileId as string)
      : makeLocalMediaKey(slotKey);
    void idbPut(key, val);
    return;
  }

  if (isIdbRef(val)) {
    const key = extractIdbKey(val);
    const cached = await idbGet(key);
    if (cached) {
      obj[field] = cached;
      return;
    }
    if (hasDriveId && driveToken && fetchFromDrive) {
      try {
        const downloaded = await fetchFromDrive(driveToken, driveFileId as string);
        if (downloaded) {
          await idbPut(makeDriveMediaKey(driveFileId as string), downloaded);
          obj[field] = downloaded;
          return;
        }
      } catch {}
    }
    obj[field] = '';
    return;
  }

  // Missing raster image (e.g. lightweight Drive JSON containing driveFileId only)
  if (hasDriveId) {
    const driveKey = makeDriveMediaKey(driveFileId as string);
    const cached = await idbGet(driveKey);
    if (cached) {
      obj[field] = cached;
      return;
    }
    if (driveToken && fetchFromDrive) {
      try {
        const downloaded = await fetchFromDrive(driveToken, driveFileId as string);
        if (downloaded) {
          await idbPut(driveKey, downloaded);
          obj[field] = downloaded;
        }
      } catch {}
    }
  }
}

/**
 * Hydrates `idb://...` refs and Drive-backed images from IndexedDB (and optionally
 * Google Drive on cache miss) before normalizing into live React state.
 */
export async function hydrateRawSnapshotFromIdbAndDrive(
  rawSnapshot: unknown,
  driveToken?: string | null,
  fetchFromDrive?: (token: string, fileId: string) => Promise<string>
): Promise<unknown> {
  if (!rawSnapshot || typeof rawSnapshot !== 'object') return rawSnapshot;
  const tasks: Array<Promise<void>> = [];

  const processProfile = (profRaw: unknown, pFallbackIdx: number) => {
    const prof = asRecord(profRaw);
    if (!prof) return;
    const profId =
      typeof prof.id === 'string' && prof.id ? prof.id : `p_${pFallbackIdx}`;

    const identity = asRecord(prof.profile);
    if (identity) {
      tasks.push(
        hydrateSingleImageField(
          identity,
          'avatar',
          identity.avatarDriveFileId,
          `avatar:${profId}`,
          driveToken,
          fetchFromDrive
        )
      );
      tasks.push(
        hydrateSingleImageField(
          identity,
          'viewerAvatar',
          identity.viewerAvatarDriveFileId,
          `viewer:${profId}`,
          driveToken,
          fetchFromDrive
        )
      );
    }

    const hlCfg = asRecord(prof.highlightsConfig);
    if (hlCfg && Array.isArray(hlCfg.items)) {
      hlCfg.items.forEach((hlRaw, hIdx) => {
        const hl = asRecord(hlRaw);
        if (!hl) return;
        const hlId =
          typeof hl.id === 'string' || typeof hl.id === 'number'
            ? String(hl.id)
            : `h_${hIdx}`;
        tasks.push(
          hydrateSingleImageField(
            hl,
            'img',
            hl.driveFileId,
            `hl:${profId}:${hlId}`,
            driveToken,
            fetchFromDrive
          )
        );
      });
    }

    if (Array.isArray(prof.contents)) {
      prof.contents.forEach((cRaw, cIdx) => {
        const c = asRecord(cRaw);
        if (!c) return;
        const cId = typeof c.id === 'string' && c.id ? c.id : `c_${cIdx}`;

        if (Array.isArray(c.photos)) {
          c.photos.forEach((slRaw, sIdx) => {
            const sl = asRecord(slRaw);
            if (!sl) return;
            const slId =
              typeof sl.id === 'string' && sl.id ? sl.id : `s_${sIdx}`;
            tasks.push(
              hydrateSingleImageField(
                sl,
                'img',
                sl.driveFileId,
                `slide:${cId}:${slId}`,
                driveToken,
                fetchFromDrive
              )
            );
          });
        }

        if (Array.isArray(c.comments)) {
          c.comments.forEach((cmRaw, cmIdx) => {
            const cm = asRecord(cmRaw);
            if (!cm) return;
            const cmId =
              typeof cm.id === 'string' && cm.id ? cm.id : `cm_${cmIdx}`;
            tasks.push(
              hydrateSingleImageField(
                cm,
                'avatar',
                undefined,
                `comment:${cmId}`,
                driveToken,
                fetchFromDrive
              )
            );
            if (Array.isArray(cm.replies)) {
              cm.replies.forEach((rRaw, rIdx) => {
                const r = asRecord(rRaw);
                if (!r) return;
                const rId =
                  typeof r.id === 'string' && r.id ? r.id : `r_${rIdx}`;
                tasks.push(
                  hydrateSingleImageField(
                    r,
                    'avatar',
                    undefined,
                    `reply:${rId}`,
                    driveToken,
                    fetchFromDrive
                  )
                );
              });
            }
          });
        }
      });
    }

    if (Array.isArray(prof.stories)) {
      prof.stories.forEach((stRaw, stIdx) => {
        const st = asRecord(stRaw);
        if (!st) return;
        const stId = typeof st.id === 'string' && st.id ? st.id : `st_${stIdx}`;
        tasks.push(
          hydrateSingleImageField(
            st,
            'img',
            st.driveFileId,
            `story:${stId}`,
            driveToken,
            fetchFromDrive
          )
        );
      });
    }
  };

  const root = asRecord(rawSnapshot);
  if (root && Array.isArray(root.projects)) {
    root.projects.forEach((projRaw) => {
      const proj = asRecord(projRaw);
      if (proj && Array.isArray(proj.profiles)) {
        proj.profiles.forEach((p, idx) => processProfile(p, idx));
      }
    });
  } else if (root && Array.isArray(root.profiles)) {
    root.profiles.forEach((p, idx) => processProfile(p, idx));
  }

  await Promise.all(tasks);
  return rawSnapshot;
}
