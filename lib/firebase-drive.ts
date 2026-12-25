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
  DriveUploadResult,
} from '@/types/profile';
import { blobToDataUrl } from './webp';

export const DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive.file'];
export const APP_FOLDER_NAME = 'Narrative Studio — Fake IG';
export const DRIVE_ASSET_CATEGORIES: DriveAssetCategory[] = [
  'Photo Profile',
  'Highlights',
  'Feeds',
  'Reels',
  'Tagged',
  'Posts',
  'Stories',
];
const LEGACY_ASSETS_FOLDER_NAME = 'WebP Assets';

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
      return 'Feeds';
    case 'reel':
      return 'Reels';
    case 'tagged':
      return 'Tagged';
    case 'post':
      return 'Posts';
    case 'story':
      return 'Stories';
  }
}

let firebaseApp: FirebaseApp | null = null;
function getFirebaseApp(): FirebaseApp {
  if (firebaseApp) return firebaseApp;
  firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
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
      throw new Error('Sesi Google Drive berakhir. Silakan masuk ulang dengan Google.');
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
      throw new Error(`Gagal memperbarui backup di Google Drive (${res.status})`);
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
    throw new Error(`Gagal menyimpan backup ke Google Drive (${res.status})`);
  }
  return res.json() as Promise<DriveBackupFile>;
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

  // Also check legacy 'WebP Assets' folder if user already had files from previous session
  const legacyId = await findFolderByName(token, LEGACY_ASSETS_FOLDER_NAME, rootId);
  if (legacyId) {
    folderMap.set(legacyId, 'Lainnya');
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
