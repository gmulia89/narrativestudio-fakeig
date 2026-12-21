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
  SquareStack,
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
  StudioMode,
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
  MAX_POST_SLIDES,
  normalizeProfileObject,
  parseImportedJsonToProfiles,
  PLAIN_COLORS,
  reorderArray,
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
import ProfileBankModal from '@/components/ProfileBankModal';
import PhonePreview, { type PreviewEditSection } from '@/components/PhonePreview';
import PostPreview, { type PostPreviewEditSection } from '@/components/PostPreview';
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
import PostIdentityEditor from '@/components/editors/PostIdentityEditor';
import PostContentEditor from '@/components/editors/PostContentEditor';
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
  | { type: 'delete_profile'; profileId: string }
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

  // Studio mode switcher (Fake Profile vs Fake Post) + shared Profile Bank modal
  const [studioMode, setStudioMode] = useState<StudioMode>('profile');
  const [profileBankOpen, setProfileBankOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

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
  const postCaptureAreaRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);
  const [isRendering, setIsRendering] = useState<ExportImageFormat | null>(null);
  const [renderResult, setRenderResult] = useState<RenderedImageResult | null>(null);

  // Embed live preview modal
  const [embedPreviewHtml, setEmbedPreviewHtml] = useState<string | null>(null);

  // Ref for smooth scrolling to Highlights or Viewer Avatar when clicked in preview
  const highlightsSectionRef = useRef<HTMLDivElement | null>(null);
  const viewerSectionRef = useRef<HTMLDivElement | null>(null);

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
      if (section === 'viewer_avatar') {
        setActiveCategory('profil');
        setTimeout(() => {
          viewerSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }, 180);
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

  const handleReorderFeeds = useCallback(
    (fromIndex: number, toIndex: number) => {
      updateActiveProfile((p) => ({
        ...p,
        feeds: reorderArray(p.feeds, fromIndex, toIndex),
      }));
    },
    [updateActiveProfile]
  );

  const handleEditPostFromPreview = useCallback((section: PostPreviewEditSection) => {
    setMobileView('edit');
    if (section === 'statusbar') {
      setActiveCategory('tampilan');
    } else if (section === 'post_header') {
      setActiveCategory('profil');
    } else {
      setActiveCategory('konten');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Multi-profile actions (Shared Profile Bank)
  const handleSelectProfile = (id: string) => {
    setWorkspace((prev) => ({ ...prev, activeProfileId: id }));
    setActiveSlideIndex(0);
  };

  const handleCreateNewProfile = (username?: string, displayName?: string) => {
    const blank = getBlankProfileState(workspace.profiles.length + 1);
    if (username) {
      blank.profile.username = username.replace(/^@+/, '');
    }
    if (displayName) {
      blank.profile.displayName = displayName;
    }
    setWorkspace((prev) => ({
      activeProfileId: blank.id,
      profiles: [...prev.profiles, blank],
    }));
    setActiveSlideIndex(0);
    setActiveCategory('profil');
  };

  const handleUpdateProfileIdentityById = (
    id: string,
    patch: { username?: string; displayName?: string }
  ) => {
    setWorkspace((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === id ? { ...p, profile: { ...p.profile, ...patch } } : p
      ),
    }));
  };

  const handleDuplicateProfileById = (id: string) => {
    const target = workspace.profiles.find((p) => p.id === id);
    if (!target) return;
    const cloned: IGProfileState = JSON.parse(JSON.stringify(target));
    cloned.id = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    cloned.profile.username = `${cloned.profile.username || 'user'}_copy`;
    cloned.profile.displayName = `${cloned.profile.displayName || 'Profil'} (Copy)`;
    setWorkspace((prev) => ({
      activeProfileId: cloned.id,
      profiles: [...prev.profiles, cloned],
    }));
    setActiveSlideIndex(0);
  };

  const executeDeleteProfileById = (profileId: string) => {
    if (workspace.profiles.length <= 1) return;
    setWorkspace((prev) => {
      const idx = prev.profiles.findIndex((p) => p.id === profileId);
      const nextProfiles = prev.profiles.filter((p) => p.id !== profileId);
      const nextActiveId =
        prev.activeProfileId === profileId
          ? (nextProfiles[Math.max(0, idx - 1)] || nextProfiles[0]).id
          : prev.activeProfileId;
      return {
        activeProfileId: nextActiveId,
        profiles: nextProfiles,
      };
    });
    setActiveSlideIndex(0);
  };

  const executeResetDefault = () => {
    try {
      localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    } catch {}
    const def = getDefaultProfileState();
    setWorkspace({ activeProfileId: def.id, profiles: [def] });
    setActiveSlideIndex(0);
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
        if (targetType === 'viewer_avatar') {
          return {
            ...prev,
            profile: {
              ...prev.profile,
              viewerAvatar: dataUrl,
              viewerAvatarDriveFileId: driveFileId,
              viewerProfileId: undefined,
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
        if (targetType === 'post') {
          const nextRatio = aspectRatio || prev.post.aspectRatio || '4:5';
          const currentPhotos = prev.post.photos || [];
          let nextPhotos = currentPhotos;
          if (targetIndex < currentPhotos.length) {
            nextPhotos = currentPhotos.map((item, idx) =>
              idx === targetIndex
                ? { ...item, img: dataUrl, aspectRatio: nextRatio, driveFileId }
                : item
            );
          } else if (currentPhotos.length < MAX_POST_SLIDES) {
            nextPhotos = [
              ...currentPhotos,
              {
                id: `post_slide_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                img: dataUrl,
                aspectRatio: nextRatio,
                driveFileId,
              },
            ];
          }
          return {
            ...prev,
            post: {
              ...prev.post,
              aspectRatio: aspectRatio ? nextRatio : prev.post.aspectRatio,
              photos: nextPhotos,
            },
          };
        }
        return prev;
      });
      if (targetType === 'post') {
        setActiveSlideIndex(Math.min(targetIndex, MAX_POST_SLIDES - 1));
      }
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
    if (cropRequest.targetType === 'post') {
      return activeProfile.post.aspectRatio || '4:5';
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
      targetType === 'feed' || targetType === 'tagged' || targetType === 'post'
        ? output.aspectRatio
        : undefined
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
    if (studioMode === 'post') {
      const postCaptureArea = postCaptureAreaRef.current;
      if (!postCaptureArea) return;

      setIsRendering(format);
      try {
        const rendered = await renderPhoneViewportImage({
          captureArea: postCaptureArea,
          theme: activeProfile.profileTheme,
          username: activeProfile.profile.username,
          format,
          filePrefix: 'ig_post',
          fixedHeight: 'auto',
        });

        setRenderResult(rendered);

        const link = document.createElement('a');
        link.download = rendered.fileName;
        link.href = rendered.dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (err) {
        console.error('Render post gagal:', err);
      } finally {
        setIsRendering(null);
      }
      return;
    }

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
        filePrefix: 'ig_profile',
        fixedHeight: 790,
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

  // Full Drive asset hydration across Avatar, Highlights, Feeds, Reels, Tagged & Posts
  const applyImportedJson = async (
    jsonText: string,
    fileName: string,
    mode: 'merge' | 'replace',
    driveTokenForHydration?: string | null
  ) => {
    try {
      const parsed: unknown = JSON.parse(jsonText);
      const normalizedList = parseImportedJsonToProfiles(parsed);

      if (!normalizedList) {
        setDriveStatusMessage({
          text: 'Format file JSON tidak dikenali sebagai data Narrative Studio — Fake IG.',
          isError: true,
        });
        return;
      }

      if (normalizedList.length === 0) {
        setDriveStatusMessage({
          text: 'File JSON tersebut tidak berisi data profil.',
          isError: true,
        });
        return;
      }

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

          if (
            prof.profile.viewerAvatarDriveFileId &&
            !prof.profile.viewerAvatar.startsWith('data:image/webp')
          ) {
            try {
              prof.profile.viewerAvatar = await fetchDriveAssetAsDataUrl(
                driveTokenForHydration,
                prof.profile.viewerAvatarDriveFileId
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

          for (const sl of prof.post.photos) {
            if (sl.driveFileId && !sl.img.startsWith('data:image/webp')) {
              try {
                sl.img = await fetchDriveAssetAsDataUrl(
                  driveTokenForHydration,
                  sl.driveFileId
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
      setActiveSlideIndex(0);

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

      if (
        !nextProfile.profile.viewerAvatarDriveFileId &&
        nextProfile.profile.viewerAvatar &&
        !nextProfile.profile.viewerAvatar.startsWith('data:image/svg+xml')
      ) {
        const blob = await ensureWebpBlob(nextProfile.profile.viewerAvatar);
        const up = await uploadWebpAssetToDrive(
          token,
          blob,
          `${handle}_viewer_avatar.webp`,
          'Photo Profile'
        );
        nextProfile.profile.viewerAvatarDriveFileId = up.fileId;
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

      for (let i = 0; i < nextProfile.post.photos.length; i++) {
        const sl = nextProfile.post.photos[i];
        if (!sl.driveFileId && sl.img) {
          const blob = await ensureWebpBlob(sl.img);
          const up = await uploadWebpAssetToDrive(
            token,
            blob,
            `${handle}_post_${i + 1}.webp`,
            'Posts'
          );
          sl.driveFileId = up.fileId;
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
        executeDeleteProfileById(pendingConfirm.profileId);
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
      const targetProf = workspace.profiles.find(
        (p) => p.id === pendingConfirm.profileId
      );
      return {
        open: true,
        title: 'Hapus Profil dari Bank Profil?',
        description: `Profil @${
          targetProf?.profile.username || 'ini'
        } beserta data postingannya akan dihapus dari lembar kerja saat ini.`,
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
    <div className="min-h-screen flex flex-col bg-[#F2F2F7] text-[#1C1C1E]">
      {/* TOP MENU: FROSTED CUPERTINO BAR */}
      <header className="relative lg:sticky lg:top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-black/[0.08]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleSelectCategory('profil');
              setMobileView('edit');
            }}
            className="font-[family-name:var(--font-jakarta)] text-xs sm:text-base lg:text-lg font-bold tracking-tight text-[#1C1C1E] truncate min-w-0"
          >
            <span className="sm:hidden">Narrative IG</span>
            <span className="hidden sm:inline">Narrative Studio — Fake IG</span>
          </a>

          {/* Mode Switcher: Cupertino Segmented Control */}
          <div
            className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px] shrink-0"
            role="tablist"
            aria-label="Pilih Mode Generator"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'profile'}
              onClick={() => setStudioMode('profile')}
              className={`min-h-[32px] px-2.5 sm:px-3.5 py-1 rounded-[8px] text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                studioMode === 'profile'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <UserIcon
                className={`w-3.5 h-3.5 shrink-0 ${
                  studioMode === 'profile' ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                }`}
              />
              <span className="sm:hidden">Profile</span>
              <span className="hidden sm:inline">Fake Profile</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'post'}
              onClick={() => setStudioMode('post')}
              className={`min-h-[32px] px-2.5 sm:px-3.5 py-1 rounded-[8px] text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                studioMode === 'post'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <SquareStack
                className={`w-3.5 h-3.5 shrink-0 ${
                  studioMode === 'post' ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                }`}
              />
              <span className="sm:hidden">Post</span>
              <span className="hidden sm:inline">Fake Post</span>
            </button>
          </div>

          <GoogleSignInButton
            user={googleUser}
            hasToken={hasDriveToken}
            isSigningIn={isSigningIn}
            onSignIn={handleGoogleSignIn}
            onSignOut={handleGoogleSignOut}
          />
        </div>
      </header>

      {/* WORKSPACE TOOLBAR (Shared Profile Bank Trigger + Desktop Controls) */}
      <WorkspaceToolbar
        profiles={workspace.profiles}
        activeProfile={activeProfile}
        profileTheme={activeProfile.profileTheme}
        isRendering={isRendering}
        saveStatusText={saveStatusText}
        onOpenProfileBank={() => setProfileBankOpen(true)}
        onCreateNewProfile={() => handleCreateNewProfile()}
        onOpenSaveTab={() => {
          handleSelectCategory('simpan');
          setSaveSubTab('drive');
          setMobileView('edit');
        }}
        onChangeTheme={(theme) =>
          updateActiveProfile((p) => ({ ...p, profileTheme: theme }))
        }
        onRequestReset={() => setPendingConfirm({ type: 'reset' })}
        onExportImage={handleExportImage}
      />

      {/* MAIN WORKSPACE */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: CUPERTINO GROUPED EDITOR CARD */}
        <section
          className={`lg:col-span-7 bg-white rounded-[24px] border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col ${
            mobileView === 'edit' ? 'block' : 'hidden lg:flex'
          }`}
        >
          {/* 4 Main Category Tabs */}
          <div
            className="grid grid-cols-4 border-b border-black/[0.06] bg-[#F2F2F7]/55"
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
                      ? 'bg-white text-[#1C1C1E] border-[#007AFF]'
                      : 'text-[#8E8E93] border-transparent hover:text-[#1C1C1E] hover:bg-white/60'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#007AFF]' : 'text-[#8E8E93]'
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
                {/* CATEGORY 1: PROFIL (Fake Profile vs Fake Post) */}
                {activeCategory === 'profil' && studioMode === 'profile' && (
                  <div className="space-y-6">
                    <ProfileBioEditor
                      profileState={activeProfile}
                      allProfiles={workspace.profiles}
                      isGoogleConnected={isGoogleConnected}
                      viewerSectionRef={viewerSectionRef}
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
                      onTriggerViewerAvatarUpload={() =>
                        triggerCropUpload('viewer_avatar', 0)
                      }
                      onOpenViewerAvatarDrivePicker={() =>
                        openDriveAssetPicker('viewer_avatar', 0)
                      }
                      onSelectViewerProfile={(sourceProfile) =>
                        updateActiveProfile((p) => ({
                          ...p,
                          profile: {
                            ...p.profile,
                            viewerAvatar: sourceProfile.profile.avatar,
                            viewerAvatarDriveFileId:
                              sourceProfile.profile.avatarDriveFileId,
                            viewerProfileId: sourceProfile.id,
                          },
                        }))
                      }
                      onResetViewerAvatar={() =>
                        updateActiveProfile((p) => ({
                          ...p,
                          profile: {
                            ...p.profile,
                            viewerAvatar: createSolidPlaceholderDataUrl(
                              240,
                              240,
                              '#CBD5E1'
                            ),
                            viewerAvatarDriveFileId: undefined,
                            viewerProfileId: undefined,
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

                {activeCategory === 'profil' && studioMode === 'post' && (
                  <PostIdentityEditor
                    profileState={activeProfile}
                    isGoogleConnected={isGoogleConnected}
                    onUpdateProfile={(patch) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        profile: { ...p.profile, ...patch },
                      }))
                    }
                    onUpdatePost={(patch) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        post: { ...p.post, ...patch },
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
                )}

                {/* CATEGORY 2: KONTEN (Fake Profile: Feeds/Reels/Tagged | Fake Post: Slides & Caption) */}
                {activeCategory === 'konten' && studioMode === 'post' && (
                  <PostContentEditor
                    profileState={activeProfile}
                    activeSlideIndex={activeSlideIndex}
                    isGoogleConnected={isGoogleConnected}
                    onSelectSlide={(idx) => setActiveSlideIndex(idx)}
                    onUpdatePost={(patch) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        post: { ...p.post, ...patch },
                      }))
                    }
                    onChangeAspectRatio={(ratio) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        post: { ...p.post, aspectRatio: ratio },
                      }))
                    }
                    onMoveSlideOrder={(idx, delta) => {
                      const target = idx + delta;
                      const len = activeProfile.post.photos.length;
                      if (target < 0 || target >= len) return;
                      updateActiveProfile((p) => {
                        const photos = [...p.post.photos];
                        const temp = photos[idx];
                        photos[idx] = photos[target];
                        photos[target] = temp;
                        return { ...p, post: { ...p.post, photos } };
                      });
                      if (activeSlideIndex === idx) {
                        setActiveSlideIndex(target);
                      } else if (activeSlideIndex === target) {
                        setActiveSlideIndex(idx);
                      }
                    }}
                    onRemoveSlide={(idx) => {
                      const nextLen = Math.max(0, activeProfile.post.photos.length - 1);
                      updateActiveProfile((p) => ({
                        ...p,
                        post: {
                          ...p.post,
                          photos: p.post.photos.filter((_, i) => i !== idx),
                        },
                      }));
                      setActiveSlideIndex((prev) =>
                        nextLen === 0 ? 0 : Math.min(prev, nextLen - 1)
                      );
                    }}
                    onTriggerAddSlideCrop={() =>
                      triggerCropUpload('post', activeProfile.post.photos.length)
                    }
                    onOpenDrivePickerAddSlide={() =>
                      openDriveAssetPicker('post', activeProfile.post.photos.length)
                    }
                  />
                )}

                {activeCategory === 'konten' && studioMode === 'profile' && (
                  <div className="space-y-5">
                    <div
                      className="grid grid-cols-3 bg-[#767680]/[0.12] p-[3px] rounded-[11px]"
                      role="tablist"
                      aria-label="Jenis Konten"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectContentSubTab('feeds')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          contentSubTab === 'feeds'
                            ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                            : 'text-[#636366] hover:text-[#1C1C1E]'
                        }`}
                      >
                        <Grid3X3 className={`w-3.5 h-3.5 ${contentSubTab === 'feeds' ? 'text-[#007AFF]' : ''}`} />
                        <span>Feeds</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectContentSubTab('reels')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          contentSubTab === 'reels'
                            ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                            : 'text-[#636366] hover:text-[#1C1C1E]'
                        }`}
                      >
                        <Film className={`w-3.5 h-3.5 ${contentSubTab === 'reels' ? 'text-[#007AFF]' : ''}`} />
                        <span>Reels</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectContentSubTab('tagged')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          contentSubTab === 'tagged'
                            ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                            : 'text-[#636366] hover:text-[#1C1C1E]'
                        }`}
                      >
                        <UserSquare2 className={`w-3.5 h-3.5 ${contentSubTab === 'tagged' ? 'text-[#007AFF]' : ''}`} />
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
                        onReorderFeeds={handleReorderFeeds}
                        onChangeGridRatio={(ratio) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            feedGridRatio: ratio,
                            feeds: p.feeds.map((item) => ({ ...item, aspectRatio: ratio })),
                          }))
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
                          updateActiveProfile((p) => ({
                            ...p,
                            taggedGridRatio: ratio,
                            tagged: p.tagged.map((item) => ({ ...item, aspectRatio: ratio })),
                          }))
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
                      className="grid grid-cols-2 bg-[#767680]/[0.12] p-[3px] rounded-[11px]"
                      role="tablist"
                      aria-label="Simpan dan Embed"
                    >
                      <button
                        type="button"
                        onClick={() => setSaveSubTab('drive')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          saveSubTab === 'drive'
                            ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                            : 'text-[#636366] hover:text-[#1C1C1E]'
                        }`}
                      >
                        <HardDrive className={`w-3.5 h-3.5 ${saveSubTab === 'drive' ? 'text-[#007AFF]' : ''}`} />
                        <span>Simpan &amp; Drive</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSaveSubTab('embed')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          saveSubTab === 'embed'
                            ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                            : 'text-[#636366] hover:text-[#1C1C1E]'
                        }`}
                      >
                        <Code2 className={`w-3.5 h-3.5 ${saveSubTab === 'embed' ? 'text-[#007AFF]' : ''}`} />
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
                        studioMode={studioMode}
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
          {studioMode === 'profile' ? (
            <PhonePreview
              profileState={activeProfile}
              captureAreaRef={captureAreaRef}
              scrollContainerRef={scrollContainerRef}
              scrollContentRef={scrollContentRef}
              onSwitchPreviewTab={(tab: PreviewTab) =>
                updateActiveProfile((p) => ({ ...p, activePreviewTab: tab }))
              }
              onEditSection={handleEditFromPreview}
              onReorderFeeds={handleReorderFeeds}
            />
          ) : (
            <PostPreview
              profileState={activeProfile}
              activeSlideIndex={activeSlideIndex}
              captureAreaRef={postCaptureAreaRef}
              onChangeSlideIndex={(idx) => setActiveSlideIndex(idx)}
              onUpdatePost={(patch) =>
                updateActiveProfile((p) => ({
                  ...p,
                  post: { ...p.post, ...patch },
                }))
              }
              onEditSection={handleEditPostFromPreview}
            />
          )}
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

      {/* Shared Profile Bank Modal */}
      <ProfileBankModal
        open={profileBankOpen}
        profiles={workspace.profiles}
        activeProfileId={activeProfile.id}
        isGoogleConnected={isGoogleConnected}
        isDriveLoading={isDriveLoading}
        saveStatusText={saveStatusText}
        onClose={() => setProfileBankOpen(false)}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateNewProfile}
        onUpdateProfileIdentity={handleUpdateProfileIdentityById}
        onDuplicateProfile={handleDuplicateProfileById}
        onRequestDeleteProfile={(profileId) =>
          setPendingConfirm({ type: 'delete_profile', profileId })
        }
        onQuickExportJson={() =>
          handleExportLocalJson('all', 'narrative_fake_ig_backup')
        }
        onImportJsonFile={(txt, fname) =>
          void applyImportedJson(txt, fname, 'merge')
        }
        onQuickSaveToDrive={() =>
          handleRequestSaveBackupToDrive('narrative_fake_ig_backup')
        }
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
