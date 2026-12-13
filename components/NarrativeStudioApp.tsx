'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  User as UserIcon,
  LayoutGrid,
  Palette,
  HardDriveDownload,
  Grid3X3,
  Film,
  UserSquare2,
  Code2,
  HardDrive,
} from 'lucide-react';
import type {
  ContentSubTab,
  CropRequest,
  DriveAssetItem,
  DriveBackupFile,
  EditorCategory,
  IGProfileState,
  PostAspectRatio,
  PreviewTab,
  SaveSubTab,
  WorkspaceState,
} from '@/types/profile';
import {
  createFeedItem,
  createReelItem,
  createSolidPlaceholderDataUrl,
  createTaggedItem,
  getBlankProfileState,
  getDefaultProfileState,
  LEGACY_STORAGE_KEYS,
  MAX_MEDIA_ITEMS,
  normalizeProfileObject,
  PLAIN_COLORS,
  WORKSPACE_STORAGE_KEY,
} from '@/lib/defaults';
import { dataUrlToBlob, encodeCanvasToWebp } from '@/lib/webp';
import {
  deleteDriveFile,
  fetchDriveAssetAsDataUrl,
  getCachedDriveToken,
  initGoogleAuth,
  listDriveBackups,
  listDriveWebpAssets,
  loadDriveBackupText,
  mapCropTargetToDriveCategory,
  saveWorkspaceBackupToDrive,
  signInWithGoogleDrive,
  signOutGoogle,
  uploadWebpAssetToDrive,
} from '@/lib/firebase-drive';
import {
  renderPhoneViewportImage,
  type ExportImageFormat,
  type RenderedImageResult,
} from '@/lib/render-export';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import WorkspaceToolbar from '@/components/WorkspaceToolbar';
import PhonePreview, { type PreviewEditSection } from '@/components/PhonePreview';
import CropperModal, { type CropOutput } from '@/components/CropperModal';
import RenderResultModal from '@/components/RenderResultModal';
import EmbedPreviewModal from '@/components/EmbedPreviewModal';
import ConfirmModal from '@/components/ConfirmModal';
import MobileBottomBar, { type MobileViewMode } from '@/components/MobileBottomBar';
import MobileExportSheet from '@/components/MobileExportSheet';
import DriveAssetPickerModal, {
  type DriveAssetPickContext,
} from '@/components/DriveAssetPickerModal';
import ProfileBioEditor from '@/components/editors/ProfileBioEditor';
import HighlightsEditor from '@/components/editors/HighlightsEditor';
import PhoneAppearanceEditor from '@/components/editors/PhoneAppearanceEditor';
import FeedsEditor from '@/components/editors/FeedsEditor';
import ReelsEditor from '@/components/editors/ReelsEditor';
import TaggedEditor from '@/components/editors/TaggedEditor';
import SaveLoadDriveEditor from '@/components/editors/SaveLoadDriveEditor';
import EmbedHtmlEditor from '@/components/editors/EmbedHtmlEditor';

const EDITOR_CATEGORIES: {
  id: EditorCategory;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'profil', label: '1. Profil', shortLabel: 'Profil', icon: UserIcon },
  { id: 'konten', label: '2. Konten', shortLabel: 'Konten', icon: LayoutGrid },
  { id: 'tampilan', label: '3. Tampilan', shortLabel: 'Tampilan', icon: Palette },
  { id: 'simpan', label: '4. Simpan & Embed', shortLabel: 'Simpan', icon: HardDriveDownload },
];

type PendingConfirm =
  | { type: 'reset' }
  | { type: 'delete_profile' }
  | { type: 'overwrite_drive'; fileName: string; fileId: string }
  | { type: 'delete_drive_backup'; file: DriveBackupFile }
  | { type: 'delete_drive_asset'; asset: DriveAssetItem }
  | null;

export default function NarrativeStudioApp() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => {
    const def = getDefaultProfileState();
    return { activeProfileId: def.id, profiles: [def] };
  });
  const [hydrated, setHydrated] = useState(false);

  // Navigation states (4 categories + segmented sub-tabs + mobile bottom bar)
  const [activeCategory, setActiveCategory] = useState<EditorCategory>('profil');
  const [contentSubTab, setContentSubTab] = useState<ContentSubTab>('feeds');
  const [saveSubTab, setSaveSubTab] = useState<SaveSubTab>('drive');
  const [mobileView, setMobileView] = useState<MobileViewMode>('edit');
  const [mobileExportOpen, setMobileExportOpen] = useState(false);

  const [saveStatusText, setSaveStatusText] = useState('Tersimpan di Browser');
  const [storageBytes, setStorageBytes] = useState(0);

  // Google Auth & Drive state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasDriveToken, setHasDriveToken] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [driveBackups, setDriveBackups] = useState<DriveBackupFile[]>([]);
  const [driveAssetsCount, setDriveAssetsCount] = useState(0);
  const [isDriveLoading, setIsDriveLoading] = useState(false);
  const [driveStatusMessage, setDriveStatusMessage] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  // Drive Asset Picker state
  const [assetPickerOpen, setAssetPickerOpen] = useState(false);
  const [assetPickContext, setAssetPickContext] =
    useState<DriveAssetPickContext | null>(null);
  const [assetPickerRefresh, setAssetPickerRefresh] = useState(0);

  // Cropper state
  const hiddenImageInputRef = useRef<HTMLInputElement | null>(null);
  const [cropRequest, setCropRequest] = useState<CropRequest | null>(null);
  const [cropImageEl, setCropImageEl] = useState<HTMLImageElement | null>(null);

  // Render export state
  const captureAreaRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);
  const [isRendering, setIsRendering] = useState<ExportImageFormat | null>(null);
  const [renderResult, setRenderResult] = useState<RenderedImageResult | null>(null);

  // Embed live preview modal
  const [embedPreviewHtml, setEmbedPreviewHtml] = useState<string | null>(null);

  // Ref for smooth scrolling to Highlights when clicked in preview
  const highlightsSectionRef = useRef<HTMLDivElement | null>(null);

  // Confirmations
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const isGoogleConnected = Boolean(googleUser && hasDriveToken);

  const activeProfile = useMemo(() => {
    return (
      workspace.profiles.find((p) => p.id === workspace.activeProfileId) ||
      workspace.profiles[0]
    );
  }, [workspace]);

  // 1. Hydrate from localStorage on mount via queueMicrotask (SSR & React 19 ESLint safe)
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        let raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
        if (!raw) {
          for (const legacyKey of LEGACY_STORAGE_KEYS) {
            const legacyRaw = localStorage.getItem(legacyKey);
            if (legacyRaw) {
              raw = legacyRaw;
              break;
            }
          }
        }
        if (raw) {
          const parsed = JSON.parse(raw) as {
            activeProfileId?: string;
            profiles?: Record<string, unknown>[];
          };
          if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
            const normalized = parsed.profiles.map(normalizeProfileObject);
            const found = normalized.find((p) => p.id === parsed.activeProfileId);
            setWorkspace({
              activeProfileId: found ? found.id : normalized[0].id,
              profiles: normalized,
            });
          }
        }
      } catch (err) {
        console.warn('Gagal memuat localStorage:', err);
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Persist workspace to localStorage
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      try {
        const serialized = JSON.stringify(workspace);
        setStorageBytes(new Blob([serialized]).size);
        localStorage.setItem(WORKSPACE_STORAGE_KEY, serialized);
        setSaveStatusText(
          hasDriveToken ? 'Tersimpan · Drive Siap' : 'Tersimpan di Browser'
        );
      } catch (err) {
        console.warn('LocalStorage penuh:', err);
        setSaveStatusText('Memori Browser Penuh (Gunakan Backup JSON / Drive)');
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [workspace, hydrated, hasDriveToken]);

  // 3. Google Auth & Drive files listener
  const refreshDriveFiles = useCallback(async (tokenOverride?: string | null) => {
    const token = tokenOverride ?? getCachedDriveToken();
    if (!token) return;
    setIsDriveLoading(true);
    try {
      const [backups, assets] = await Promise.all([
        listDriveBackups(token),
        listDriveWebpAssets(token, 'Semua'),
      ]);
      setDriveBackups(backups);
      setDriveAssetsCount(assets.length);
    } catch (err) {
      setDriveStatusMessage({
        text: err instanceof Error ? err.message : 'Gagal memuat daftar file Google Drive',
        isError: true,
      });
    } finally {
      setIsDriveLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initGoogleAuth((user, token) => {
      setGoogleUser(user);
      setHasDriveToken(Boolean(user && token));
      if (user && token) {
        void refreshDriveFiles(token);
      } else {
        setDriveBackups([]);
        setDriveAssetsCount(0);
      }
    });
    return () => unsubscribe();
  }, [refreshDriveFiles]);

  const updateActiveProfile = useCallback(
    (updater: (prev: IGProfileState) => IGProfileState) => {
      setWorkspace((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === prev.activeProfileId ? updater(p) : p
        ),
      }));
    },
    []
  );

  // Category & Sub-tab switching with Phone Preview sync
  const handleSelectContentSubTab = (sub: ContentSubTab) => {
    setContentSubTab(sub);
    updateActiveProfile((p) => ({ ...p, activePreviewTab: sub }));
  };

  const handleSelectCategory = (cat: EditorCategory) => {
    setActiveCategory(cat);
    if (cat === 'konten') {
      updateActiveProfile((p) => ({ ...p, activePreviewTab: contentSubTab }));
    }
  };

  const handleEditFromPreview = useCallback(
    (section: PreviewEditSection) => {
      setMobileView('edit');
      if (section === 'statusbar') {
        setActiveCategory('tampilan');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (section === 'profile') {
        setActiveCategory('profil');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (section === 'highlights') {
        setActiveCategory('profil');
        setTimeout(() => {
          highlightsSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }, 180);
        return;
      }
      setActiveCategory('konten');
      setContentSubTab(section);
      updateActiveProfile((p) => ({ ...p, activePreviewTab: section }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateActiveProfile]
  );

  // Multi-profile actions
  const handleCreateNewProfile = () => {
    const blank = getBlankProfileState(workspace.profiles.length + 1);
    setWorkspace((prev) => ({
      activeProfileId: blank.id,
      profiles: [...prev.profiles, blank],
    }));
    setActiveCategory('profil');
  };

  const handleDuplicateProfile = () => {
    const cloned: IGProfileState = JSON.parse(JSON.stringify(activeProfile));
    cloned.id = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    cloned.profile.username = `${cloned.profile.username || 'user'}_copy`;
    cloned.profile.displayName = `${cloned.profile.displayName || 'Profil'} (Copy)`;
    setWorkspace((prev) => ({
      activeProfileId: cloned.id,
      profiles: [...prev.profiles, cloned],
    }));
  };

  const executeDeleteActiveProfile = () => {
    if (workspace.profiles.length <= 1) return;
    setWorkspace((prev) => {
      const idx = prev.profiles.findIndex((p) => p.id === prev.activeProfileId);
      const nextProfiles = prev.profiles.filter((p) => p.id !== prev.activeProfileId);
      const nextActive = nextProfiles[Math.max(0, idx - 1)] || nextProfiles[0];
      return {
        activeProfileId: nextActive.id,
        profiles: nextProfiles,
      };
    });
  };

  const executeResetDefault = () => {
    try {
      localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    } catch {}
    const def = getDefaultProfileState();
    setWorkspace({ activeProfileId: def.id, profiles: [def] });
    setActiveCategory('profil');
  };

  // Google Sign-In / Sign-Out
  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setDriveStatusMessage(null);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setGoogleUser(user);
      setHasDriveToken(true);
      setDriveStatusMessage({
        text: `Terhubung ke Google Drive (${user.email || user.displayName}). Foto otomatis tersimpan rapi per kategori.`,
      });
      await refreshDriveFiles(accessToken);
    } catch (err) {
      setDriveStatusMessage({
        text:
          err instanceof Error
            ? err.message
            : 'Gagal masuk dengan Google. Pastikan pop-up diizinkan.',
        isError: true,
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogle();
    setGoogleUser(null);
    setHasDriveToken(false);
    setDriveBackups([]);
    setDriveAssetsCount(0);
    setAssetPickerOpen(false);
    setDriveStatusMessage({
      text: 'Anda keluar dari Google. Perubahan disimpan di Local Storage browser.',
    });
  };

  // Helper to apply an image + optional driveFileId to a target slot
  const applyImageToSlot = useCallback(
    (
      targetType: CropRequest['targetType'],
      targetIndex: number,
      dataUrl: string,
      driveFileId?: string,
      aspectRatio?: PostAspectRatio
    ) => {
      updateActiveProfile((prev) => {
        if (targetType === 'avatar') {
          return {
            ...prev,
            profile: {
              ...prev.profile,
              avatar: dataUrl,
              avatarDriveFileId: driveFileId,
            },
          };
        }
        if (targetType === 'highlight') {
          const nextItems = prev.highlightsConfig.items.map((item, idx) =>
            idx === targetIndex ? { ...item, img: dataUrl, driveFileId } : item
          );
          return {
            ...prev,
            highlightsConfig: { ...prev.highlightsConfig, items: nextItems },
          };
        }
        if (targetType === 'feed') {
          const nextRatio = aspectRatio || prev.feedGridRatio;
          const nextFeeds = prev.feeds.map((item, idx) =>
            idx === targetIndex
              ? { ...item, img: dataUrl, aspectRatio: nextRatio, driveFileId }
              : item
          );
          return {
            ...prev,
            feedGridRatio: aspectRatio ? nextRatio : prev.feedGridRatio,
            feeds: nextFeeds,
          };
        }
        if (targetType === 'reel') {
          const nextReels = prev.reels.map((item, idx) =>
            idx === targetIndex ? { ...item, img: dataUrl, driveFileId } : item
          );
          return { ...prev, reels: nextReels };
        }
        if (targetType === 'tagged') {
          const nextRatio = aspectRatio || prev.taggedGridRatio;
          const nextTagged = prev.tagged.map((item, idx) =>
            idx === targetIndex
              ? { ...item, img: dataUrl, aspectRatio: nextRatio, driveFileId }
              : item
          );
          return {
            ...prev,
            taggedGridRatio: aspectRatio ? nextRatio : prev.taggedGridRatio,
            tagged: nextTagged,
          };
        }
        return prev;
      });
    },
    [updateActiveProfile]
  );

  // Cropper & WebP Upload Flow
  const triggerCropUpload = (targetType: CropRequest['targetType'], targetIndex = 0) => {
    setCropRequest({ targetType, targetIndex });
    if (hiddenImageInputRef.current) {
      hiddenImageInputRef.current.value = '';
      hiddenImageInputRef.current.click();
    }
  };

  const handleImageFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result;
      if (typeof src !== 'string') return;
      const img = new Image();
      img.onload = () => {
        setCropImageEl(img);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const getInitialCropRatio = (): PostAspectRatio => {
    if (!cropRequest) return '4:5';
    if (cropRequest.targetType === 'feed') {
      return (
        activeProfile.feeds[cropRequest.targetIndex]?.aspectRatio ||
        activeProfile.feedGridRatio ||
        '4:5'
      );
    }
    if (cropRequest.targetType === 'tagged') {
      return (
        activeProfile.tagged[cropRequest.targetIndex]?.aspectRatio ||
        activeProfile.taggedGridRatio ||
        '4:5'
      );
    }
    return '1:1';
  };

  const handleConfirmCrop = async (output: CropOutput) => {
    if (!cropRequest) return;
    const { targetType, targetIndex } = cropRequest;

    let uploadedDriveFileId: string | undefined;
    const token = getCachedDriveToken();

    if (token && googleUser) {
      try {
        const handle = (activeProfile.profile.username || 'profile')
          .replace(/[^a-z0-9]/gi, '_')
          .toLowerCase();
        const category = mapCropTargetToDriveCategory(targetType);
        const assetName = `${handle}_${targetType}_${targetIndex + 1}_${Date.now()}.webp`;
        const uploaded = await uploadWebpAssetToDrive(
          token,
          output.blob,
          assetName,
          category
        );
        uploadedDriveFileId = uploaded.fileId;
        setDriveAssetsCount((prev) => prev + 1);
        setAssetPickerRefresh((n) => n + 1);
        setDriveStatusMessage({
          text: `Aset WebP "${uploaded.name}" tersimpan di Drive/${category} (${Math.round(
            uploaded.sizeBytes / 1024
          )} KB).`,
        });
      } catch (err) {
        setDriveStatusMessage({
          text:
            err instanceof Error
              ? `Foto tersimpan lokal, unggah Drive gagal: ${err.message}`
              : 'Foto tersimpan lokal, unggah Google Drive gagal.',
          isError: true,
        });
      }
    }

    applyImageToSlot(
      targetType,
      targetIndex,
      output.dataUrl,
      uploadedDriveFileId,
      targetType === 'feed' || targetType === 'tagged' ? output.aspectRatio : undefined
    );

    setCropRequest(null);
    setCropImageEl(null);
  };

  // Drive Asset Picker Handlers (Browse, Search & Reuse)
  const openDriveAssetPicker = (
    targetType?: CropRequest['targetType'],
    targetIndex = 0
  ) => {
    if (targetType) {
      setAssetPickContext({
        targetType,
        targetIndex,
        defaultCategory: mapCropTargetToDriveCategory(targetType),
      });
    } else {
      setAssetPickContext(null);
    }
    setAssetPickerOpen(true);
  };

  const handleUseDriveAssetDirect = (
    asset: DriveAssetItem,
    dataUrl: string,
    context: DriveAssetPickContext
  ) => {
    applyImageToSlot(context.targetType, context.targetIndex, dataUrl, asset.id);
    setAssetPickerOpen(false);
    setDriveStatusMessage({
      text: `Aset "${asset.name}" dari Google Drive berhasil dipasang.`,
    });
  };

  const handleUseDriveAssetWithCrop = (
    _asset: DriveAssetItem,
    dataUrl: string,
    context: DriveAssetPickContext
  ) => {
    const img = new Image();
    img.onload = () => {
      setAssetPickerOpen(false);
      setCropRequest({
        targetType: context.targetType,
        targetIndex: context.targetIndex,
      });
      setCropImageEl(img);
    };
    img.src = dataUrl;
  };

  // Export PNG / JPG
  const handleExportImage = async (format: ExportImageFormat) => {
    const captureArea = captureAreaRef.current;
    const scrollContainer = scrollContainerRef.current;
    const scrollContent = scrollContentRef.current;
    if (!captureArea || !scrollContainer || !scrollContent) return;

    setIsRendering(format);
    try {
      const rendered = await renderPhoneViewportImage({
        captureArea,
        scrollContainer,
        scrollContent,
        theme: activeProfile.profileTheme,
        username: activeProfile.profile.username,
        format,
      });

      setRenderResult(rendered);

      const link = document.createElement('a');
      link.download = rendered.fileName;
      link.href = rendered.dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Render gagal:', err);
    } finally {
      setIsRendering(null);
    }
  };

  // Local JSON Export / Import
  const handleExportLocalJson = (scope: 'all' | 'active', baseName: string) => {
    const cleanBase = (baseName || 'narrative_fake_ig_backup')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_');

    const payload =
      scope === 'active'
        ? {
            app: 'Narrative Studio — Fake IG',
            version: 6,
            exportedAt: new Date().toISOString(),
            exportScope: 'single_profile',
            activeProfileId: activeProfile.id,
            profiles: [activeProfile],
          }
        : {
            app: 'Narrative Studio — Fake IG',
            version: 6,
            exportedAt: new Date().toISOString(),
            exportScope: 'full_workspace',
            activeProfileId: workspace.activeProfileId,
            profiles: workspace.profiles,
          };

    const fileName =
      scope === 'active'
        ? `${cleanBase}_${(activeProfile.profile.username || 'profil').replace(
            /[^a-zA-Z0-9_-]/g,
            '_'
          )}.json`
        : `${cleanBase}_semua_${workspace.profiles.length}_profil.json`;

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    setDriveStatusMessage({
      text: `File backup "${fileName}" berhasil diunduh ke perangkat Anda.`,
    });
  };

  // Full Drive asset hydration across Avatar, Highlights, Feeds, Reels, Tagged
  const applyImportedJson = async (
    jsonText: string,
    fileName: string,
    mode: 'merge' | 'replace',
    driveTokenForHydration?: string | null
  ) => {
    try {
      const parsed = JSON.parse(jsonText) as
        | { profiles?: Record<string, unknown>[] }
        | Record<string, unknown>[]
        | Record<string, unknown>;

      let incomingRaw: Record<string, unknown>[] = [];
      if (Array.isArray(parsed)) {
        incomingRaw = parsed;
      } else if (parsed && Array.isArray((parsed as { profiles?: unknown[] }).profiles)) {
        incomingRaw = (parsed as { profiles: Record<string, unknown>[] }).profiles;
      } else if (parsed && typeof parsed === 'object' && 'profile' in parsed) {
        incomingRaw = [parsed as Record<string, unknown>];
      } else {
        setDriveStatusMessage({
          text: 'Format file JSON tidak dikenali sebagai data Narrative Studio — Fake IG.',
          isError: true,
        });
        return;
      }

      if (incomingRaw.length === 0) {
        setDriveStatusMessage({
          text: 'File JSON tersebut tidak berisi data profil.',
          isError: true,
        });
        return;
      }

      const normalizedList = incomingRaw.map((item) => {
        const norm = normalizeProfileObject(item);
        norm.id = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        return norm;
      });

      if (driveTokenForHydration) {
        for (const prof of normalizedList) {
          if (
            prof.profile.avatarDriveFileId &&
            !prof.profile.avatar.startsWith('data:image/webp')
          ) {
            try {
              prof.profile.avatar = await fetchDriveAssetAsDataUrl(
                driveTokenForHydration,
                prof.profile.avatarDriveFileId
              );
            } catch {}
          }

          for (const hl of prof.highlightsConfig.items) {
            if (hl.driveFileId && !hl.img.startsWith('data:image/webp')) {
              try {
                hl.img = await fetchDriveAssetAsDataUrl(
                  driveTokenForHydration,
                  hl.driveFileId
                );
              } catch {}
            }
          }

          for (const fd of prof.feeds) {
            if (fd.driveFileId && !fd.img.startsWith('data:image/webp')) {
              try {
                fd.img = await fetchDriveAssetAsDataUrl(
                  driveTokenForHydration,
                  fd.driveFileId
                );
              } catch {}
            }
          }

          for (const rl of prof.reels) {
            if (rl.driveFileId && !rl.img.startsWith('data:image/webp')) {
              try {
                rl.img = await fetchDriveAssetAsDataUrl(
                  driveTokenForHydration,
                  rl.driveFileId
                );
              } catch {}
            }
          }

          for (const tg of prof.tagged) {
            if (tg.driveFileId && !tg.img.startsWith('data:image/webp')) {
              try {
                tg.img = await fetchDriveAssetAsDataUrl(
                  driveTokenForHydration,
                  tg.driveFileId
                );
              } catch {}
            }
          }
        }
      }

      setWorkspace((prev) => {
        if (mode === 'replace') {
          return {
            activeProfileId: normalizedList[0].id,
            profiles: normalizedList,
          };
        }
        const lastAdded = normalizedList[normalizedList.length - 1];
        return {
          activeProfileId: lastAdded.id,
          profiles: [...prev.profiles, ...normalizedList],
        };
      });

      setDriveStatusMessage({
        text: `Berhasil memuat "${fileName}" (${normalizedList.length} profil).`,
      });
    } catch {
      setDriveStatusMessage({
        text: 'File JSON rusak atau tidak valid.',
        isError: true,
      });
    }
  };

  // Google Drive Save / Overwrite / Load / Batch WebP Sync
  const executeSaveBackupToDrive = async (fileName: string, existingFileId?: string) => {
    const token = getCachedDriveToken();
    if (!token) {
      setDriveStatusMessage({
        text: 'Silakan login dengan Google terlebih dahulu.',
        isError: true,
      });
      return;
    }

    setIsDriveLoading(true);
    try {
      const payload = {
        app: 'Narrative Studio — Fake IG',
        version: 6,
        exportedAt: new Date().toISOString(),
        activeProfileId: workspace.activeProfileId,
        profiles: workspace.profiles,
      };
      const cleanName = (fileName || 'narrative_fake_ig_backup')
        .trim()
        .replace(/[^a-zA-Z0-9_.-]/g, '_');
      const saved = await saveWorkspaceBackupToDrive(
        token,
        cleanName,
        JSON.stringify(payload, null, 2),
        existingFileId
      );
      setDriveStatusMessage({
        text: `Backup "${saved.name}" tersimpan di Drive/Backups.`,
      });
      await refreshDriveFiles(token);
    } catch (err) {
      setDriveStatusMessage({
        text: err instanceof Error ? err.message : 'Gagal menyimpan backup ke Drive',
        isError: true,
      });
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleRequestSaveBackupToDrive = (fileName: string, existingFileId?: string) => {
    if (existingFileId) {
      setPendingConfirm({ type: 'overwrite_drive', fileName, fileId: existingFileId });
      return;
    }
    void executeSaveBackupToDrive(fileName);
  };

  const handleUploadAllWebpAssetsToDrive = async () => {
    const token = getCachedDriveToken();
    if (!token) return;
    setIsDriveLoading(true);
    try {
      const handle = (activeProfile.profile.username || 'profil')
        .replace(/[^a-z0-9]/gi, '_')
        .toLowerCase();

      let uploadedCount = 0;

      const ensureWebpBlob = async (dataUrl: string): Promise<Blob> => {
        if (dataUrl.startsWith('data:image/webp')) {
          return dataUrlToBlob(dataUrl);
        }
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = async () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width || 300;
            canvas.height = img.height || 300;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Canvas error'));
            ctx.drawImage(img, 0, 0);
            const res = await encodeCanvasToWebp(canvas, 0.82);
            resolve(res.blob);
          };
          img.onerror = () => reject(new Error('Gagal membaca gambar'));
          img.src = dataUrl;
        });
      };

      const nextProfile: IGProfileState = JSON.parse(JSON.stringify(activeProfile));

      if (!nextProfile.profile.avatarDriveFileId && nextProfile.profile.avatar) {
        const blob = await ensureWebpBlob(nextProfile.profile.avatar);
        const up = await uploadWebpAssetToDrive(
          token,
          blob,
          `${handle}_avatar.webp`,
          'Photo Profile'
        );
        nextProfile.profile.avatarDriveFileId = up.fileId;
        uploadedCount++;
      }

      for (let i = 0; i < nextProfile.highlightsConfig.items.length; i++) {
        const hl = nextProfile.highlightsConfig.items[i];
        if (!hl.driveFileId && hl.img) {
          const blob = await ensureWebpBlob(hl.img);
          const up = await uploadWebpAssetToDrive(
            token,
            blob,
            `${handle}_hl_${i + 1}.webp`,
            'Highlights'
          );
          hl.driveFileId = up.fileId;
          uploadedCount++;
        }
      }

      for (let i = 0; i < nextProfile.feeds.length; i++) {
        const fd = nextProfile.feeds[i];
        if (!fd.driveFileId && fd.img) {
          const blob = await ensureWebpBlob(fd.img);
          const up = await uploadWebpAssetToDrive(
            token,
            blob,
            `${handle}_feed_${i + 1}.webp`,
            'Feeds'
          );
          fd.driveFileId = up.fileId;
          uploadedCount++;
        }
      }

      for (let i = 0; i < nextProfile.reels.length; i++) {
        const rl = nextProfile.reels[i];
        if (!rl.driveFileId && rl.img) {
          const blob = await ensureWebpBlob(rl.img);
          const up = await uploadWebpAssetToDrive(
            token,
            blob,
            `${handle}_reel_${i + 1}.webp`,
            'Reels'
          );
          rl.driveFileId = up.fileId;
          uploadedCount++;
        }
      }

      for (let i = 0; i < nextProfile.tagged.length; i++) {
        const tg = nextProfile.tagged[i];
        if (!tg.driveFileId && tg.img) {
          const blob = await ensureWebpBlob(tg.img);
          const up = await uploadWebpAssetToDrive(
            token,
            blob,
            `${handle}_tagged_${i + 1}.webp`,
            'Tagged'
          );
          tg.driveFileId = up.fileId;
          uploadedCount++;
        }
      }

      updateActiveProfile(() => nextProfile);
      await refreshDriveFiles(token);
      setAssetPickerRefresh((n) => n + 1);
      setDriveStatusMessage({
        text:
          uploadedCount > 0
            ? `${uploadedCount} aset WebP berhasil disinkronkan ke subfolder Drive.`
            : 'Semua foto profil aktif sudah tersimpan di Google Drive.',
      });
    } catch (err) {
      setDriveStatusMessage({
        text: err instanceof Error ? err.message : 'Gagal menyinkronkan aset WebP',
        isError: true,
      });
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleLoadBackupFromDrive = async (
    file: DriveBackupFile,
    mode: 'merge' | 'replace'
  ) => {
    const token = getCachedDriveToken();
    if (!token) return;
    setIsDriveLoading(true);
    try {
      const jsonText = await loadDriveBackupText(token, file.id);
      await applyImportedJson(jsonText, file.name, mode, token);
    } catch (err) {
      setDriveStatusMessage({
        text: err instanceof Error ? err.message : 'Gagal memuat file dari Google Drive',
        isError: true,
      });
    } finally {
      setIsDriveLoading(false);
    }
  };

  // Confirmation modal executor
  const handleConfirmAction = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    try {
      if (pendingConfirm.type === 'reset') {
        executeResetDefault();
      } else if (pendingConfirm.type === 'delete_profile') {
        executeDeleteActiveProfile();
      } else if (pendingConfirm.type === 'overwrite_drive') {
        await executeSaveBackupToDrive(pendingConfirm.fileName, pendingConfirm.fileId);
      } else if (pendingConfirm.type === 'delete_drive_backup') {
        const token = getCachedDriveToken();
        if (token) {
          await deleteDriveFile(token, pendingConfirm.file.id);
          setDriveStatusMessage({
            text: `File "${pendingConfirm.file.name}" telah dihapus dari Google Drive.`,
          });
          await refreshDriveFiles(token);
        }
      } else if (pendingConfirm.type === 'delete_drive_asset') {
        const token = getCachedDriveToken();
        if (token) {
          await deleteDriveFile(token, pendingConfirm.asset.id);
          setDriveStatusMessage({
            text: `Aset "${pendingConfirm.asset.name}" telah dihapus dari Google Drive.`,
          });
          setAssetPickerRefresh((n) => n + 1);
          await refreshDriveFiles(token);
        }
      }
    } finally {
      setConfirmBusy(false);
      setPendingConfirm(null);
    }
  };

  const confirmDialogProps = (() => {
    if (!pendingConfirm) {
      return {
        open: false,
        title: '',
        description: '',
        confirmLabel: 'Lanjutkan',
        destructive: false,
      };
    }
    if (pendingConfirm.type === 'reset') {
      return {
        open: true,
        title: 'Reset ke Pengaturan Awal?',
        description:
          'Semua perubahan profil yang tersimpan di browser akan dikembalikan ke profil awal Narrative.',
        confirmLabel: 'Ya, Reset Semua',
        destructive: true,
      };
    }
    if (pendingConfirm.type === 'delete_profile') {
      return {
        open: true,
        title: 'Hapus Profil Aktif?',
        description: `Profil @${
          activeProfile.profile.username || 'ini'
        } akan dihapus dari lembar kerja saat ini.`,
        confirmLabel: 'Hapus Profil',
        destructive: true,
      };
    }
    if (pendingConfirm.type === 'overwrite_drive') {
      return {
        open: true,
        title: 'Timpa File Backup di Google Drive?',
        description: `File "${pendingConfirm.fileName}" di Google Drive akan diperbarui dan ditimpa dengan data terbaru.`,
        confirmLabel: 'Timpa Backup',
        destructive: false,
      };
    }
    if (pendingConfirm.type === 'delete_drive_asset') {
      return {
        open: true,
        title: 'Hapus Aset dari Google Drive?',
        description: `Aset gambar "${pendingConfirm.asset.name}" akan dihapus permanen dari Google Drive Anda.`,
        confirmLabel: 'Hapus Permanen',
        destructive: true,
      };
    }
    return {
      open: true,
      title: 'Hapus Backup dari Google Drive?',
      description: `File "${pendingConfirm.file.name}" akan dihapus permanen dari Google Drive Anda.`,
      confirmLabel: 'Hapus Permanen',
      destructive: true,
    };
  })();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* EMPTY TOP MENU: ONLY APP TITLE + SIGN IN WITH GOOGLE */}
      <header className="relative lg:sticky lg:top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleSelectCategory('profil');
              setMobileView('edit');
            }}
            className="font-[family-name:var(--font-jakarta)] text-sm sm:text-lg font-bold tracking-tight text-slate-900 truncate min-w-0"
          >
            Narrative Studio — Fake IG
          </a>

          <GoogleSignInButton
            user={googleUser}
            hasToken={hasDriveToken}
            isSigningIn={isSigningIn}
            onSignIn={handleGoogleSignIn}
            onSignOut={handleGoogleSignOut}
          />
        </div>
      </header>

      {/* WORKSPACE TOOLBAR (Profile Switcher + Desktop Controls) */}
      <WorkspaceToolbar
        profiles={workspace.profiles}
        activeProfileId={activeProfile.id}
        profileTheme={activeProfile.profileTheme}
        isRendering={isRendering}
        saveStatusText={saveStatusText}
        onSelectProfile={(id) =>
          setWorkspace((prev) => ({ ...prev, activeProfileId: id }))
        }
        onCreateNewProfile={handleCreateNewProfile}
        onDuplicateProfile={handleDuplicateProfile}
        onRequestDeleteProfile={() => setPendingConfirm({ type: 'delete_profile' })}
        onChangeTheme={(theme) =>
          updateActiveProfile((p) => ({ ...p, profileTheme: theme }))
        }
        onRequestReset={() => setPendingConfirm({ type: 'reset' })}
        onExportImage={handleExportImage}
      />

      {/* MAIN WORKSPACE */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: 4-CATEGORY EDITOR */}
        <section
          className={`lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col ${
            mobileView === 'edit' ? 'block' : 'hidden lg:flex'
          }`}
        >
          {/* 4 Main Category Tabs */}
          <div
            className="grid grid-cols-4 border-b border-slate-200 bg-slate-50/80"
            role="tablist"
            aria-label="Kategori Editor"
          >
            {EDITOR_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`min-h-[48px] px-2 sm:px-3 py-2.5 text-xs font-semibold transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 border-b-2 ${
                    isActive
                      ? 'bg-white text-slate-900 border-blue-600'
                      : 'text-slate-500 border-transparent hover:text-slate-800 hover:bg-white/60'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <span className="sm:hidden text-[11px] leading-tight">
                    {cat.shortLabel}
                  </span>
                  <span className="hidden sm:inline whitespace-nowrap">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Editor Panel Body */}
          <div className="p-4 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* CATEGORY 1: PROFIL & HIGHLIGHTS */}
                {activeCategory === 'profil' && (
                  <div className="space-y-6">
                    <ProfileBioEditor
                      profileState={activeProfile}
                      isGoogleConnected={isGoogleConnected}
                      onUpdateProfile={(patch) =>
                        updateActiveProfile((p) => ({
                          ...p,
                          profile: { ...p.profile, ...patch },
                        }))
                      }
                      onToggleAutoSyncPosts={(checked) =>
                        updateActiveProfile((p) => ({
                          ...p,
                          autoSyncPosts: checked,
                          profile: {
                            ...p.profile,
                            postsCount: checked
                              ? String(p.feeds.length)
                              : p.profile.postsCount,
                          },
                        }))
                      }
                      onTriggerAvatarUpload={() => triggerCropUpload('avatar', 0)}
                      onOpenAvatarDrivePicker={() => openDriveAssetPicker('avatar', 0)}
                      onResetAvatar={() =>
                        updateActiveProfile((p) => ({
                          ...p,
                          profile: {
                            ...p.profile,
                            avatar: createSolidPlaceholderDataUrl(240, 240, '#CBD5E1'),
                            avatarDriveFileId: undefined,
                          },
                        }))
                      }
                    />

                    <div ref={highlightsSectionRef} className="scroll-mt-20">
                      <HighlightsEditor
                        profileState={activeProfile}
                        isGoogleConnected={isGoogleConnected}
                        onToggleShow={(show) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            highlightsConfig: { ...p.highlightsConfig, show },
                          }))
                        }
                        onChangeCount={(count) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            highlightsConfig: { ...p.highlightsConfig, count },
                          }))
                        }
                        onUpdateItem={(idx, patch) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            highlightsConfig: {
                              ...p.highlightsConfig,
                              items: p.highlightsConfig.items.map((item, i) =>
                                i === idx ? { ...item, ...patch } : item
                              ),
                            },
                          }))
                        }
                        onTriggerUpload={(idx) => triggerCropUpload('highlight', idx)}
                        onOpenDrivePicker={(idx) => openDriveAssetPicker('highlight', idx)}
                        onResetItem={(idx) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            highlightsConfig: {
                              ...p.highlightsConfig,
                              items: p.highlightsConfig.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      img: createSolidPlaceholderDataUrl(
                                        180,
                                        180,
                                        PLAIN_COLORS[idx % PLAIN_COLORS.length]
                                      ),
                                      driveFileId: undefined,
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                )}

                {/* CATEGORY 2: KONTEN (FEEDS | REELS | TAGGED) */}
                {activeCategory === 'konten' && (
                  <div className="space-y-5">
                    <div
                      className="grid grid-cols-3 bg-slate-100 p-1 rounded-xl border border-slate-200"
                      role="tablist"
                      aria-label="Jenis Konten"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectContentSubTab('feeds')}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          contentSubTab === 'feeds'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Grid3X3 className="w-3.5 h-3.5" />
                        <span>Feeds</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectContentSubTab('reels')}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          contentSubTab === 'reels'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>Reels</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectContentSubTab('tagged')}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          contentSubTab === 'tagged'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <UserSquare2 className="w-3.5 h-3.5" />
                        <span>Tagged</span>
                      </button>
                    </div>

                    {contentSubTab === 'feeds' && (
                      <FeedsEditor
                        profileState={activeProfile}
                        isGoogleConnected={isGoogleConnected}
                        onAddFeed={() =>
                          updateActiveProfile((p) => {
                            if (p.feeds.length >= MAX_MEDIA_ITEMS) return p;
                            return {
                              ...p,
                              activePreviewTab: 'feeds',
                              feeds: [
                                ...p.feeds,
                                createFeedItem(p.feeds.length, p.feedGridRatio),
                              ],
                            };
                          })
                        }
                        onRemoveFeed={(idx) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            feeds: p.feeds.filter((_, i) => i !== idx),
                          }))
                        }
                        onSetFeedCount={(targetCount) =>
                          updateActiveProfile((p) => {
                            const count = Math.max(
                              0,
                              Math.min(MAX_MEDIA_ITEMS, targetCount)
                            );
                            const next = [...p.feeds];
                            while (next.length < count) {
                              next.push(createFeedItem(next.length, p.feedGridRatio));
                            }
                            return {
                              ...p,
                              activePreviewTab: 'feeds',
                              feeds: next.slice(0, count),
                            };
                          })
                        }
                        onUpdateFeed={(idx, patch) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            feeds: p.feeds.map((item, i) =>
                              i === idx ? { ...item, ...patch } : item
                            ),
                          }))
                        }
                        onChangeGridRatio={(ratio) =>
                          updateActiveProfile((p) => ({ ...p, feedGridRatio: ratio }))
                        }
                        onToggleGlobalViews={(showFeedViews) =>
                          updateActiveProfile((p) => ({ ...p, showFeedViews }))
                        }
                        onToggleAutoSyncPosts={(autoSyncPosts) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            autoSyncPosts,
                            profile: {
                              ...p.profile,
                              postsCount: autoSyncPosts
                                ? String(p.feeds.length)
                                : p.profile.postsCount,
                            },
                          }))
                        }
                        onResetAllBlank={() =>
                          updateActiveProfile((p) => ({
                            ...p,
                            feeds: p.feeds.map((f, idx) => ({
                              ...f,
                              img: createSolidPlaceholderDataUrl(
                                320,
                                f.aspectRatio === '1:1' ? 320 : 400,
                                PLAIN_COLORS[idx % PLAIN_COLORS.length]
                              ),
                              driveFileId: undefined,
                            })),
                          }))
                        }
                        onTriggerUpload={(idx) => triggerCropUpload('feed', idx)}
                        onOpenDrivePicker={(idx) => openDriveAssetPicker('feed', idx)}
                      />
                    )}

                    {contentSubTab === 'reels' && (
                      <ReelsEditor
                        profileState={activeProfile}
                        isGoogleConnected={isGoogleConnected}
                        onAddReel={() =>
                          updateActiveProfile((p) => {
                            if (p.reels.length >= MAX_MEDIA_ITEMS) return p;
                            return {
                              ...p,
                              activePreviewTab: 'reels',
                              reels: [...p.reels, createReelItem(p.reels.length)],
                            };
                          })
                        }
                        onRemoveReel={(idx) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            reels: p.reels.filter((_, i) => i !== idx),
                          }))
                        }
                        onSetReelCount={(targetCount) =>
                          updateActiveProfile((p) => {
                            const count = Math.max(
                              0,
                              Math.min(MAX_MEDIA_ITEMS, targetCount)
                            );
                            const next = [...p.reels];
                            while (next.length < count) {
                              next.push(createReelItem(next.length));
                            }
                            return {
                              ...p,
                              activePreviewTab: 'reels',
                              reels: next.slice(0, count),
                            };
                          })
                        }
                        onUpdateReelViews={(idx, views) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            reels: p.reels.map((item, i) =>
                              i === idx ? { ...item, views } : item
                            ),
                          }))
                        }
                        onTriggerUpload={(idx) => triggerCropUpload('reel', idx)}
                        onOpenDrivePicker={(idx) => openDriveAssetPicker('reel', idx)}
                        onSwitchToPreview={() => {
                          updateActiveProfile((p) => ({ ...p, activePreviewTab: 'reels' }));
                          setMobileView('preview');
                        }}
                      />
                    )}

                    {contentSubTab === 'tagged' && (
                      <TaggedEditor
                        profileState={activeProfile}
                        isGoogleConnected={isGoogleConnected}
                        onAddTagged={() =>
                          updateActiveProfile((p) => {
                            if (p.tagged.length >= MAX_MEDIA_ITEMS) return p;
                            return {
                              ...p,
                              activePreviewTab: 'tagged',
                              tagged: [
                                ...p.tagged,
                                createTaggedItem(p.tagged.length, p.taggedGridRatio),
                              ],
                            };
                          })
                        }
                        onRemoveTagged={(idx) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            tagged: p.tagged.filter((_, i) => i !== idx),
                          }))
                        }
                        onSetTaggedCount={(targetCount) =>
                          updateActiveProfile((p) => {
                            const count = Math.max(
                              0,
                              Math.min(MAX_MEDIA_ITEMS, targetCount)
                            );
                            const next = [...p.tagged];
                            while (next.length < count) {
                              next.push(createTaggedItem(next.length, p.taggedGridRatio));
                            }
                            return {
                              ...p,
                              activePreviewTab: 'tagged',
                              tagged: next.slice(0, count),
                            };
                          })
                        }
                        onChangeGridRatio={(ratio) =>
                          updateActiveProfile((p) => ({ ...p, taggedGridRatio: ratio }))
                        }
                        onResetSingleTagged={(idx) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            tagged: p.tagged.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    img: createSolidPlaceholderDataUrl(
                                      320,
                                      item.aspectRatio === '1:1' ? 320 : 400,
                                      PLAIN_COLORS[(idx + 6) % PLAIN_COLORS.length]
                                    ),
                                    driveFileId: undefined,
                                  }
                                : item
                            ),
                          }))
                        }
                        onTriggerUpload={(idx) => triggerCropUpload('tagged', idx)}
                        onOpenDrivePicker={(idx) => openDriveAssetPicker('tagged', idx)}
                        onSwitchToPreview={() => {
                          updateActiveProfile((p) => ({
                            ...p,
                            activePreviewTab: 'tagged',
                          }));
                          setMobileView('preview');
                        }}
                      />
                    )}
                  </div>
                )}

                {/* CATEGORY 3: TAMPILAN */}
                {activeCategory === 'tampilan' && (
                  <PhoneAppearanceEditor
                    profileState={activeProfile}
                    onUpdateFont={(fontClass) =>
                      updateActiveProfile((p) => ({ ...p, fontClass }))
                    }
                    onUpdateTheme={(profileTheme) =>
                      updateActiveProfile((p) => ({ ...p, profileTheme }))
                    }
                    onUpdatePhone={(patch) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        phone: { ...p.phone, ...patch },
                      }))
                    }
                  />
                )}

                {/* CATEGORY 4: SIMPAN & EMBED */}
                {activeCategory === 'simpan' && (
                  <div className="space-y-5">
                    <div
                      className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl border border-slate-200"
                      role="tablist"
                      aria-label="Simpan dan Embed"
                    >
                      <button
                        type="button"
                        onClick={() => setSaveSubTab('drive')}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          saveSubTab === 'drive'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <HardDrive className="w-3.5 h-3.5" />
                        <span>Simpan &amp; Drive</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSaveSubTab('embed')}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          saveSubTab === 'embed'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Embed HTML</span>
                      </button>
                    </div>

                    {saveSubTab === 'drive' && (
                      <SaveLoadDriveEditor
                        workspace={workspace}
                        storageBytes={storageBytes}
                        googleUser={googleUser}
                        hasDriveToken={hasDriveToken}
                        isSigningIn={isSigningIn}
                        driveBackups={driveBackups}
                        driveAssetsCount={driveAssetsCount}
                        isDriveLoading={isDriveLoading}
                        driveStatusMessage={driveStatusMessage}
                        onSignIn={handleGoogleSignIn}
                        onSignOut={handleGoogleSignOut}
                        onExportLocalJson={handleExportLocalJson}
                        onImportLocalJson={(txt, fname, mode) =>
                          void applyImportedJson(txt, fname, mode)
                        }
                        onRefreshDriveFiles={() => void refreshDriveFiles()}
                        onSaveBackupToDrive={handleRequestSaveBackupToDrive}
                        onUploadAllWebpAssetsToDrive={() =>
                          void handleUploadAllWebpAssetsToDrive()
                        }
                        onOpenAssetGallery={() => openDriveAssetPicker()}
                        onLoadBackupFromDrive={(file, mode) =>
                          void handleLoadBackupFromDrive(file, mode)
                        }
                        onRequestDeleteDriveFile={(file) =>
                          setPendingConfirm({ type: 'delete_drive_backup', file })
                        }
                        onRequestResetBrowser={() => setPendingConfirm({ type: 'reset' })}
                      />
                    )}

                    {saveSubTab === 'embed' && (
                      <EmbedHtmlEditor
                        profileState={activeProfile}
                        onOpenPreview={(html) => setEmbedPreviewHtml(html)}
                      />
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* RIGHT PANEL: STICKY CLEAN PREVIEW (Always mounted off-screen when mobile is on Edit so PNG/JPG export works anytime) */}
        <aside
          className={`lg:col-span-5 lg:sticky lg:top-20 ${
            mobileView === 'preview'
              ? 'block'
              : 'max-lg:fixed max-lg:w-[375px] max-lg:-left-[9999px] max-lg:top-0 max-lg:pointer-events-none'
          }`}
        >
          <PhonePreview
            profileState={activeProfile}
            captureAreaRef={captureAreaRef}
            scrollContainerRef={scrollContainerRef}
            scrollContentRef={scrollContentRef}
            onSwitchPreviewTab={(tab: PreviewTab) =>
              updateActiveProfile((p) => ({ ...p, activePreviewTab: tab }))
            }
            onEditSection={handleEditFromPreview}
          />
        </aside>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <MobileBottomBar
        mobileView={mobileView}
        onChangeView={setMobileView}
        onOpenExportSheet={() => setMobileExportOpen(true)}
      />

      {/* MOBILE EXPORT SHEET */}
      <MobileExportSheet
        open={mobileExportOpen}
        profileTheme={activeProfile.profileTheme}
        isRendering={isRendering}
        onClose={() => setMobileExportOpen(false)}
        onExportImage={handleExportImage}
        onChangeTheme={(theme) =>
          updateActiveProfile((p) => ({ ...p, profileTheme: theme }))
        }
        onRequestReset={() => setPendingConfirm({ type: 'reset' })}
      />

      {/* Hidden File Input for Images */}
      <input
        ref={hiddenImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageFilePicked}
      />

      {/* Instagram Cropper Modal */}
      <CropperModal
        key={
          cropRequest && cropImageEl
            ? `${cropRequest.targetType}-${cropRequest.targetIndex}-${cropImageEl.width}x${cropImageEl.height}`
            : 'cropper-closed'
        }
        open={Boolean(cropRequest && cropImageEl)}
        targetType={cropRequest?.targetType || null}
        imageElement={cropImageEl}
        initialAspectRatio={getInitialCropRatio()}
        isGoogleConnected={isGoogleConnected}
        onCancel={() => {
          setCropRequest(null);
          setCropImageEl(null);
        }}
        onConfirm={handleConfirmCrop}
      />

      {/* Drive Asset Picker & Browser Modal */}
      <DriveAssetPickerModal
        key={
          assetPickerOpen
            ? `picker-${assetPickContext?.defaultCategory || 'Semua'}`
            : 'picker-closed'
        }
        open={assetPickerOpen}
        pickContext={assetPickContext}
        refreshTrigger={assetPickerRefresh}
        onClose={() => setAssetPickerOpen(false)}
        onUseDirect={handleUseDriveAssetDirect}
        onUseWithCrop={handleUseDriveAssetWithCrop}
        onRequestDeleteAsset={(asset) =>
          setPendingConfirm({ type: 'delete_drive_asset', asset })
        }
      />

      {/* Rendered PNG / JPG Modal */}
      <RenderResultModal
        result={renderResult}
        onClose={() => setRenderResult(null)}
      />

      {/* Live Standalone Embed Preview Modal */}
      <EmbedPreviewModal
        htmlCode={embedPreviewHtml}
        onClose={() => setEmbedPreviewHtml(null)}
      />

      {/* Destructive Action Confirmation Modal */}
      <ConfirmModal
        open={confirmDialogProps.open}
        title={confirmDialogProps.title}
        description={confirmDialogProps.description}
        confirmLabel={confirmDialogProps.confirmLabel}
        destructive={confirmDialogProps.destructive}
        busy={confirmBusy}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}
