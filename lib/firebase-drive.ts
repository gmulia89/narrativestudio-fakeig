import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  CropTargetType,
  DriveAssetCategory,
  DriveAssetItem,
  DriveBackupFile,
  DriveFolderName,
  DriveReorganizeResult,
  DriveUploadResult,
} from '@/types/profile';
import { blobToDataUrl } from './webp';

export const DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive.file'];
export const APP_FOLDER_NAME = 'Narrative Studio — Fake IG';
export const RENDER_OUTPUT_FOLDER_NAME: DriveFolderName = 'Hasil Render JPG';
export const AUTOSYNC_FILENAME = 'narrative_studio_autosync.json';

export class DriveAuthError extends Error {
  constructor(message = 'Sesi Google Drive berakhir. Silakan masuk ulang dengan Google.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}
export const DRIVE_ASSET_CATEGORIES: DriveAssetCategory[] = [
  'Photo Profile',
  'Highlights',
  'Feeds',
  'Reels',
  'Tagged',
  'Stories',
];
const LEGACY_ASSETS_FOLDER_NAME = 'WebP Assets';
const LEGACY_POSTS_FOLDER_NAME = 'Posts';

export function mapCropTargetToDriveCategory(
  targetType: CropTargetType
): DriveAssetCategory {
  switch (targetType) {
    case 'avatar':
    case 'viewer_avatar':
      return 'Photo Profile';
    case 'highlight':
      return 'Highlights';
    case 'feed':
    case 'post':
      return 'Feeds';
    case 'reel':
      return 'Reels';
    case 'tagged':
      return 'Tagged';
    case 'story':
      return 'Stories';
  }
}

const VERCEL_AUTH_DOMAIN = 'narrastudio-fakeig.vercel.app';

let firebaseApp: FirebaseApp | null = null;
function getFirebaseApp(): FirebaseApp {
  if (firebaseApp) return firebaseApp;
  const resolvedAuthDomain =
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    (typeof window !== 'undefined' &&
    window.location.hostname === VERCEL_AUTH_DOMAIN
      ? VERCEL_AUTH_DOMAIN
      : firebaseConfig.authDomain);

  firebaseApp =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          ...firebaseConfig,
          authDomain: resolvedAuthDomain,
        });
  return firebaseApp;
}

const provider = new GoogleAuthProvider();
DRIVE_SCOPES.forEach((scope) => provider.addScope(scope));

// Strictly in-memory OAuth token & caches (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;
const folderIdCache = new Map<string, string>();
const assetDataUrlCache = new Map<string, string>();

function clearMemoryCaches() {
  folderIdCache.clear();
  assetDataUrlCache.clear();
}

export function initGoogleAuth(
  onAuthChange: (user: User | null, accessToken: string | null) => void
): () => void {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthChange(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        clearMemoryCaches();
        onAuthChange(user, null);
      }
    } else {
      cachedAccessToken = null;
      clearMemoryCaches();
      onAuthChange(null, null);
    }
  });
}

export async function signInWithGoogleDrive(): Promise<{
  user: User;
  accessToken: string;
}> {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error(
        'Token akses Google Drive tidak diperoleh. Silakan coba masuk kembali.'
      );
    }
    cachedAccessToken = credential.accessToken;
    clearMemoryCaches();
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getCachedDriveToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogle(): Promise<void> {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  await auth.signOut();
  cachedAccessToken = null;
  clearMemoryCaches();
}

async function driveJsonFetch<T>(
  url: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (res.status === 401) {
      cachedAccessToken = null;
      clearMemoryCaches();
      throw new DriveAuthError();
    }
    throw new Error(`Google Drive API error (${res.status}): ${errText || res.statusText}`);
  }
  if (res.status === 204) {
    return {} as T;
  }
  return res.json() as Promise<T>;
}

async function findFolderByName(
  token: string,
  name: string,
  parentId?: string
): Promise<string | null> {
  const escaped = name.replace(/'/g, "\\'");
  const parentFilter = parentId ? ` and '${parentId}' in parents` : '';
  const query = `name = '${escaped}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false${parentFilter}`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&fields=files(id,name)&spaces=drive`;
  const data = await driveJsonFetch<{ files?: { id: string; name: string }[] }>(url, token);
  return data.files && data.files.length > 0 ? data.files[0].id : null;
}

async function createFolder(
  token: string,
  name: string,
  parentId?: string
): Promise<string> {
  const metadata: Record<string, unknown> = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }
  const created = await driveJsonFetch<{ id: string }>(
    'https://www.googleapis.com/drive/v3/files?fields=id',
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metadata),
    }
  );
  return created.id;
}

export async function ensureAppRootFolder(token: string): Promise<string> {
  const cached = folderIdCache.get('__ROOT__');
  if (cached) return cached;

  let rootId = await findFolderByName(token, APP_FOLDER_NAME);
  if (!rootId) {
    rootId = await createFolder(token, APP_FOLDER_NAME);
  }
  folderIdCache.set('__ROOT__', rootId);
  return rootId;
}

export async function ensureDriveSubfolder(
  token: string,
  folderName: DriveFolderName
): Promise<string> {
  const cacheKey = `sub:${folderName}`;
  const cached = folderIdCache.get(cacheKey);
  if (cached) return cached;

  const rootId = await ensureAppRootFolder(token);
  let subId = await findFolderByName(token, folderName, rootId);
  if (!subId) {
    subId = await createFolder(token, folderName, rootId);
  }
  folderIdCache.set(cacheKey, subId);
  return subId;
}

export async function uploadWebpAssetToDrive(
  token: string,
  blob: Blob,
  filename: string,
  category: DriveAssetCategory
): Promise<DriveUploadResult> {
  const targetFolderId = await ensureDriveSubfolder(token, category);
  const safeName = filename.endsWith('.webp') ? filename : `${filename}.webp`;

  const metadata = {
    name: safeName,
    mimeType: blob.type || 'image/webp',
    parents: [targetFolderId],
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', blob, safeName);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
      clearMemoryCaches();
      throw new Error('Sesi Google Drive berakhir. Silakan login ulang.');
    }
    const errText = await res.text().catch(() => '');
    throw new Error(`Gagal upload WebP ke Drive (${res.status}): ${errText}`);
  }

  const uploaded = (await res.json()) as {
    id: string;
    name: string;
    mimeType: string;
    size?: string;
  };

  // Pre-warm memory cache for instant reuse
  try {
    const dataUrl = await blobToDataUrl(blob);
    assetDataUrlCache.set(uploaded.id, dataUrl);
  } catch {}

  return {
    fileId: uploaded.id,
    name: uploaded.name,
    mimeType: uploaded.mimeType || 'image/webp',
    sizeBytes: Number(uploaded.size) || blob.size,
    category,
  };
}

export async function uploadRenderedJpgToDrive(
  token: string,
  blob: Blob,
  filename: string
): Promise<{ fileId: string; name: string; folderName: string }> {
  const targetFolderId = await ensureDriveSubfolder(token, RENDER_OUTPUT_FOLDER_NAME);
  const safeName = filename.toLowerCase().endsWith('.jpg') ||
    filename.toLowerCase().endsWith('.jpeg')
    ? filename
    : `${filename}.jpg`;

  const metadata = {
    name: safeName,
    mimeType: 'image/jpeg',
    parents: [targetFolderId],
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', blob, safeName);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
      clearMemoryCaches();
      throw new DriveAuthError();
    }
    const errText = await res.text().catch(() => '');
    throw new Error(`Gagal menyimpan JPG ke Google Drive (${res.status}): ${errText}`);
  }

  const uploaded = (await res.json()) as { id: string; name: string };
  return {
    fileId: uploaded.id,
    name: uploaded.name || safeName,
    folderName: RENDER_OUTPUT_FOLDER_NAME,
  };
}

export async function fetchDriveAssetAsDataUrl(
  token: string,
  fileId: string
): Promise<string> {
  const cached = assetDataUrlCache.get(fileId);
  if (cached) return cached;

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
      clearMemoryCaches();
    }
    throw new Error(`Gagal memuat aset gambar dari Drive (${res.status})`);
  }
  const blob = await res.blob();
  const dataUrl = await blobToDataUrl(blob);
  assetDataUrlCache.set(fileId, dataUrl);
  return dataUrl;
}

export async function saveWorkspaceBackupToDrive(
  token: string,
  filename: string,
  jsonContent: string,
  existingFileId?: string
): Promise<DriveBackupFile> {
  const backupsFolderId = await ensureDriveSubfolder(token, 'Backups');
  const safeName = filename.endsWith('.json') ? filename : `${filename}.json`;
  const jsonBlob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });

  if (existingFileId) {
    const form = new FormData();
    form.append(
      'metadata',
      new Blob([JSON.stringify({ name: safeName, mimeType: 'application/json' })], {
        type: 'application/json',
      })
    );
    form.append('file', jsonBlob, safeName);

    const res = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
        existingFileId
      )}?uploadType=multipart&fields=id,name,modifiedTime,size`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      }
    );
    if (!res.ok) {
      if (res.status === 401) {
        cachedAccessToken = null;
        clearMemoryCaches();
        throw new DriveAuthError();
      }
      const err = new Error(`Gagal memperbarui backup di Google Drive (${res.status})`) as Error & {
        status?: number;
      };
      err.status = res.status;
      throw err;
    }
    return res.json() as Promise<DriveBackupFile>;
  }

  const metadata = {
    name: safeName,
    mimeType: 'application/json',
    parents: [backupsFolderId],
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', jsonBlob, safeName);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    }
  );
  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
      clearMemoryCaches();
      throw new DriveAuthError();
    }
    throw new Error(`Gagal menyimpan backup ke Google Drive (${res.status})`);
  }
  return res.json() as Promise<DriveBackupFile>;
}

export async function saveAutosyncBackupToDrive(
  token: string,
  jsonContent: string,
  existingFileId?: string | null
): Promise<DriveBackupFile> {
  if (existingFileId) {
    try {
      return await saveWorkspaceBackupToDrive(
        token,
        AUTOSYNC_FILENAME,
        jsonContent,
        existingFileId
      );
    } catch (err) {
      if (err instanceof DriveAuthError) throw err;
      const status = (err as { status?: number } | null)?.status;
      if (status !== 404) throw err;
    }
  }

  const backupsFolderId = await ensureDriveSubfolder(token, 'Backups');
  const escaped = AUTOSYNC_FILENAME.replace(/'/g, "\\'");
  const query = `name = '${escaped}' and '${backupsFolderId}' in parents and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,size)&pageSize=5`;
  const found = await driveJsonFetch<{ files?: DriveBackupFile[] }>(url, token);
  const targetId = found.files && found.files.length > 0 ? found.files[0].id : undefined;

  return saveWorkspaceBackupToDrive(token, AUTOSYNC_FILENAME, jsonContent, targetId);
}

export async function listDriveBackups(token: string): Promise<DriveBackupFile[]> {
  const rootId = await ensureAppRootFolder(token);
  const backupsId = await ensureDriveSubfolder(token, 'Backups');

  const query = `('${backupsId}' in parents or '${rootId}' in parents) and mimeType != 'application/vnd.google-apps.folder' and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,size)&pageSize=40`;
  const data = await driveJsonFetch<{ files?: DriveBackupFile[] }>(url, token);

  const seen = new Set<string>();
  return (data.files || []).filter((f) => {
    if (!f.name.toLowerCase().endsWith('.json')) return false;
    if (seen.has(f.id)) return false;
    seen.add(f.id);
    return true;
  });
}

export async function listDriveWebpAssets(
  token: string,
  categoryFilter?: DriveAssetCategory | 'Semua',
  searchQuery?: string
): Promise<DriveAssetItem[]> {
  const rootId = await ensureAppRootFolder(token);

  // Resolve folder IDs for all categories (without creating unused ones unless queried, or ensure cleanly)
  const folderMap = new Map<string, DriveAssetCategory | 'Lainnya'>();

  await Promise.all(
    DRIVE_ASSET_CATEGORIES.map(async (cat) => {
      const fId = await ensureDriveSubfolder(token, cat);
      folderMap.set(fId, cat);
    })
  );

  // Also check legacy 'WebP Assets' and 'Posts' folders if user already had files from older version
  for (const legacyName of [LEGACY_ASSETS_FOLDER_NAME, LEGACY_POSTS_FOLDER_NAME]) {
    const legacyId = await findFolderByName(token, legacyName, rootId);
    if (legacyId) {
      folderMap.set(legacyId, 'Lainnya');
    }
  }

  let targetParentIds: string[] = [];
  if (categoryFilter && categoryFilter !== 'Semua') {
    for (const [fId, cat] of folderMap.entries()) {
      if (cat === categoryFilter) targetParentIds.push(fId);
    }
  } else {
    targetParentIds = Array.from(folderMap.keys());
  }

  if (targetParentIds.length === 0) return [];

  const parentClause = targetParentIds.map((id) => `'${id}' in parents`).join(' or ');
  const trimmedSearch = (searchQuery || '').trim().replace(/'/g, "\\'");
  const nameClause = trimmedSearch ? ` and name contains '${trimmedSearch}'` : '';
  const query = `(${parentClause}) and mimeType != 'application/vnd.google-apps.folder' and trashed = false${nameClause}`;

  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,size,parents)&pageSize=60`;

  const data = await driveJsonFetch<{
    files?: {
      id: string;
      name: string;
      modifiedTime: string;
      size?: string;
      parents?: string[];
    }[];
  }>(url, token);

  return (data.files || []).map((f) => {
    const firstParent = f.parents?.[0];
    const resolvedCat = (firstParent && folderMap.get(firstParent)) || 'Lainnya';
    return {
      id: f.id,
      name: f.name,
      category: resolvedCat,
      modifiedTime: f.modifiedTime,
      size: f.size,
    };
  });
}

export async function loadDriveBackupText(
  token: string,
  fileId: string
): Promise<string> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
      clearMemoryCaches();
      throw new DriveAuthError();
    }
    throw new Error(`Gagal mengunduh file backup dari Google Drive (${res.status})`);
  }
  return res.text();
}

export async function deleteDriveFile(token: string, fileId: string): Promise<void> {
  await driveJsonFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    token,
    { method: 'DELETE' }
  );
  assetDataUrlCache.delete(fileId);
}

interface DriveRawEntry {
  id: string;
  name: string;
  mimeType: string;
  parents?: string[];
  createdTime?: string;
}

async function listAllFoldersByName(
  token: string,
  name: string,
  parentId?: string
): Promise<DriveRawEntry[]> {
  const escaped = name.replace(/'/g, "\\'");
  const parentFilter = parentId ? ` and '${parentId}' in parents` : '';
  const query = `name = '${escaped}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false${parentFilter}`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&orderBy=createdTime asc&fields=files(id,name,mimeType,parents,createdTime)&pageSize=50&spaces=drive`;
  const data = await driveJsonFetch<{ files?: DriveRawEntry[] }>(url, token);
  return data.files || [];
}

async function listDirectChildren(
  token: string,
  folderId: string
): Promise<DriveRawEntry[]> {
  const query = `'${folderId}' in parents and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&fields=files(id,name,mimeType,parents)&pageSize=100&spaces=drive`;
  const data = await driveJsonFetch<{ files?: DriveRawEntry[] }>(url, token);
  return data.files || [];
}

async function moveDriveEntry(
  token: string,
  fileId: string,
  fromParentId: string,
  toParentId: string
): Promise<void> {
  if (fromParentId === toParentId) return;
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    fileId
  )}?addParents=${encodeURIComponent(toParentId)}&removeParents=${encodeURIComponent(
    fromParentId
  )}&fields=id,parents`;
  await driveJsonFetch(url, token, { method: 'PATCH' });
}

function guessAssetCategoryFromName(fileName: string): DriveAssetCategory {
  const n = fileName.toLowerCase();
  if (n.includes('avatar') || n.includes('viewer_avatar') || n.includes('profile_pic')) {
    return 'Photo Profile';
  }
  if (n.includes('_hl_') || n.includes('highlight')) {
    return 'Highlights';
  }
  if (n.includes('_reel')) {
    return 'Reels';
  }
  if (n.includes('_tagged') || n.includes('_tag_')) {
    return 'Tagged';
  }
  if (n.includes('_story') || n.includes('stories')) {
    return 'Stories';
  }
  return 'Feeds';
}

export async function reorganizeDriveFolders(
  token: string
): Promise<DriveReorganizeResult> {
  clearMemoryCaches();

  let movedFiles = 0;
  let mergedFolders = 0;
  let removedFolders = 0;
  const details: string[] = [];

  // 1. Find all root folders matching APP_FOLDER_NAME & merge duplicates into oldest primary
  const roots = await listAllFoldersByName(token, APP_FOLDER_NAME);
  let primaryRootId: string;
  if (roots.length === 0) {
    primaryRootId = await createFolder(token, APP_FOLDER_NAME);
    details.push(`Folder utama "${APP_FOLDER_NAME}" dibuat.`);
  } else {
    primaryRootId = roots[0].id;
    folderIdCache.set('__ROOT__', primaryRootId);
    for (let i = 1; i < roots.length; i++) {
      const dupRoot = roots[i];
      const dupChildren = await listDirectChildren(token, dupRoot.id);
      for (const child of dupChildren) {
        await moveDriveEntry(token, child.id, dupRoot.id, primaryRootId);
        movedFiles++;
      }
      await deleteDriveFile(token, dupRoot.id);
      mergedFolders++;
      removedFolders++;
      details.push('Folder utama duplikat berhasil digabungkan.');
    }
  }
  folderIdCache.set('__ROOT__', primaryRootId);

  // 2. Ensure all canonical subfolders exist & merge duplicates of canonical subfolders
  const canonicalFolders: DriveFolderName[] = [
    'Backups',
    RENDER_OUTPUT_FOLDER_NAME,
    ...DRIVE_ASSET_CATEGORIES,
  ];
  const canonicalIds = new Map<DriveFolderName, string>();

  for (const name of canonicalFolders) {
    const matches = await listAllFoldersByName(token, name, primaryRootId);
    let primaryId: string;
    if (matches.length === 0) {
      primaryId = await createFolder(token, name, primaryRootId);
    } else {
      primaryId = matches[0].id;
      for (let i = 1; i < matches.length; i++) {
        const dup = matches[i];
        const children = await listDirectChildren(token, dup.id);
        for (const child of children) {
          await moveDriveEntry(token, child.id, dup.id, primaryId);
          movedFiles++;
        }
        await deleteDriveFile(token, dup.id);
        mergedFolders++;
        removedFolders++;
        details.push(`Subfolder "${name}" duplikat digabungkan.`);
      }
    }
    canonicalIds.set(name, primaryId);
    folderIdCache.set(`sub:${name}`, primaryId);
  }

  // 3. Move loose JSON & image files sitting directly inside root folder
  const rootChildren = await listDirectChildren(token, primaryRootId);
  const backupsId = canonicalIds.get('Backups')!;
  const canonicalIdSet = new Set(canonicalIds.values());

  for (const entry of rootChildren) {
    if (entry.mimeType === 'application/vnd.google-apps.folder') {
      if (canonicalIdSet.has(entry.id)) continue;

      // Migrate legacy folders ('WebP Assets', 'Posts', etc.)
      const lowerName = entry.name.toLowerCase();
      if (
        lowerName === LEGACY_ASSETS_FOLDER_NAME.toLowerCase() ||
        lowerName === LEGACY_POSTS_FOLDER_NAME.toLowerCase()
      ) {
        const legacyChildren = await listDirectChildren(token, entry.id);
        let movedFromLegacy = 0;
        for (const item of legacyChildren) {
          if (item.mimeType === 'application/vnd.google-apps.folder') continue;
          const isJson = item.name.toLowerCase().endsWith('.json');
          const targetId = isJson
            ? backupsId
            : canonicalIds.get(
                lowerName === LEGACY_POSTS_FOLDER_NAME.toLowerCase()
                  ? 'Feeds'
                  : guessAssetCategoryFromName(item.name)
              )!;
          await moveDriveEntry(token, item.id, entry.id, targetId);
          movedFiles++;
          movedFromLegacy++;
        }
        const remaining = await listDirectChildren(token, entry.id);
        if (remaining.length === 0) {
          await deleteDriveFile(token, entry.id);
          removedFolders++;
          details.push(
            `Folder lama "${entry.name}" dirapikan (${movedFromLegacy} file dipindahkan) dan dihapus.`
          );
        } else if (movedFromLegacy > 0) {
          details.push(
            `${movedFromLegacy} file dipindahkan dari folder lama "${entry.name}".`
          );
        }
      }
      continue;
    }

    // Loose file inside root
    const isJson =
      entry.name.toLowerCase().endsWith('.json') ||
      entry.mimeType === 'application/json';
    if (isJson) {
      await moveDriveEntry(token, entry.id, primaryRootId, backupsId);
      movedFiles++;
      details.push(`Backup "${entry.name}" dipindahkan ke Backups/.`);
    } else if (entry.mimeType.startsWith('image/')) {
      const cat = guessAssetCategoryFromName(entry.name);
      await moveDriveEntry(token, entry.id, primaryRootId, canonicalIds.get(cat)!);
      movedFiles++;
      details.push(`Gambar "${entry.name}" dipindahkan ke ${cat}/.`);
    }
  }

  return {
    movedFiles,
    mergedFolders,
    removedFolders,
    details,
  };
}
