'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  User as UserIcon,
  Smartphone,
  LayoutGrid,
  Sparkles,
  Palette,
  Info,
  FolderKanban,
  Code2,
  Plus,
  ArrowRight,
  Images,
  Image as ImageIcon,
  MessageCircle,
  MessageSquareText,
  UserCheck,
  Film,
  UserSquare2,
} from 'lucide-react';
import type {
  CloudSyncState,
  ContentAspectRatio,
  ContentItem,
  ContentKind,
  CropRequest,
  DriveAssetCategory,
  DriveAssetItem,
  DriveBackupFile,
  DriveReorganizeResult,
  IGProfileState,
  InfoBackupTab,
  MobileViewMode,
  PostAspectRatio,
  PreviewTab,
  ProjectWorkspace,
  StoryItem,
  StudioMode,
  StudioRootState,
} from '@/types/profile';
import {
  createBlankProject,
  createContentItem,
  createPostSlideItem,
  createSolidPlaceholderDataUrl,
  createStoryItem,
  getBlankProfileState,
  getContentsByKind,
  getDefaultProjectState,
  LEGACY_STORAGE_KEYS,
  MAX_MEDIA_ITEMS,
  MAX_POST_SLIDES,
  MAX_STORY_ITEMS,
  normalizeProfileObject,
  normalizeProjectObject,
  parseImportedJsonToProjects,
  PLAIN_COLORS,
  PROJECTS_STORAGE_KEY,
  reorderArray,
  reorderKindInContents,
  WORKSPACE_STORAGE_KEY,
} from '@/lib/defaults';
import { dataUrlToBlob, encodeCanvasToWebp } from '@/lib/webp';
import {
  dehydrateSnapshotToIdb,
  hydrateRawSnapshotFromIdbAndDrive,
  idbClearAll,
  idbEstimateBytes,
} from '@/lib/media-cache';
import {
  AUTOSYNC_FILENAME,
  DriveAuthError,
  deleteDriveFile,
  fetchDriveAssetAsDataUrl,
  getCachedDriveToken,
  initGoogleAuth,
  listDriveBackups,
  listDriveWebpAssets,
  loadDriveBackupText,
  mapCropTargetToDriveCategory,
  reorganizeDriveFolders,
  saveAutosyncBackupToDrive,
  saveWorkspaceBackupToDrive,
  signInWithGoogleDrive,
  signOutGoogle,
  uploadRenderedJpgToDrive,
  uploadWebpAssetToDrive,
} from '@/lib/firebase-drive';
import {
  renderPhoneViewportImage,
  type RenderedImageResult,
} from '@/lib/render-export';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import WorkspaceToolbar from '@/components/WorkspaceToolbar';
import StudioSidebar, { type ContentFilterKind } from '@/components/StudioSidebar';
import ProfileOverviewCard from '@/components/ProfileOverviewCard';
import ProfileBankModal from '@/components/ProfileBankModal';
import ProjectManagerModal from '@/components/ProjectManagerModal';
import BackupManagerModal from '@/components/BackupManagerModal';
import WorkspaceView from '@/components/WorkspaceView';
import PhonePreview, { type PreviewEditSection } from '@/components/PhonePreview';
import PostPreview, { type PostPreviewEditSection } from '@/components/PostPreview';
import CommentPreview from '@/components/CommentPreview';
import StoryPreview from '@/components/StoryPreview';
import CropperModal, { type CropOutput } from '@/components/CropperModal';
import RenderResultModal, {
  type RenderDriveSaveState,
} from '@/components/RenderResultModal';
import EmbedPreviewModal from '@/components/EmbedPreviewModal';
import ConfirmModal from '@/components/ConfirmModal';
import MobileBottomBar from '@/components/MobileBottomBar';
import MobileExportSheet from '@/components/MobileExportSheet';
import DriveAssetPickerModal, {
  type DriveAssetPickContext,
} from '@/components/DriveAssetPickerModal';
import CupertinoSwitch from '@/components/CupertinoSwitch';
import ProfileBioEditor from '@/components/editors/ProfileBioEditor';
import HighlightsEditor from '@/components/editors/HighlightsEditor';
import ContentItemEditor, {
  type ContentEditorTab,
} from '@/components/editors/ContentItemEditor';
import CommentsEditor from '@/components/editors/CommentsEditor';
import CommentBottomCard, {
  type CommentBottomTab,
} from '@/components/editors/CommentBottomCard';
import StoryEditor, { type StoryEditorTab } from '@/components/editors/StoryEditor';
import PhoneAppearanceEditor from '@/components/editors/PhoneAppearanceEditor';
import EmbedHtmlEditor from '@/components/editors/EmbedHtmlEditor';

type FakeProfileEditorTab = 'highlights' | 'appearance' | 'embed';
type FakeCommentEditorTab = 'comments' | 'appearance';

const TOP_MODULES: {
  id: StudioMode;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    shortLabel: 'Workspace',
    icon: FolderKanban,
  },
  { id: 'profiles', label: 'Profile', shortLabel: 'Profile', icon: UserIcon },
  {
    id: 'profile_view',
    label: 'Fake Profile',
    shortLabel: 'F.Profile',
    icon: Smartphone,
  },
  {
    id: 'content',
    label: 'Fake Content',
    shortLabel: 'Content',
    icon: LayoutGrid,
  },
  {
    id: 'comment',
    label: 'Fake Comment',
    shortLabel: 'Comment',
    icon: MessageCircle,
  },
  { id: 'story', label: 'Fake Story', shortLabel: 'Story', icon: Sparkles },
];

type PendingConfirm =
  | { type: 'reset' }
  | { type: 'sign_out_clear' }
  | { type: 'reset_workspace'; projectId: string }
  | { type: 'delete_project'; projectId: string }
  | { type: 'delete_profile'; profileId: string }
  | { type: 'overwrite_drive'; fileName: string; fileId: string }
  | { type: 'delete_drive_backup'; file: DriveBackupFile }
  | { type: 'delete_drive_asset'; asset: DriveAssetItem }
  | null;

function mapContentKindToDriveCategory(kind: ContentKind): DriveAssetCategory {
  if (kind === 'reel') return 'Reels';
  if (kind === 'tagged') return 'Tagged';
  return 'Feeds';
}

export default function NarrativeStudioApp() {
  const [rootState, setRootState] = useState<StudioRootState>(() => {
    const defProject = getDefaultProjectState();
    return { activeProjectId: defProject.id, projects: [defProject] };
  });
  const [hydrated, setHydrated] = useState(false);

  // 5-Module Top Navigation (Workspace is the primary landing view)
  const [studioMode, setStudioMode] = useState<StudioMode>('workspace');

  // Contextual sub-selections
  const [profileViewTab, setProfileViewTab] =
    useState<FakeProfileEditorTab>('highlights');

  const [contentFilter, setContentFilter] = useState<ContentFilterKind>('all');
  const [activeContentId, setActiveContentId] = useState<string>('');
  const [contentEditorTab, setContentEditorTab] =
    useState<ContentEditorTab>('media');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const [commentEditorTab, setCommentEditorTab] =
    useState<FakeCommentEditorTab>('comments');
  const [commentBottomTab, setCommentBottomTab] =
    useState<CommentBottomTab>('new_comment');
  const [expandedCommentIds, setExpandedCommentIds] = useState<string[]>([]);
  const [focusedCommentId, setFocusedCommentId] = useState<string | null>(null);

  const [activeStoryId, setActiveStoryId] = useState<string>('');
  const [storyEditorTab, setStoryEditorTab] = useState<StoryEditorTab>('media');
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);

  // Mobile 4-button navigation & standalone modals
  const [mobileView, setMobileView] = useState<MobileViewMode>('edit');
  const [mobileExportOpen, setMobileExportOpen] = useState(false);
  const [profileBankOpen, setProfileBankOpen] = useState(false);
  const [projectManagerOpen, setProjectManagerOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [backupModalTab, setBackupModalTab] = useState<InfoBackupTab>('guide');
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>('');

  const [saveStatusText, setSaveStatusText] = useState('Tersimpan di Browser');
  const [storageBytes, setStorageBytes] = useState(0);
  const [idbCacheBytes, setIdbCacheBytes] = useState(0);

  // Google Auth & Drive state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasDriveToken, setHasDriveToken] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [driveBackups, setDriveBackups] = useState<DriveBackupFile[]>([]);
  const [driveAssetsCount, setDriveAssetsCount] = useState(0);
  const [isDriveLoading, setIsDriveLoading] = useState(false);
  const [isReorganizingDrive, setIsReorganizingDrive] = useState(false);
  const [driveReorganizeResult, setDriveReorganizeResult] =
    useState<DriveReorganizeResult | null>(null);
  const [driveStatusMessage, setDriveStatusMessage] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>('offline');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  // Auto-sync & login-pull coordination refs (strictly in-memory)
  const autosyncFileIdRef = useRef<string | null>(null);
  const autosyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPullingFromDriveRef = useRef(false);
  const isSyncUploadingRef = useRef(false);
  const pendingResyncRef = useRef(false);
  const lastSyncedJsonRef = useRef('');
  const hasInitialPullCompletedRef = useRef(false);
  const isSigningOutRef = useRef(false);
  const latestRootStateRef = useRef<StudioRootState>(rootState);

  // Drive Asset Picker state
  const [assetPickerOpen, setAssetPickerOpen] = useState(false);
  const [assetPickContext, setAssetPickContext] =
    useState<DriveAssetPickContext | null>(null);
  const [assetPickerRefresh, setAssetPickerRefresh] = useState(0);

  // Cropper state
  const hiddenImageInputRef = useRef<HTMLInputElement | null>(null);
  const [cropRequest, setCropRequest] = useState<CropRequest | null>(null);
  const [cropImageEl, setCropImageEl] = useState<HTMLImageElement | null>(null);

  // Render export refs (JPG only)
  const captureAreaRef = useRef<HTMLDivElement | null>(null);
  const postCaptureAreaRef = useRef<HTMLDivElement | null>(null);
  const commentCaptureAreaRef = useRef<HTMLDivElement | null>(null);
  const commentScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const commentScrollContentRef = useRef<HTMLDivElement | null>(null);
  const storyCaptureAreaRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [renderResult, setRenderResult] = useState<RenderedImageResult | null>(null);
  const [renderDriveSaveState, setRenderDriveSaveState] =
    useState<RenderDriveSaveState>('idle');
  const [renderDriveSaveMessage, setRenderDriveSaveMessage] = useState<string | null>(
    null
  );

  // Embed live preview modal
  const [embedPreviewHtml, setEmbedPreviewHtml] = useState<string | null>(null);

  // Smooth-scroll section refs
  const highlightsSectionRef = useRef<HTMLDivElement | null>(null);
  const viewerSectionRef = useRef<HTMLDivElement | null>(null);

  // Confirmations
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const isGoogleConnected = Boolean(googleUser && hasDriveToken);

  const activeProject = useMemo<ProjectWorkspace>(() => {
    return (
      rootState.projects.find((proj) => proj.id === rootState.activeProjectId) ||
      rootState.projects[0]
    );
  }, [rootState]);

  const workspace = activeProject;

  const activeProfile = useMemo(() => {
    return (
      activeProject.profiles.find((p) => p.id === activeProject.activeProfileId) ||
      activeProject.profiles[0]
    );
  }, [activeProject]);

  const activeContent = useMemo<ContentItem | undefined>(() => {
    if (!activeProfile.contents.length) return undefined;
    return (
      activeProfile.contents.find((c) => c.id === activeContentId) ||
      activeProfile.contents[0]
    );
  }, [activeProfile.contents, activeContentId]);

  const activeStory = useMemo<StoryItem | undefined>(() => {
    if (!activeProfile.stories.length) return undefined;
    return (
      activeProfile.stories.find((s) => s.id === activeStoryId) ||
      activeProfile.stories[0]
    );
  }, [activeProfile.stories, activeStoryId]);

  const feedCount = useMemo(
    () => getContentsByKind(activeProfile, 'feed').length,
    [activeProfile]
  );
  const reelCount = useMemo(
    () => getContentsByKind(activeProfile, 'reel').length,
    [activeProfile]
  );
  const taggedCount = useMemo(
    () => getContentsByKind(activeProfile, 'tagged').length,
    [activeProfile]
  );

  // 1. Hydrate from localStorage + IndexedDB on mount (supports v2 Proyek & legacy workspace migration)
  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      try {
        const projectsRaw = localStorage.getItem(PROJECTS_STORAGE_KEY);
        if (projectsRaw) {
          const parsed = JSON.parse(projectsRaw) as {
            activeProjectId?: string;
            projects?: unknown[];
          };
          if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
            const hydratedRaw = (await hydrateRawSnapshotFromIdbAndDrive(
              parsed
            )) as { activeProjectId?: string; projects?: unknown[] };
            if (!active) return;
            const normalizedProjects = (hydratedRaw.projects || []).map(
              (proj, idx) => normalizeProjectObject(proj, idx)
            );
            const activeProj =
              normalizedProjects.find(
                (p) => p.id === hydratedRaw.activeProjectId
              ) || normalizedProjects[0];
            const activeProf =
              activeProj.profiles.find(
                (p) => p.id === activeProj.activeProfileId
              ) || activeProj.profiles[0];
            setRootState({
              activeProjectId: activeProj.id,
              projects: normalizedProjects,
            });
            setActiveContentId(activeProf.contents[0]?.id || '');
            setActiveStoryId(activeProf.stories[0]?.id || '');
            setIdbCacheBytes(await idbEstimateBytes());
            return;
          }
        }

        // Fallback: migrate older single-workspace storage into "Proyek Utama"
        let legacyRaw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
        if (!legacyRaw) {
          for (const legacyKey of LEGACY_STORAGE_KEYS) {
            const candidate = localStorage.getItem(legacyKey);
            if (candidate) {
              legacyRaw = candidate;
              break;
            }
          }
        }
        if (legacyRaw) {
          const parsed = JSON.parse(legacyRaw) as {
            activeProfileId?: string;
            profiles?: Record<string, unknown>[];
          };
          if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
            const hydratedRaw = (await hydrateRawSnapshotFromIdbAndDrive(
              parsed
            )) as {
              activeProfileId?: string;
              profiles?: Record<string, unknown>[];
            };
            if (!active) return;
            const normalized = (hydratedRaw.profiles || []).map(
              normalizeProfileObject
            );
            const activeProf =
              normalized.find((p) => p.id === hydratedRaw.activeProfileId) ||
              normalized[0];
            const nowIso = new Date().toISOString();
            const migratedProject: ProjectWorkspace = {
              id: 'project_default_utama',
              name: 'Proyek Utama',
              createdAt: nowIso,
              updatedAt: nowIso,
              activeProfileId: activeProf.id,
              profiles: normalized,
            };
            setRootState({
              activeProjectId: migratedProject.id,
              projects: [migratedProject],
            });
            setActiveContentId(activeProf.contents[0]?.id || '');
            setActiveStoryId(activeProf.stories[0]?.id || '');
            setIdbCacheBytes(await idbEstimateBytes());
          }
        }
      } catch (err) {
        console.warn('Gagal memuat localStorage:', err);
      } finally {
        if (active) setHydrated(true);
      }
    };
    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  // 2. Persist lightweight text/structure to localStorage & raster images to IndexedDB
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const { dehydrated, idbBytes } = await dehydrateSnapshotToIdb(rootState);
          if (cancelled) return;
          const serialized = JSON.stringify(dehydrated);
          setStorageBytes(new Blob([serialized]).size);
          setIdbCacheBytes(idbBytes);
          localStorage.setItem(PROJECTS_STORAGE_KEY, serialized);
          setSaveStatusText(
            hasDriveToken ? 'Tersimpan · Drive Siap' : 'Tersimpan di Browser'
          );
        } catch (err) {
          console.warn('LocalStorage penuh:', err);
          if (!cancelled) {
            setSaveStatusText('Memori Browser Penuh (Gunakan Backup JSON / Drive)');
          }
        }
      })();
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [rootState, hydrated, hasDriveToken]);

  // Keep latest rootState accessible to async autosync callbacks
  useEffect(() => {
    latestRootStateRef.current = rootState;
  }, [rootState]);

  const clearPendingAutosync = useCallback(() => {
    if (autosyncTimerRef.current) {
      clearTimeout(autosyncTimerRef.current);
      autosyncTimerRef.current = null;
    }
    pendingResyncRef.current = false;
  }, []);

  const serializeRootSignature = useCallback((state: StudioRootState): string => {
    return JSON.stringify({
      activeProjectId: state.activeProjectId,
      projects: state.projects,
    });
  }, []);

  const buildBackupPayloadString = useCallback((state: StudioRootState): string => {
    return JSON.stringify(
      {
        app: 'Narrative Studio — Fake IG',
        version: 8,
        exportedAt: new Date().toISOString(),
        exportScope: 'all_projects',
        activeProjectId: state.activeProjectId,
        projects: state.projects,
      },
      null,
      2
    );
  }, []);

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
      const foundAutosync = backups.find(
        (b) => b.name.toLowerCase() === AUTOSYNC_FILENAME.toLowerCase()
      );
      if (foundAutosync) {
        autosyncFileIdRef.current = foundAutosync.id;
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearPendingAutosync();
        setHasDriveToken(false);
        setCloudSyncState('needs_relogin');
        setCloudSyncError(err.message);
      }
      setDriveStatusMessage({
        text: err instanceof Error ? err.message : 'Gagal memuat daftar file Google Drive',
        isError: true,
      });
    } finally {
      setIsDriveLoading(false);
    }
  }, [clearPendingAutosync]);

  const parseDriveSnapshotPreserveIds = useCallback(
    (
      parsed: unknown,
      fallbackName: string
    ): { root: StudioRootState; exportedAtMs: number } | null => {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return null;
      }
      const obj = parsed as Record<string, unknown>;
      const exportedAtStr = typeof obj.exportedAt === 'string' ? obj.exportedAt : '';
      const parsedExportedMs = exportedAtStr ? Date.parse(exportedAtStr) : NaN;
      const exportedAtMs = Number.isNaN(parsedExportedMs) ? 0 : parsedExportedMs;

      // v8 multi-project backup (preserve IDs so workspace selection stays consistent)
      if (Array.isArray(obj.projects) && obj.projects.length > 0) {
        const normalizedProjects = obj.projects.map((proj, idx) =>
          normalizeProjectObject(proj, idx)
        );
        const requestedActiveId =
          typeof obj.activeProjectId === 'string' ? obj.activeProjectId : '';
        const activeProj =
          normalizedProjects.find((p) => p.id === requestedActiveId) ||
          normalizedProjects[0];
        return {
          root: {
            activeProjectId: activeProj.id,
            projects: normalizedProjects,
          },
          exportedAtMs,
        };
      }

      // v8 single project wrapper
      if (obj.project && typeof obj.project === 'object') {
        const norm = normalizeProjectObject(obj.project, 0);
        return {
          root: {
            activeProjectId: norm.id,
            projects: [norm],
          },
          exportedAtMs,
        };
      }

      // Legacy profile list backup
      if (Array.isArray(obj.profiles) && obj.profiles.length > 0) {
        const profiles = obj.profiles.map(normalizeProfileObject);
        const reqProfId =
          typeof obj.activeProfileId === 'string' ? obj.activeProfileId : '';
        const activeProf = profiles.find((p) => p.id === reqProfId) || profiles[0];
        const nowIso = exportedAtStr || new Date().toISOString();
        const proj: ProjectWorkspace = {
          id: 'project_drive_restored',
          name: fallbackName.replace(/\.json$/i, '') || 'Workspace Drive',
          createdAt: nowIso,
          updatedAt: nowIso,
          activeProfileId: activeProf.id,
          profiles,
        };
        return {
          root: {
            activeProjectId: proj.id,
            projects: [proj],
          },
          exportedAtMs,
        };
      }

      return null;
    },
    []
  );

  const runAutosyncUploadRef = useRef<() => Promise<void>>(async () => {});

  const runAutosyncUpload = useCallback(async () => {
    if (isSigningOutRef.current || isPullingFromDriveRef.current) return;
    const token = getCachedDriveToken();
    if (!token) {
      setHasDriveToken(false);
      setCloudSyncState('needs_relogin');
      return;
    }

    if (isSyncUploadingRef.current) {
      pendingResyncRef.current = true;
      return;
    }

    const snapshotState = latestRootStateRef.current;
    const signature = serializeRootSignature(snapshotState);
    if (signature === lastSyncedJsonRef.current) {
      setCloudSyncState('synced');
      return;
    }

    isSyncUploadingRef.current = true;
    setCloudSyncState('syncing');
    setCloudSyncError(null);
    try {
      const jsonContent = buildBackupPayloadString(snapshotState);
      const saved = await saveAutosyncBackupToDrive(
        token,
        jsonContent,
        autosyncFileIdRef.current
      );
      autosyncFileIdRef.current = saved.id;
      lastSyncedJsonRef.current = signature;
      const syncedTimestamp = saved.modifiedTime || new Date().toISOString();
      setLastSyncedAt(syncedTimestamp);
      setCloudSyncState('synced');
      setSaveStatusText('Tersinkron ke Google Drive');
      setDriveBackups((prev) => {
        const rest = prev.filter((f) => f.id !== saved.id);
        return [saved, ...rest].sort(
          (a, b) => Date.parse(b.modifiedTime || '') - Date.parse(a.modifiedTime || '')
        );
      });
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearPendingAutosync();
        setHasDriveToken(false);
        setCloudSyncState('needs_relogin');
        setCloudSyncError(err.message);
        setDriveStatusMessage({
          text: err.message,
          isError: true,
        });
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : 'Gagal melakukan Auto Sync ke Google Drive.';
        setCloudSyncState('error');
        setCloudSyncError(msg);
      }
    } finally {
      isSyncUploadingRef.current = false;
      if (pendingResyncRef.current && !isSigningOutRef.current && getCachedDriveToken()) {
        pendingResyncRef.current = false;
        void runAutosyncUploadRef.current();
      }
    }
  }, [buildBackupPayloadString, clearPendingAutosync, serializeRootSignature]);

  useEffect(() => {
    runAutosyncUploadRef.current = runAutosyncUpload;
  }, [runAutosyncUpload]);

  const pullLatestFromDrive = useCallback(
    async (accessToken: string) => {
      if (!accessToken || isSigningOutRef.current) return;
      clearPendingAutosync();
      isPullingFromDriveRef.current = true;
      hasInitialPullCompletedRef.current = false;
      let shouldScheduleInitialSync = false;
      setCloudSyncState('pulling');
      setCloudSyncError(null);
      setIsDriveLoading(true);
      try {
        const [backups, assets] = await Promise.all([
          listDriveBackups(accessToken),
          listDriveWebpAssets(accessToken, 'Semua'),
        ]);
        setDriveBackups(backups);
        setDriveAssetsCount(assets.length);

        const foundAutosync = backups.find(
          (b) => b.name.toLowerCase() === AUTOSYNC_FILENAME.toLowerCase()
        );
        autosyncFileIdRef.current = foundAutosync?.id || null;

        if (backups.length === 0) {
          // No Drive JSON yet — keep local data and let 5s Auto Sync create the initial autosync file
          lastSyncedJsonRef.current = '';
          shouldScheduleInitialSync = true;
          setCloudSyncState('pending');
          setDriveStatusMessage({
            text: 'Terhubung ke Google Drive. Belum ada backup JSON — Auto Sync akan membuat cadangan pertama dalam 5 detik.',
          });
          return;
        }

        // Compare top recent JSON backups by newest effective timestamp (modifiedTime vs exportedAt)
        const candidates = backups.slice(0, 5);
        let newest: {
          file: DriveBackupFile;
          rawParsed: unknown;
          effectiveMs: number;
        } | null = null;

        for (const file of candidates) {
          try {
            const rawText = await loadDriveBackupText(accessToken, file.id);
            const parsed = JSON.parse(rawText) as unknown;
            const probe = parseDriveSnapshotPreserveIds(parsed, file.name);
            if (!probe) continue;
            const modMs = file.modifiedTime ? Date.parse(file.modifiedTime) : 0;
            const effectiveMs = Math.max(
              Number.isNaN(modMs) ? 0 : modMs,
              probe.exportedAtMs
            );
            if (!newest || effectiveMs > newest.effectiveMs) {
              newest = { file, rawParsed: parsed, effectiveMs };
            }
          } catch (fileErr) {
            if (fileErr instanceof DriveAuthError) throw fileErr;
            console.warn('Melewati backup Drive tidak valid:', file.name, fileErr);
          }
        }

        if (newest) {
          // Hydrate Drive media cache-first from IndexedDB (downloads only cache misses)
          const hydratedRaw = await hydrateRawSnapshotFromIdbAndDrive(
            newest.rawParsed,
            accessToken,
            fetchDriveAssetAsDataUrl
          );
          const extracted = parseDriveSnapshotPreserveIds(
            hydratedRaw,
            newest.file.name
          );
          if (!extracted) {
            throw new Error('Data JSON dari Drive tidak valid.');
          }

          const nextProj =
            extracted.root.projects.find(
              (p) => p.id === extracted.root.activeProjectId
            ) || extracted.root.projects[0];
          const nextProf =
            nextProj.profiles.find((p) => p.id === nextProj.activeProfileId) ||
            nextProj.profiles[0];

          const nextSig = serializeRootSignature(extracted.root);
          lastSyncedJsonRef.current = nextSig;
          latestRootStateRef.current = extracted.root;
          setRootState(extracted.root);
          setSelectedWorkspaceId(nextProj.id);
          setActiveContentId(nextProf.contents[0]?.id || '');
          setActiveStoryId(nextProf.stories[0]?.id || '');
          setActiveSlideIndex(0);
          setSelectedOverlayId(null);
          try {
            const { dehydrated, idbBytes } = await dehydrateSnapshotToIdb(
              extracted.root
            );
            const serialized = JSON.stringify(dehydrated);
            setStorageBytes(new Blob([serialized]).size);
            setIdbCacheBytes(idbBytes);
            localStorage.setItem(PROJECTS_STORAGE_KEY, serialized);
          } catch {}
          setLastSyncedAt(newest.file.modifiedTime || new Date().toISOString());
          setCloudSyncState('synced');
          setSaveStatusText('Tersinkron ke Google Drive');
          setDriveStatusMessage({
            text: `Data terbaru berhasil dimuat dari Google Drive (${newest.file.name}).`,
          });
        } else {
          lastSyncedJsonRef.current = '';
          shouldScheduleInitialSync = true;
          setCloudSyncState('pending');
          setDriveStatusMessage({
            text: 'Backup JSON di Drive tidak terbaca — data lokal dipertahankan dan siap disinkronkan.',
          });
        }
      } catch (err) {
        if (err instanceof DriveAuthError) {
          clearPendingAutosync();
          setHasDriveToken(false);
          setCloudSyncState('needs_relogin');
          setCloudSyncError(err.message);
        } else {
          const msg =
            err instanceof Error
              ? err.message
              : 'Gagal menarik data terbaru dari Google Drive.';
          setCloudSyncState('error');
          setCloudSyncError(msg);
        }
        setDriveStatusMessage({
          text:
            err instanceof Error
              ? err.message
              : 'Gagal menarik data terbaru dari Google Drive.',
          isError: true,
        });
      } finally {
        isPullingFromDriveRef.current = false;
        hasInitialPullCompletedRef.current = true;
        setIsDriveLoading(false);
        if (shouldScheduleInitialSync && !isSigningOutRef.current && getCachedDriveToken()) {
          autosyncTimerRef.current = setTimeout(() => {
            autosyncTimerRef.current = null;
            void runAutosyncUploadRef.current();
          }, 5000);
        }
      }
    },
    [clearPendingAutosync, parseDriveSnapshotPreserveIds, serializeRootSignature]
  );

  // Auto Sync to Google Drive (5-second debounce after editing stops)
  useEffect(() => {
    if (!hydrated || !isGoogleConnected || isSigningOutRef.current) return;
    if (!hasInitialPullCompletedRef.current || isPullingFromDriveRef.current) return;

    const currentSig = serializeRootSignature(rootState);
    if (currentSig === lastSyncedJsonRef.current) return;

    if (autosyncTimerRef.current) {
      clearTimeout(autosyncTimerRef.current);
    }
    setCloudSyncState('pending');
    autosyncTimerRef.current = setTimeout(() => {
      autosyncTimerRef.current = null;
      void runAutosyncUpload();
    }, 5000);

    return () => {
      if (autosyncTimerRef.current) {
        clearTimeout(autosyncTimerRef.current);
        autosyncTimerRef.current = null;
      }
    };
  }, [rootState, hydrated, isGoogleConnected, serializeRootSignature, runAutosyncUpload]);

  useEffect(() => {
    const unsubscribe = initGoogleAuth((user, token) => {
      setGoogleUser(user);
      const connected = Boolean(user && token);
      setHasDriveToken(connected);
      if (user && token) {
        if (!hasInitialPullCompletedRef.current && !isPullingFromDriveRef.current) {
          void pullLatestFromDrive(token);
        }
      } else if (user && !token) {
        // User signed in via Firebase Auth after refresh, Drive token lives in memory only
        clearPendingAutosync();
        setDriveBackups([]);
        setDriveAssetsCount(0);
        setCloudSyncState('needs_relogin');
      } else {
        clearPendingAutosync();
        hasInitialPullCompletedRef.current = false;
        autosyncFileIdRef.current = null;
        lastSyncedJsonRef.current = '';
        setDriveBackups([]);
        setDriveAssetsCount(0);
        setCloudSyncState('offline');
        setLastSyncedAt(null);
      }
    });
    return () => unsubscribe();
  }, [clearPendingAutosync, pullLatestFromDrive]);

  const updateActiveProject = useCallback(
    (updater: (prev: ProjectWorkspace) => ProjectWorkspace) => {
      const nowIso = new Date().toISOString();
      setRootState((prev) => ({
        ...prev,
        projects: prev.projects.map((proj) =>
          proj.id === prev.activeProjectId
            ? { ...updater(proj), updatedAt: nowIso }
            : proj
        ),
      }));
    },
    []
  );

  const updateActiveProfile = useCallback(
    (updater: (prev: IGProfileState) => IGProfileState) => {
      updateActiveProject((proj) => ({
        ...proj,
        profiles: proj.profiles.map((p) =>
          p.id === proj.activeProfileId ? updater(p) : p
        ),
      }));
    },
    [updateActiveProject]
  );

  // Content CRUD helpers
  const handleUpdateContentItem = useCallback(
    (contentId: string, patch: Partial<ContentItem>) => {
      updateActiveProfile((p) => ({
        ...p,
        contents: p.contents.map((item) =>
          item.id === contentId ? { ...item, ...patch } : item
        ),
      }));
    },
    [updateActiveProfile]
  );

  const handleCreateContent = useCallback(
    (kind: ContentKind) => {
      const existingKindCount = getContentsByKind(activeProfile, kind).length;
      if (existingKindCount >= MAX_MEDIA_ITEMS) return;
      const ratio: ContentAspectRatio =
        kind === 'reel'
          ? '9:15'
          : kind === 'tagged'
          ? activeProfile.taggedGridRatio
          : activeProfile.feedGridRatio;
      const created = createContentItem(kind, existingKindCount, ratio);
      updateActiveProfile((p) => ({
        ...p,
        activePreviewTab:
          kind === 'reel' ? 'reels' : kind === 'tagged' ? 'tagged' : 'feeds',
        contents: [...p.contents, created],
      }));
      setActiveContentId(created.id);
      setActiveSlideIndex(0);
      setContentEditorTab('media');
      setMobileView('edit');
    },
    [activeProfile, updateActiveProfile]
  );

  const handleDuplicateContent = useCallback(
    (contentId: string) => {
      const target = activeProfile.contents.find((c) => c.id === contentId);
      if (!target) return;
      if (getContentsByKind(activeProfile, target.kind).length >= MAX_MEDIA_ITEMS) {
        return;
      }
      const cloned: ContentItem = JSON.parse(JSON.stringify(target));
      cloned.id = `content_${cloned.kind}_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      cloned.photos = cloned.photos.map((sl, i) => ({
        ...sl,
        id: `slide_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      }));
      updateActiveProfile((p) => ({
        ...p,
        contents: [...p.contents, cloned],
      }));
      setActiveContentId(cloned.id);
      setActiveSlideIndex(0);
    },
    [activeProfile, updateActiveProfile]
  );

  const handleDeleteContent = useCallback(
    (contentId: string) => {
      const idx = activeProfile.contents.findIndex((c) => c.id === contentId);
      const remaining = activeProfile.contents.filter((c) => c.id !== contentId);
      updateActiveProfile((p) => ({
        ...p,
        contents: p.contents.filter((c) => c.id !== contentId),
      }));
      if (activeContentId === contentId) {
        const nextItem = remaining[Math.max(0, idx - 1)] || remaining[0];
        setActiveContentId(nextItem?.id || '');
        setActiveSlideIndex(0);
      }
    },
    [activeProfile.contents, activeContentId, updateActiveProfile]
  );

  const handleReorderFeeds = useCallback(
    (fromIndex: number, toIndex: number) => {
      updateActiveProfile((p) => ({
        ...p,
        contents: reorderKindInContents(p.contents, 'feed', fromIndex, toIndex),
      }));
    },
    [updateActiveProfile]
  );

  // Story CRUD helpers
  const handleUpdateStoryItem = useCallback(
    (storyId: string, patch: Partial<StoryItem>) => {
      updateActiveProfile((p) => ({
        ...p,
        stories: p.stories.map((item) =>
          item.id === storyId ? { ...item, ...patch } : item
        ),
      }));
    },
    [updateActiveProfile]
  );

  const handleCreateStory = useCallback(() => {
    if (activeProfile.stories.length >= MAX_STORY_ITEMS) return;
    const created = createStoryItem(activeProfile.stories.length);
    updateActiveProfile((p) => ({
      ...p,
      stories: [...p.stories, created],
    }));
    setActiveStoryId(created.id);
    setStoryEditorTab('media');
    setMobileView('edit');
  }, [activeProfile.stories.length, updateActiveProfile]);

  const handleDuplicateStory = useCallback(
    (storyId: string) => {
      if (activeProfile.stories.length >= MAX_STORY_ITEMS) return;
      const target = activeProfile.stories.find((s) => s.id === storyId);
      if (!target) return;
      const cloned: StoryItem = JSON.parse(JSON.stringify(target));
      cloned.id = `story_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      cloned.label = `${cloned.label || 'Story'} (Copy)`;
      updateActiveProfile((p) => ({
        ...p,
        stories: [...p.stories, cloned],
      }));
      setActiveStoryId(cloned.id);
    },
    [activeProfile.stories, updateActiveProfile]
  );

  const handleDeleteStory = useCallback(
    (storyId: string) => {
      const idx = activeProfile.stories.findIndex((s) => s.id === storyId);
      const remaining = activeProfile.stories.filter((s) => s.id !== storyId);
      updateActiveProfile((p) => ({
        ...p,
        stories: p.stories.filter((s) => s.id !== storyId),
      }));
      if (activeStoryId === storyId) {
        const nextItem = remaining[Math.max(0, idx - 1)] || remaining[0];
        setActiveStoryId(nextItem?.id || '');
      }
    },
    [activeProfile.stories, activeStoryId, updateActiveProfile]
  );

  // Preview tap handlers
  const handleEditFromPreview = useCallback((section: PreviewEditSection) => {
    setMobileView('edit');
    if (section === 'statusbar') {
      setStudioMode('profile_view');
      setProfileViewTab('appearance');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (section === 'profile') {
      setStudioMode('profiles');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (section === 'viewer_avatar') {
      setStudioMode('profiles');
      setTimeout(() => {
        viewerSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 180);
      return;
    }
    if (section === 'highlights') {
      setStudioMode('profile_view');
      setProfileViewTab('highlights');
      setTimeout(() => {
        highlightsSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 180);
      return;
    }
    // Grid empty area -> jump to Fake Content filtered to that kind
    const kind: ContentKind =
      section === 'reels' ? 'reel' : section === 'tagged' ? 'tagged' : 'feed';
    setContentFilter(kind);
    const firstOfKind = activeProfile.contents.find((c) => c.kind === kind);
    if (firstOfKind) {
      setActiveContentId(firstOfKind.id);
      setActiveSlideIndex(0);
    }
    setStudioMode('content');
    setContentEditorTab('media');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeProfile.contents]);

  const handleSelectContentFromGrid = useCallback(
    (contentId: string, kind: ContentKind) => {
      setContentFilter(kind);
      setActiveContentId(contentId);
      setActiveSlideIndex(0);
      setContentEditorTab('media');
      setStudioMode('content');
      setMobileView('edit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleEditPostFromPreview = useCallback(
    (section: PostPreviewEditSection) => {
      setMobileView('edit');
      if (section === 'statusbar') {
        setContentEditorTab('appearance');
      } else if (section === 'post_header') {
        setContentEditorTab('details');
      } else if (section === 'post_caption') {
        setContentEditorTab('details');
      } else {
        setContentEditorTab('media');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  // Proyek (Workspace) CRUD
  const handleSelectProject = (projectId: string) => {
    const nextProj = rootState.projects.find((p) => p.id === projectId);
    if (!nextProj) return;
    const nextProf =
      nextProj.profiles.find((p) => p.id === nextProj.activeProfileId) ||
      nextProj.profiles[0];
    setRootState((prev) => ({ ...prev, activeProjectId: projectId }));
    setActiveContentId(nextProf?.contents[0]?.id || '');
    setActiveStoryId(nextProf?.stories[0]?.id || '');
    setActiveSlideIndex(0);
    setSelectedOverlayId(null);
    setContentFilter('all');
  };

  const handleCreateProject = (name: string) => {
    const newProj = createBlankProject(name);
    setRootState((prev) => ({
      activeProjectId: newProj.id,
      projects: [...prev.projects, newProj],
    }));
    setSelectedWorkspaceId(newProj.id);
    setActiveContentId('');
    setActiveStoryId('');
    setActiveSlideIndex(0);
    setSelectedOverlayId(null);
    setContentFilter('all');
  };

  const handleOpenWorkspaceInEditor = (projectId: string) => {
    handleSelectProject(projectId);
    setSelectedWorkspaceId(projectId);
    setStudioMode('profile_view');
    setMobileView('edit');
  };

  const handleUpdateProjectMeta = (
    projectId: string,
    patch: { name?: string; description?: string; accentColor?: string }
  ) => {
    const nowIso = new Date().toISOString();
    setRootState((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) =>
        proj.id === projectId ? { ...proj, ...patch, updatedAt: nowIso } : proj
      ),
    }));
  };

  const handleRenameProject = (projectId: string, name: string) => {
    handleUpdateProjectMeta(projectId, { name });
  };

  const handleDuplicateProject = (projectId: string) => {
    const target = rootState.projects.find((p) => p.id === projectId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const cloned: ProjectWorkspace = JSON.parse(JSON.stringify(target));
    cloned.id = `project_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    cloned.name = `${cloned.name} (Copy)`;
    cloned.createdAt = nowIso;
    cloned.updatedAt = nowIso;
    const activeProf =
      cloned.profiles.find((p) => p.id === cloned.activeProfileId) ||
      cloned.profiles[0];
    setRootState((prev) => ({
      activeProjectId: cloned.id,
      projects: [...prev.projects, cloned],
    }));
    setSelectedWorkspaceId(cloned.id);
    setActiveContentId(activeProf?.contents[0]?.id || '');
    setActiveStoryId(activeProf?.stories[0]?.id || '');
    setActiveSlideIndex(0);
    setSelectedOverlayId(null);
  };

  const executeResetProject = (projectId: string) => {
    const target = rootState.projects.find((p) => p.id === projectId);
    if (!target) return;
    const blank = createBlankProject(target.name);
    const nowIso = new Date().toISOString();
    const resetProj: ProjectWorkspace = {
      ...blank,
      id: target.id,
      name: target.name,
      description: target.description || '',
      accentColor: target.accentColor || '#007AFF',
      createdAt: target.createdAt,
      updatedAt: nowIso,
    };
    setRootState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? resetProj : p)),
    }));
    if (rootState.activeProjectId === projectId) {
      setActiveContentId('');
      setActiveStoryId('');
      setActiveSlideIndex(0);
      setSelectedOverlayId(null);
      setContentFilter('all');
    }
  };

  const executeDeleteProject = (projectId: string) => {
    if (rootState.projects.length <= 1) return;
    const idx = rootState.projects.findIndex((p) => p.id === projectId);
    const nextProjects = rootState.projects.filter((p) => p.id !== projectId);
    const nextActive =
      rootState.activeProjectId === projectId
        ? nextProjects[Math.max(0, idx - 1)] || nextProjects[0]
        : nextProjects.find((p) => p.id === rootState.activeProjectId) ||
          nextProjects[0];
    const nextProf =
      nextActive.profiles.find((p) => p.id === nextActive.activeProfileId) ||
      nextActive.profiles[0];
    setRootState({
      activeProjectId: nextActive.id,
      projects: nextProjects,
    });
    if (selectedWorkspaceId === projectId) {
      setSelectedWorkspaceId(nextActive.id);
    }
    setActiveContentId(nextProf?.contents[0]?.id || '');
    setActiveStoryId(nextProf?.stories[0]?.id || '');
    setActiveSlideIndex(0);
    setSelectedOverlayId(null);
  };

  // Profile bank CRUD (scoped to active Proyek)
  const handleSelectProfile = (id: string) => {
    const nextProf = activeProject.profiles.find((p) => p.id === id);
    updateActiveProject((proj) => ({ ...proj, activeProfileId: id }));
    setActiveContentId(nextProf?.contents[0]?.id || '');
    setActiveStoryId(nextProf?.stories[0]?.id || '');
    setActiveSlideIndex(0);
  };

  const handleCreateNewProfile = (username?: string, displayName?: string) => {
    const blank = getBlankProfileState(activeProject.profiles.length + 1);
    if (username) {
      blank.profile.username = username.replace(/^@+/, '');
    }
    if (displayName) {
      blank.profile.displayName = displayName;
    }
    updateActiveProject((proj) => ({
      ...proj,
      activeProfileId: blank.id,
      profiles: [...proj.profiles, blank],
    }));
    setActiveContentId(blank.contents[0]?.id || '');
    setActiveStoryId(blank.stories[0]?.id || '');
    setActiveSlideIndex(0);
    setStudioMode('profiles');
    setMobileView('edit');
  };

  const handleUpdateProfileIdentityById = (
    id: string,
    patch: { username?: string; displayName?: string }
  ) => {
    updateActiveProject((proj) => ({
      ...proj,
      profiles: proj.profiles.map((p) =>
        p.id === id ? { ...p, profile: { ...p.profile, ...patch } } : p
      ),
    }));
  };

  const handleDuplicateProfileById = (id: string) => {
    const target = activeProject.profiles.find((p) => p.id === id);
    if (!target) return;
    const cloned: IGProfileState = JSON.parse(JSON.stringify(target));
    cloned.id = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    cloned.profile.username = `${cloned.profile.username || 'user'}_copy`;
    cloned.profile.displayName = `${cloned.profile.displayName || 'Profile'} (Copy)`;
    updateActiveProject((proj) => ({
      ...proj,
      activeProfileId: cloned.id,
      profiles: [...proj.profiles, cloned],
    }));
    setActiveContentId(cloned.contents[0]?.id || '');
    setActiveStoryId(cloned.stories[0]?.id || '');
    setActiveSlideIndex(0);
  };

  const executeDeleteProfileById = (profileId: string) => {
    if (activeProject.profiles.length <= 1) return;
    const idx = activeProject.profiles.findIndex((p) => p.id === profileId);
    const nextProfiles = activeProject.profiles.filter((p) => p.id !== profileId);
    const nextActive =
      activeProject.activeProfileId === profileId
        ? nextProfiles[Math.max(0, idx - 1)] || nextProfiles[0]
        : nextProfiles.find((p) => p.id === activeProject.activeProfileId) ||
          nextProfiles[0];
    updateActiveProject((proj) => ({
      ...proj,
      activeProfileId: nextActive.id,
      profiles: nextProfiles,
    }));
    setActiveContentId(nextActive.contents[0]?.id || '');
    setActiveStoryId(nextActive.stories[0]?.id || '');
    setActiveSlideIndex(0);
  };

  const openInfoBackup = (tab: InfoBackupTab = 'guide') => {
    setBackupModalTab(tab);
    setBackupModalOpen(true);
  };

  const executeResetDefault = () => {
    try {
      localStorage.removeItem(PROJECTS_STORAGE_KEY);
      localStorage.removeItem(WORKSPACE_STORAGE_KEY);
      LEGACY_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {}
    void idbClearAll();
    setIdbCacheBytes(0);
    const defProject = getDefaultProjectState();
    const defProfile = defProject.profiles[0];
    setRootState({ activeProjectId: defProject.id, projects: [defProject] });
    setSelectedWorkspaceId(defProject.id);
    setActiveContentId(defProfile.contents[0]?.id || '');
    setActiveStoryId(defProfile.stories[0]?.id || '');
    setActiveSlideIndex(0);
    setSelectedOverlayId(null);
    setContentFilter('all');
    setStudioMode('workspace');
    setProfileViewTab('highlights');
  };

  // Google Sign-In / Sign-Out (auto-pull newest Drive JSON on login, confirm-and-clear all local data on logout)
  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setDriveStatusMessage(null);
    setCloudSyncError(null);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setGoogleUser(user);
      setHasDriveToken(true);
      await pullLatestFromDrive(accessToken);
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

  const handleRequestGoogleSignOut = () => {
    setPendingConfirm({ type: 'sign_out_clear' });
  };

  const executeGoogleSignOutAndClear = async () => {
    isSigningOutRef.current = true;
    clearPendingAutosync();
    hasInitialPullCompletedRef.current = false;
    autosyncFileIdRef.current = null;
    lastSyncedJsonRef.current = '';
    try {
      await signOutGoogle();
    } finally {
      setGoogleUser(null);
      setHasDriveToken(false);
      setDriveBackups([]);
      setDriveAssetsCount(0);
      setAssetPickerOpen(false);
      setBackupModalOpen(false);
      setProfileBankOpen(false);
      setProjectManagerOpen(false);
      setDriveReorganizeResult(null);
      setCloudSyncState('offline');
      setCloudSyncError(null);
      setLastSyncedAt(null);
      await idbClearAll();
      setIdbCacheBytes(0);
      executeResetDefault();
      setSaveStatusText('Data lokal dibersihkan (placeholder)');
      setDriveStatusMessage({
        text: 'Anda telah keluar dari Google dan seluruh data lokal serta cache gambar dibersihkan kembali ke placeholder.',
      });
      isSigningOutRef.current = false;
    }
  };

  // Apply image + optional Drive file ID to exact slot (profile, highlight, content slide, story)
  const applyImageToSlot = useCallback(
    (
      req: {
        targetType: CropRequest['targetType'];
        targetIndex: number;
        contentId?: string;
        storyId?: string;
      },
      dataUrl: string,
      driveFileId?: string,
      aspectRatio?: PostAspectRatio
    ) => {
      updateActiveProfile((prev) => {
        if (req.targetType === 'avatar') {
          return {
            ...prev,
            profile: {
              ...prev.profile,
              avatar: dataUrl,
              avatarDriveFileId: driveFileId,
            },
          };
        }
        if (req.targetType === 'viewer_avatar') {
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
        if (req.targetType === 'highlight') {
          const nextItems = prev.highlightsConfig.items.map((item, idx) =>
            idx === req.targetIndex ? { ...item, img: dataUrl, driveFileId } : item
          );
          return {
            ...prev,
            highlightsConfig: { ...prev.highlightsConfig, items: nextItems },
          };
        }
        if (req.targetType === 'story') {
          const targetStoryId = req.storyId || activeStoryId || prev.stories[0]?.id;
          return {
            ...prev,
            stories: prev.stories.map((st) =>
              st.id === targetStoryId
                ? { ...st, img: dataUrl, driveFileId, backgroundMode: 'image' }
                : st
            ),
          };
        }
        if (
          req.targetType === 'post' ||
          req.targetType === 'feed' ||
          req.targetType === 'reel' ||
          req.targetType === 'tagged'
        ) {
          const targetContentId =
            req.contentId || activeContentId || prev.contents[0]?.id;
          return {
            ...prev,
            contents: prev.contents.map((item) => {
              if (item.id !== targetContentId) return item;
              const nextRatio: ContentAspectRatio =
                aspectRatio || item.aspectRatio || '4:5';
              const currentPhotos = item.photos || [];
              let nextPhotos = currentPhotos;
              if (req.targetIndex < currentPhotos.length) {
                nextPhotos = currentPhotos.map((sl, i) =>
                  i === req.targetIndex
                    ? { ...sl, img: dataUrl, aspectRatio: nextRatio, driveFileId }
                    : sl
                );
              } else if (currentPhotos.length < MAX_POST_SLIDES) {
                nextPhotos = [
                  ...currentPhotos,
                  {
                    id: `slide_${Date.now()}_${Math.random()
                      .toString(36)
                      .slice(2, 6)}`,
                    img: dataUrl,
                    aspectRatio: nextRatio,
                    driveFileId,
                  },
                ];
              }
              return {
                ...item,
                aspectRatio: aspectRatio ? nextRatio : item.aspectRatio,
                photos: nextPhotos,
              };
            }),
          };
        }
        return prev;
      });
      if (
        req.targetType === 'post' ||
        req.targetType === 'feed' ||
        req.targetType === 'reel' ||
        req.targetType === 'tagged'
      ) {
        setActiveSlideIndex(Math.min(req.targetIndex, MAX_POST_SLIDES - 1));
      }
    },
    [activeContentId, activeStoryId, updateActiveProfile]
  );

  // Cropper & Upload flow
  const triggerCropUpload = (
    targetType: CropRequest['targetType'],
    targetIndex = 0,
    extra?: { contentId?: string; storyId?: string }
  ) => {
    setCropRequest({
      targetType,
      targetIndex,
      contentId: extra?.contentId,
      storyId: extra?.storyId,
    });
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
    if (
      cropRequest.targetType === 'post' ||
      cropRequest.targetType === 'feed' ||
      cropRequest.targetType === 'reel' ||
      cropRequest.targetType === 'tagged'
    ) {
      const target = activeProfile.contents.find(
        (c) => c.id === (cropRequest.contentId || activeContentId)
      );
      if (target?.aspectRatio === '1:1') return '1:1';
      return '4:5';
    }
    return '1:1';
  };

  const handleConfirmCrop = async (output: CropOutput) => {
    if (!cropRequest) return;
    let uploadedDriveFileId: string | undefined;
    const token = getCachedDriveToken();

    if (token && googleUser) {
      try {
        const handle = (activeProfile.profile.username || 'profile')
          .replace(/[^a-z0-9]/gi, '_')
          .toLowerCase();
        const category = mapCropTargetToDriveCategory(cropRequest.targetType);
        const assetName = `${handle}_${cropRequest.targetType}_${
          cropRequest.targetIndex + 1
        }_${Date.now()}.webp`;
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
      cropRequest,
      output.dataUrl,
      uploadedDriveFileId,
      cropRequest.targetType === 'feed' ||
        cropRequest.targetType === 'tagged' ||
        cropRequest.targetType === 'post'
        ? output.aspectRatio
        : undefined
    );

    setCropRequest(null);
    setCropImageEl(null);
  };

  // Drive Asset Picker handlers
  const openDriveAssetPicker = (
    targetType?: CropRequest['targetType'],
    targetIndex = 0,
    extra?: { contentId?: string; storyId?: string }
  ) => {
    if (targetType) {
      setAssetPickContext({
        targetType,
        targetIndex,
        defaultCategory: mapCropTargetToDriveCategory(targetType),
        contentId: extra?.contentId,
        storyId: extra?.storyId,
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
    applyImageToSlot(context, dataUrl, asset.id);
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
        contentId: context.contentId,
        storyId: context.storyId,
      });
      setCropImageEl(img);
    };
    img.src = dataUrl;
  };

  // Export JPG Only (opens choice modal without auto-downloading)
  const handleExportJpg = async () => {
    setRenderDriveSaveState('idle');
    setRenderDriveSaveMessage(null);

    if (studioMode === 'story') {
      const storyEl = storyCaptureAreaRef.current;
      if (!storyEl) return;
      setIsRendering(true);
      try {
        const rendered = await renderPhoneViewportImage({
          captureArea: storyEl,
          theme: 'dark',
          username: activeProfile.profile.username,
          filePrefix: 'ig_story',
          fixedHeight: 'auto',
        });
        setRenderResult(rendered);
      } catch (err) {
        console.error('Render story gagal:', err);
      } finally {
        setIsRendering(false);
      }
      return;
    }

    if (studioMode === 'content') {
      const postCaptureArea = postCaptureAreaRef.current;
      if (!postCaptureArea) return;
      setIsRendering(true);
      try {
        const rendered = await renderPhoneViewportImage({
          captureArea: postCaptureArea,
          theme: activeProfile.profileTheme,
          username: activeProfile.profile.username,
          filePrefix: 'ig_post',
          fixedHeight: 'auto',
        });
        setRenderResult(rendered);
      } catch (err) {
        console.error('Render konten gagal:', err);
      } finally {
        setIsRendering(false);
      }
      return;
    }

    if (studioMode === 'comment') {
      const commentArea = commentCaptureAreaRef.current;
      if (!commentArea) return;
      setIsRendering(true);
      try {
        const rendered = await renderPhoneViewportImage({
          captureArea: commentArea,
          scrollContainer: commentScrollContainerRef.current,
          scrollContent: commentScrollContentRef.current,
          theme: activeProfile.profileTheme,
          username: activeProfile.profile.username,
          filePrefix: 'ig_comment',
          fixedHeight: 790,
        });
        setRenderResult(rendered);
      } catch (err) {
        console.error('Render komentar gagal:', err);
      } finally {
        setIsRendering(false);
      }
      return;
    }

    const captureArea = captureAreaRef.current;
    const scrollContainer = scrollContainerRef.current;
    const scrollContent = scrollContentRef.current;
    if (!captureArea || !scrollContainer || !scrollContent) return;

    setIsRendering(true);
    try {
      const rendered = await renderPhoneViewportImage({
        captureArea,
        scrollContainer,
        scrollContent,
        theme: activeProfile.profileTheme,
        username: activeProfile.profile.username,
        filePrefix: 'ig_profile',
        fixedHeight: 790,
      });
      setRenderResult(rendered);
    } catch (err) {
      console.error('Render gagal:', err);
    } finally {
      setIsRendering(false);
    }
  };

  const handleSaveRenderedJpgToDrive = async () => {
    if (!renderResult) return;
    const token = getCachedDriveToken();
    if (!token) {
      setHasDriveToken(false);
      setRenderDriveSaveState('error');
      setRenderDriveSaveMessage('Sesi Google Drive berakhir. Silakan login ulang.');
      return;
    }

    setRenderDriveSaveState('saving');
    setRenderDriveSaveMessage(null);
    try {
      const blob = dataUrlToBlob(renderResult.dataUrl);
      const saved = await uploadRenderedJpgToDrive(
        token,
        blob,
        renderResult.fileName
      );
      setRenderDriveSaveState('saved');
      setRenderDriveSaveMessage(`Tersimpan di Drive / ${saved.folderName}`);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearPendingAutosync();
        setHasDriveToken(false);
        setCloudSyncState('needs_relogin');
      }
      setRenderDriveSaveState('error');
      setRenderDriveSaveMessage(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan JPG ke Google Drive.'
      );
    }
  };

  // Local JSON Export / Import (v8 multi-Proyek with legacy fallback)
  const handleExportProjectById = (projectId: string) => {
    const targetProj = rootState.projects.find((p) => p.id === projectId);
    if (!targetProj) return;
    const safeProjectName = (targetProj.name || 'workspace').replace(
      /[^a-zA-Z0-9_-]/g,
      '_'
    );
    const payload = {
      app: 'Narrative Studio — Fake IG',
      version: 8,
      exportedAt: new Date().toISOString(),
      exportScope: 'single_project',
      activeProjectId: targetProj.id,
      projects: [targetProj],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `narrative_fake_ig_workspace_${safeProjectName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportLocalJson = (
    scope: 'all_projects' | 'active_project' | 'active_profile',
    baseName: string
  ) => {
    const cleanBase = (baseName || 'narrative_fake_ig_backup')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_');

    const safeProjectName = (activeProject.name || 'proyek').replace(
      /[^a-zA-Z0-9_-]/g,
      '_'
    );
    const safeHandle = (activeProfile.profile.username || 'profile').replace(
      /[^a-zA-Z0-9_-]/g,
      '_'
    );

    const payload =
      scope === 'active_profile'
        ? {
            app: 'Narrative Studio — Fake IG',
            version: 8,
            exportedAt: new Date().toISOString(),
            exportScope: 'single_profile',
            activeProfileId: activeProfile.id,
            profiles: [activeProfile],
          }
        : scope === 'active_project'
        ? {
            app: 'Narrative Studio — Fake IG',
            version: 8,
            exportedAt: new Date().toISOString(),
            exportScope: 'single_project',
            activeProjectId: activeProject.id,
            projects: [activeProject],
          }
        : {
            app: 'Narrative Studio — Fake IG',
            version: 8,
            exportedAt: new Date().toISOString(),
            exportScope: 'all_projects',
            activeProjectId: rootState.activeProjectId,
            projects: rootState.projects,
          };

    const fileName =
      scope === 'active_profile'
        ? `${cleanBase}_${safeHandle}.json`
        : scope === 'active_project'
        ? `${cleanBase}_proyek_${safeProjectName}.json`
        : `${cleanBase}_semua_${rootState.projects.length}_proyek.json`;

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

  // Full Drive asset hydration across all imported Proyek -> Profiles -> Avatars, Highlights, Contents & Stories
  const applyImportedJson = async (
    jsonText: string,
    fileName: string,
    mode: 'merge' | 'replace',
    driveTokenForHydration?: string | null
  ) => {
    try {
      const parsed: unknown = JSON.parse(jsonText);
      const fallbackName =
        fileName.replace(/\.json$/i, '').replace(/[_-]+/g, ' ').trim() ||
        'Proyek Impor';
      const importedProjects = parseImportedJsonToProjects(parsed, fallbackName);

      if (!importedProjects) {
        setDriveStatusMessage({
          text: 'Format file JSON tidak dikenali sebagai data Narrative Studio — Fake IG.',
          isError: true,
        });
        return;
      }

      if (importedProjects.length === 0) {
        setDriveStatusMessage({
          text: 'File JSON tersebut tidak berisi data proyek.',
          isError: true,
        });
        return;
      }

      const hydratedImported = await hydrateRawSnapshotFromIdbAndDrive(
        importedProjects.length > 0 ? { projects: importedProjects } : parsed,
        driveTokenForHydration,
        fetchDriveAssetAsDataUrl
      );
      const hydratedList =
        hydratedImported &&
        typeof hydratedImported === 'object' &&
        Array.isArray((hydratedImported as { projects?: unknown[] }).projects)
          ? (
              (hydratedImported as { projects: unknown[] }).projects
            ).map((proj, idx) => normalizeProjectObject(proj, idx))
          : importedProjects;
      importedProjects.splice(0, importedProjects.length, ...hydratedList);
      setIdbCacheBytes(await idbEstimateBytes());

      const targetProj =
        mode === 'replace'
          ? importedProjects[0]
          : importedProjects[importedProjects.length - 1];
      const targetProf =
        targetProj.profiles.find((p) => p.id === targetProj.activeProfileId) ||
        targetProj.profiles[0];

      setRootState((prev) => {
        if (mode === 'replace') {
          return {
            activeProjectId: importedProjects[0].id,
            projects: importedProjects,
          };
        }
        return {
          activeProjectId: targetProj.id,
          projects: [...prev.projects, ...importedProjects],
        };
      });
      setActiveContentId(targetProf?.contents[0]?.id || '');
      setActiveStoryId(targetProf?.stories[0]?.id || '');
      setActiveSlideIndex(0);
      setSelectedOverlayId(null);

      const totalProfiles = importedProjects.reduce(
        (acc, p) => acc + p.profiles.length,
        0
      );
      setDriveStatusMessage({
        text: `Berhasil memuat "${fileName}" (${importedProjects.length} proyek, ${totalProfiles} profile).`,
      });
    } catch {
      setDriveStatusMessage({
        text: 'File JSON rusak atau tidak valid.',
        isError: true,
      });
    }
  };

  // Google Drive Save / Overwrite / Load / Batch WebP Sync / Manual Folder Reorganize
  const executeSaveBackupToDrive = async (
    fileName: string,
    existingFileId?: string
  ) => {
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
        version: 8,
        exportedAt: new Date().toISOString(),
        exportScope: 'all_projects',
        activeProjectId: rootState.activeProjectId,
        projects: rootState.projects,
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

  const handleReorganizeDriveFolders = async () => {
    const token = getCachedDriveToken();
    if (!token) {
      setDriveStatusMessage({
        text: 'Silakan login dengan Google terlebih dahulu.',
        isError: true,
      });
      return;
    }

    setIsReorganizingDrive(true);
    setDriveReorganizeResult(null);
    try {
      const result = await reorganizeDriveFolders(token);
      setDriveReorganizeResult(result);
      setDriveStatusMessage({
        text:
          result.movedFiles > 0 || result.mergedFolders > 0 || result.removedFolders > 0
            ? `Folder Drive dirapikan: ${result.movedFiles} file dipindah, ${result.mergedFolders} folder digabung, ${result.removedFolders} folder kosong dihapus.`
            : 'Struktur folder Google Drive Anda sudah rapi.',
      });
      setAssetPickerRefresh((n) => n + 1);
      await refreshDriveFiles(token);
    } catch (err) {
      setDriveStatusMessage({
        text:
          err instanceof Error
            ? err.message
            : 'Gagal merapikan struktur folder Google Drive.',
        isError: true,
      });
    } finally {
      setIsReorganizingDrive(false);
    }
  };

  const handleRequestSaveBackupToDrive = (
    fileName: string,
    existingFileId?: string
  ) => {
    if (existingFileId) {
      setPendingConfirm({
        type: 'overwrite_drive',
        fileName,
        fileId: existingFileId,
      });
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

      for (let ci = 0; ci < nextProfile.contents.length; ci++) {
        const contentItem = nextProfile.contents[ci];
        const category = mapContentKindToDriveCategory(contentItem.kind);
        for (let si = 0; si < contentItem.photos.length; si++) {
          const sl = contentItem.photos[si];
          if (
            !sl.driveFileId &&
            sl.img &&
            !sl.img.startsWith('data:image/svg+xml')
          ) {
            const blob = await ensureWebpBlob(sl.img);
            const up = await uploadWebpAssetToDrive(
              token,
              blob,
              `${handle}_${contentItem.kind}_${ci + 1}_s${si + 1}.webp`,
              category
            );
            sl.driveFileId = up.fileId;
            uploadedCount++;
          }
        }
      }

      for (let sti = 0; sti < nextProfile.stories.length; sti++) {
        const st = nextProfile.stories[sti];
        if (
          st.backgroundMode === 'image' &&
          !st.driveFileId &&
          st.img &&
          !st.img.startsWith('data:image/svg+xml')
        ) {
          const blob = await ensureWebpBlob(st.img);
          const up = await uploadWebpAssetToDrive(
            token,
            blob,
            `${handle}_story_${sti + 1}.webp`,
            'Stories'
          );
          st.driveFileId = up.fileId;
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
        text:
          err instanceof Error
            ? err.message
            : 'Gagal memuat file dari Google Drive',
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
      } else if (pendingConfirm.type === 'sign_out_clear') {
        await executeGoogleSignOutAndClear();
      } else if (pendingConfirm.type === 'reset_workspace') {
        executeResetProject(pendingConfirm.projectId);
      } else if (pendingConfirm.type === 'delete_project') {
        executeDeleteProject(pendingConfirm.projectId);
      } else if (pendingConfirm.type === 'delete_profile') {
        executeDeleteProfileById(pendingConfirm.profileId);
      } else if (pendingConfirm.type === 'overwrite_drive') {
        await executeSaveBackupToDrive(
          pendingConfirm.fileName,
          pendingConfirm.fileId
        );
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
    if (pendingConfirm.type === 'sign_out_clear') {
      return {
        open: true,
        title: 'Sign-out & Bersihkan Semua Data Lokal?',
        description:
          'Saat keluar dari Google, seluruh Workspace, Profile, Fake Content, Fake Comment, Fake Story, dan cache gambar di IndexedDB pada browser ini akan dihapus kembali ke placeholder. Cadangan di Google Drive tetap aman.',
        confirmLabel: 'Sign-out & Bersihkan',
        destructive: true,
      };
    }
    if (pendingConfirm.type === 'reset_workspace') {
      const targetProj = rootState.projects.find(
        (p) => p.id === pendingConfirm.projectId
      );
      return {
        open: true,
        title: 'Reset Isi Workspace?',
        description: `Seluruh Profile, Fake Content, dan Fake Story di dalam "${
          targetProj?.name || 'workspace ini'
        }" akan dikosongkan ke 1 profil baru siap diisi.`,
        confirmLabel: 'Ya, Reset Isi',
        destructive: true,
      };
    }
    if (pendingConfirm.type === 'reset') {
      return {
        open: true,
        title: 'Reset ke Pengaturan Awal?',
        description:
          'Semua workspace dan perubahan profile yang tersimpan di browser akan dikembalikan ke placeholder bawaan.',
        confirmLabel: 'Ya, Reset Semua',
        destructive: true,
      };
    }
    if (pendingConfirm.type === 'delete_project') {
      const targetProj = rootState.projects.find(
        (p) => p.id === pendingConfirm.projectId
      );
      return {
        open: true,
        title: 'Hapus Proyek?',
        description: `Proyek "${
          targetProj?.name || 'ini'
        }" beserta seluruh Profile, Fake Content, dan Fake Story di dalamnya akan dihapus.`,
        confirmLabel: 'Hapus Proyek',
        destructive: true,
      };
    }
    if (pendingConfirm.type === 'delete_profile') {
      const targetProf = activeProject.profiles.find(
        (p) => p.id === pendingConfirm.profileId
      );
      return {
        open: true,
        title: 'Hapus Profile dari Database Profile?',
        description: `Profile @${
          targetProf?.profile.username || 'ini'
        } beserta seluruh konten & story-nya akan dihapus dari proyek "${activeProject.name}".`,
        confirmLabel: 'Hapus Profile',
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

  const canExportImage =
    studioMode === 'profile_view' ||
    (studioMode === 'content' && Boolean(activeContent)) ||
    (studioMode === 'comment' && Boolean(activeContent)) ||
    (studioMode === 'story' && Boolean(activeStory));

  const mobileListLabel =
    studioMode === 'content' || studioMode === 'comment'
      ? 'Konten'
      : studioMode === 'story'
      ? 'Story'
      : 'Profile';

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F2F7] text-[#1C1C1E]">
      {/* TOP MENU BAR: 4-MODULE FROSTED CUPERTINO HEADER */}
      <header className="relative lg:sticky lg:top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-black/[0.08]">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 xl:px-8 h-14 flex items-center justify-between gap-3">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setSelectedWorkspaceId(activeProject.id);
              setStudioMode('workspace');
              setMobileView('edit');
            }}
            className="font-[family-name:var(--font-jakarta)] text-[13px] sm:text-[17px] font-bold tracking-tight text-[#1C1C1E] truncate shrink-0"
          >
            <span className="md:hidden">Narrative IG</span>
            <span className="hidden md:inline">Narrative Studio — Fake IG</span>
          </a>

          {/* 5-Module Segmented Navigation (Desktop) */}
          <nav
            className="hidden md:flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px] shrink-0"
            role="tablist"
            aria-label="Menu Utama Studio"
          >
            {TOP_MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = studioMode === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStudioMode(mod.id);
                    if (mod.id === 'workspace') {
                      setSelectedWorkspaceId(activeProject.id);
                    }
                    if (
                      (mod.id === 'content' || mod.id === 'comment') &&
                      !activeContentId &&
                      activeProfile.contents[0]
                    ) {
                      setActiveContentId(activeProfile.contents[0].id);
                    }
                    if (mod.id === 'comment') {
                      setExpandedCommentIds([]);
                      setFocusedCommentId(null);
                      if (commentScrollContainerRef.current) {
                        commentScrollContainerRef.current.scrollTop = 0;
                      }
                    }
                    if (mod.id === 'story' && !activeStoryId && activeProfile.stories[0]) {
                      setActiveStoryId(activeProfile.stories[0].id);
                    }
                  }}
                  className={`min-h-[36px] px-3 lg:px-4 py-1 rounded-[8.5px] text-[13px] font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                    }`}
                  />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openInfoBackup('guide')}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 sm:px-3.5 text-[13px] font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Info & Backup (Panduan, Local Storage, JSON & Google Drive)"
            >
              <Info className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Info &amp; Backup</span>
            </button>

            <GoogleSignInButton
              user={googleUser}
              hasToken={hasDriveToken}
              isSigningIn={isSigningIn}
              onSignIn={handleGoogleSignIn}
              onSignOut={handleRequestGoogleSignOut}
            />
          </div>
        </div>

        {/* Mobile 6-Module Strip */}
        <div className="md:hidden px-2.5 pb-2">
          <div
            className="grid grid-cols-6 bg-[#767680]/[0.12] p-[3px] rounded-[11px] gap-0.5"
            role="tablist"
            aria-label="Menu Utama Mobile"
          >
            {TOP_MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = studioMode === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStudioMode(mod.id);
                    if (mod.id === 'workspace') {
                      setSelectedWorkspaceId(activeProject.id);
                    }
                    if (
                      (mod.id === 'content' || mod.id === 'comment') &&
                      !activeContentId &&
                      activeProfile.contents[0]
                    ) {
                      setActiveContentId(activeProfile.contents[0].id);
                    }
                    if (mod.id === 'comment') {
                      setExpandedCommentIds([]);
                      setFocusedCommentId(null);
                      if (commentScrollContainerRef.current) {
                        commentScrollContainerRef.current.scrollTop = 0;
                      }
                    }
                    setMobileView('edit');
                  }}
                  className={`min-h-[40px] px-0.5 py-1 rounded-[8px] text-[9.5px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
                      : 'text-[#636366]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                    }`}
                  />
                  <span className="leading-none truncate max-w-full">{mod.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* CONTEXTUAL SUB-TOOLBAR */}
      <WorkspaceToolbar
        studioMode={studioMode}
        activeProjectName={activeProject.name}
        activeProjectColor={activeProject.accentColor || '#007AFF'}
        projectsCount={rootState.projects.length}
        profilesCount={activeProject.profiles.length}
        activeProfile={activeProfile}
        profileTheme={activeProfile.profileTheme}
        isRendering={isRendering}
        canExportImage={canExportImage}
        onOpenWorkspacePage={() => {
          setSelectedWorkspaceId(activeProject.id);
          setStudioMode('workspace');
          setMobileView('edit');
        }}
        onOpenProfileBank={() => setProfileBankOpen(true)}
        onChangeTheme={(theme) =>
          updateActiveProfile((p) => ({ ...p, profileTheme: theme }))
        }
        onExportJpg={() => void handleExportJpg()}
      />

      {/* DEDICATED WORKSPACE PAGE OR 3-COLUMN STUDIO */}
      {studioMode === 'workspace' ? (
        <WorkspaceView
          projects={rootState.projects}
          activeProjectId={activeProject.id}
          selectedWorkspaceId={selectedWorkspaceId || activeProject.id}
          isGoogleLoggedIn={Boolean(googleUser)}
          cloudSyncState={cloudSyncState}
          lastSyncedAt={lastSyncedAt}
          syncErrorText={cloudSyncError}
          onSelectWorkspace={setSelectedWorkspaceId}
          onOpenInEditor={handleOpenWorkspaceInEditor}
          onCreateProject={handleCreateProject}
          onUpdateProjectMeta={handleUpdateProjectMeta}
          onDuplicateProject={handleDuplicateProject}
          onExportProjectJson={handleExportProjectById}
          onRequestResetProject={(projectId) =>
            setPendingConfirm({ type: 'reset_workspace', projectId })
          }
          onRequestDeleteProject={(projectId) =>
            setPendingConfirm({ type: 'delete_project', projectId })
          }
          onOpenInfoBackup={openInfoBackup}
          onReconnectDrive={() => void handleGoogleSignIn()}
        />
      ) : (
      <main className="flex-1 max-w-[1920px] w-full mx-auto px-4 sm:px-6 xl:px-8 py-5 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-[285px_minmax(0,1fr)_410px] xl:grid-cols-[310px_minmax(0,1fr)_430px] gap-5 xl:gap-6 items-start">
        {/* COLUMN 1: CONTEXT-AWARE SIDEBAR LIST */}
        <div
          className={
            mobileView === 'list' ? 'block' : 'hidden lg:block'
          }
        >
          <StudioSidebar
            studioMode={studioMode}
            profiles={workspace.profiles}
            activeProfile={activeProfile}
            activeContentId={activeContent?.id || ''}
            activeStoryId={activeStory?.id || ''}
            contentFilter={contentFilter}
            onSelectProfile={handleSelectProfile}
            onCreateProfile={() => handleCreateNewProfile()}
            onDuplicateProfile={handleDuplicateProfileById}
            onRequestDeleteProfile={(profileId) =>
              setPendingConfirm({ type: 'delete_profile', profileId })
            }
            onChangeContentFilter={setContentFilter}
            onSelectContent={(id) => {
              setActiveContentId(id);
              setActiveSlideIndex(0);
              setExpandedCommentIds([]);
              setFocusedCommentId(null);
              if (commentScrollContainerRef.current) {
                commentScrollContainerRef.current.scrollTop = 0;
              }
            }}
            onCreateContent={handleCreateContent}
            onDuplicateContent={handleDuplicateContent}
            onDeleteContent={handleDeleteContent}
            onReorderFeeds={handleReorderFeeds}
            onSelectStory={setActiveStoryId}
            onCreateStory={handleCreateStory}
            onDuplicateStory={handleDuplicateStory}
            onDeleteStory={handleDeleteStory}
            onAfterSelectMobile={() => setMobileView('edit')}
          />
        </div>

        {/* COLUMN 2: ACTIVE EDITOR CARD(S) */}
        <div
          className={`min-w-0 flex-col gap-5 ${
            mobileView === 'edit' ? 'flex' : 'hidden lg:flex'
          }`}
        >
        <section className="bg-white rounded-[24px] border border-black/[0.06] shadow-[0_1px_4px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col min-w-0">
          {/* Module-specific Editor Header for Fake Profile */}
          {studioMode === 'profile_view' && (
            <div
              className="grid grid-cols-3 border-b border-black/[0.06] bg-[#F2F2F7]/55"
              role="tablist"
              aria-label="Tab Pengaturan Fake Profile"
            >
              {(
                [
                  {
                    id: 'highlights',
                    label: 'Highlights & Grid',
                    icon: Sparkles,
                  },
                  { id: 'appearance', label: 'Tampilan & OS', icon: Palette },
                  {
                    id: 'embed',
                    label: 'Embed HTML',
                    icon: Code2,
                  },
                ] as {
                  id: FakeProfileEditorTab;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                }[]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = profileViewTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setProfileViewTab(tab.id)}
                    className={`min-h-[48px] px-2 sm:px-3 py-2 text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 border-b-2 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#1C1C1E] border-[#007AFF]'
                        : 'text-[#8E8E93] border-transparent hover:text-[#1C1C1E] hover:bg-white/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                      }`}
                    />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Module-specific Editor Header for Fake Content (unified flush underline bar) */}
          {studioMode === 'content' && activeContent && (
            <div
              className="grid grid-cols-2 sm:grid-cols-4 border-b border-black/[0.06] bg-[#F2F2F7]/55"
              role="tablist"
              aria-label="Tab Editor Konten"
            >
              {(
                [
                  { id: 'media', label: 'Konten & Slide', icon: ImageIcon },
                  { id: 'details', label: 'Detail & Aksi', icon: MessageSquareText },
                  { id: 'appearance', label: 'Tampilan & OS', icon: Palette },
                  { id: 'embed', label: 'Embed HTML', icon: Code2 },
                ] as {
                  id: ContentEditorTab;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                }[]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = contentEditorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setContentEditorTab(tab.id)}
                    className={`min-h-[48px] px-2 sm:px-3 py-2 text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 border-b-2 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#1C1C1E] border-[#007AFF]'
                        : 'text-[#8E8E93] border-transparent hover:text-[#1C1C1E] hover:bg-white/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                      }`}
                    />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Module-specific Editor Header for Fake Comment (2 tabs only, no Embed HTML) */}
          {studioMode === 'comment' && activeContent && (
            <div
              className="grid grid-cols-2 border-b border-black/[0.06] bg-[#F2F2F7]/55"
              role="tablist"
              aria-label="Tab Editor Komentar"
            >
              {(
                [
                  {
                    id: 'comments',
                    label: 'Daftar Komentar & Balasan',
                    icon: MessageCircle,
                  },
                  { id: 'appearance', label: 'Tampilan & OS', icon: Palette },
                ] as {
                  id: FakeCommentEditorTab;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                }[]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = commentEditorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCommentEditorTab(tab.id)}
                    className={`min-h-[48px] px-2 sm:px-3 py-2 text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 border-b-2 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#1C1C1E] border-[#007AFF]'
                        : 'text-[#8E8E93] border-transparent hover:text-[#1C1C1E] hover:bg-white/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                      }`}
                    />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Module-specific Editor Header for Fake Story (unified flush underline bar) */}
          {studioMode === 'story' && activeStory && (
            <div
              className="grid grid-cols-2 sm:grid-cols-4 border-b border-black/[0.06] bg-[#F2F2F7]/55"
              role="tablist"
              aria-label="Tab Editor Story"
            >
              {(
                [
                  { id: 'media', label: 'Media & Teks', icon: ImageIcon },
                  { id: 'header', label: 'Header & Interaksi', icon: UserCheck },
                  { id: 'appearance', label: 'Tampilan & OS', icon: Palette },
                  { id: 'embed', label: 'Embed HTML', icon: Code2 },
                ] as {
                  id: StoryEditorTab;
                  label: string;
                  icon: React.ComponentType<{ className?: string }>;
                }[]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = storyEditorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStoryEditorTab(tab.id)}
                    className={`min-h-[48px] px-2 sm:px-3 py-2 text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 border-b-2 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#1C1C1E] border-[#007AFF]'
                        : 'text-[#8E8E93] border-transparent hover:text-[#1C1C1E] hover:bg-white/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                      }`}
                    />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Editor Panel Body */}
          <div className="p-4 sm:p-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${studioMode}-${
                  studioMode === 'profile_view'
                    ? profileViewTab
                    : studioMode === 'content'
                    ? contentEditorTab
                    : studioMode === 'comment'
                    ? commentEditorTab
                    : studioMode === 'story'
                    ? storyEditorTab
                    : ''
                }`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* MODULE 1: PROFIL (Identity, Bio, Viewer Avatar) */}
                {studioMode === 'profiles' && (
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
                              ? String(getContentsByKind(p, 'feed').length)
                              : p.profile.postsCount,
                          },
                        }))
                      }
                      onTriggerAvatarUpload={() => triggerCropUpload('avatar', 0)}
                      onOpenAvatarDrivePicker={() =>
                        openDriveAssetPicker('avatar', 0)
                      }
                      onResetAvatar={() =>
                        updateActiveProfile((p) => ({
                          ...p,
                          profile: {
                            ...p.profile,
                            avatar: createSolidPlaceholderDataUrl(
                              240,
                              240,
                              '#CBD5E1'
                            ),
                            avatarDriveFileId: undefined,
                          },
                        }))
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

                    <div className="pt-4 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-2.5">
                      <span className="text-xs text-[#636366]">
                        Identitas ini otomatis dipakai di Fake Profile, Fake
                        Content, dan Fake Story.
                      </span>
                      <button
                        type="button"
                        onClick={() => setStudioMode('profile_view')}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold cursor-pointer"
                      >
                        <span>Lihat Fake Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* MODULE 2: FAKE PROFILE (No manual Feed/Reel/Tagged forms — auto-synced from Fake Content) */}
                {studioMode === 'profile_view' &&
                  profileViewTab === 'highlights' && (
                    <div className="space-y-6">
                      {/* Auto-Synced Content Summary Card */}
                      <div className="rounded-2xl bg-[#F2F2F7]/80 border border-black/[0.06] p-4 space-y-3.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#1C1C1E]">
                              Grid Konten Terhubung Otomatis
                            </h3>
                            <p className="text-[11.5px] text-[#636366] mt-0.5 leading-snug">
                              Feed, Reel, Tagged, dan angka Posts otomatis
                              diambil dari menu <strong>Fake Content</strong>.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStudioMode('content')}
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Kelola Konten</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setContentFilter('feed');
                              setStudioMode('content');
                            }}
                            className="bg-white rounded-xl p-2.5 border border-black/[0.05] hover:border-[#007AFF]/50 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-[#007AFF]">
                              <Images className="w-3.5 h-3.5" />
                              <span className="text-xs font-bold tabular-nums">
                                {feedCount}
                              </span>
                            </div>
                            <div className="text-[11px] font-semibold text-[#1C1C1E] mt-1">
                              Feed
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setContentFilter('reel');
                              setStudioMode('content');
                            }}
                            className="bg-white rounded-xl p-2.5 border border-black/[0.05] hover:border-[#007AFF]/50 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-[#5856D6]">
                              <Film className="w-3.5 h-3.5" />
                              <span className="text-xs font-bold tabular-nums">
                                {reelCount}
                              </span>
                            </div>
                            <div className="text-[11px] font-semibold text-[#1C1C1E] mt-1">
                              Reel
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setContentFilter('tagged');
                              setStudioMode('content');
                            }}
                            className="bg-white rounded-xl p-2.5 border border-black/[0.05] hover:border-[#007AFF]/50 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-[#34C759]">
                              <UserSquare2 className="w-3.5 h-3.5" />
                              <span className="text-xs font-bold tabular-nums">
                                {taggedCount}
                              </span>
                            </div>
                            <div className="text-[11px] font-semibold text-[#1C1C1E] mt-1">
                              Tagged
                            </div>
                          </button>
                        </div>

                        {/* Grid Display Settings */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-black/[0.05]">
                            <span className="text-xs font-medium text-[#1C1C1E]">
                              Auto-hitung Posts
                            </span>
                            <CupertinoSwitch
                              checked={activeProfile.autoSyncPosts}
                              onChange={(checked) =>
                                updateActiveProfile((p) => ({
                                  ...p,
                                  autoSyncPosts: checked,
                                }))
                              }
                              ariaLabel="Otomatis hitung jumlah postingan"
                            />
                          </div>

                          <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-black/[0.05]">
                            <span className="text-xs font-medium text-[#1C1C1E]">
                              Views di Grid Feed
                            </span>
                            <CupertinoSwitch
                              checked={activeProfile.showFeedViews !== false}
                              onChange={(checked) =>
                                updateActiveProfile((p) => ({
                                  ...p,
                                  showFeedViews: checked,
                                }))
                              }
                              ariaLabel="Tampilkan views di grid Feed"
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-black/[0.05]">
                            <span className="text-xs font-medium text-[#1C1C1E]">
                              Rasio Feed
                            </span>
                            <div className="flex bg-[#767680]/[0.12] p-[2px] rounded-lg">
                              {(['1:1', '4:5'] as PostAspectRatio[]).map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() =>
                                    updateActiveProfile((p) => ({
                                      ...p,
                                      feedGridRatio: r,
                                    }))
                                  }
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                                    activeProfile.feedGridRatio === r
                                      ? 'bg-white text-[#1C1C1E] shadow-sm'
                                      : 'text-[#636366]'
                                  }`}
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-black/[0.05]">
                            <span className="text-xs font-medium text-[#1C1C1E]">
                              Rasio Tagged
                            </span>
                            <div className="flex bg-[#767680]/[0.12] p-[2px] rounded-lg">
                              {(['1:1', '4:5'] as PostAspectRatio[]).map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() =>
                                    updateActiveProfile((p) => ({
                                      ...p,
                                      taggedGridRatio: r,
                                    }))
                                  }
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                                    activeProfile.taggedGridRatio === r
                                      ? 'bg-white text-[#1C1C1E] shadow-sm'
                                      : 'text-[#636366]'
                                  }`}
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Story Highlights Editor */}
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
                              highlightsConfig: {
                                ...p.highlightsConfig,
                                count,
                              },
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
                          onTriggerUpload={(idx) =>
                            triggerCropUpload('highlight', idx)
                          }
                          onOpenDrivePicker={(idx) =>
                            openDriveAssetPicker('highlight', idx)
                          }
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

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#636366]">
                        <span>
                          Perlu mengubah bio, foto profil, atau avatar viewer?
                        </span>
                        <button
                          type="button"
                          onClick={() => setStudioMode('profiles')}
                          className="font-semibold text-[#007AFF] hover:underline cursor-pointer"
                        >
                          Edit di menu Profile →
                        </button>
                      </div>
                    </div>
                  )}

                {studioMode === 'profile_view' &&
                  profileViewTab === 'appearance' && (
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

                {studioMode === 'profile_view' && profileViewTab === 'embed' && (
                  <EmbedHtmlEditor
                    studioMode="profile_view"
                    profileState={activeProfile}
                    onOpenPreview={(html) => setEmbedPreviewHtml(html)}
                  />
                )}

                {/* MODULE 3: FAKE CONTENT (Unified Feed / Reel / Tagged Editor) */}
                {studioMode === 'content' &&
                  (activeContent ? (
                    <ContentItemEditor
                      hideTabBar
                      profileState={activeProfile}
                      content={activeContent}
                      activeTab={contentEditorTab}
                      activeSlideIndex={activeSlideIndex}
                      isGoogleConnected={isGoogleConnected}
                      onChangeTab={setContentEditorTab}
                      onChangeSlideIndex={setActiveSlideIndex}
                      onUpdateContent={(patch) =>
                        handleUpdateContentItem(activeContent.id, patch)
                      }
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
                      onAddSlide={() => {
                        if (activeContent.photos.length >= MAX_POST_SLIDES) return;
                        const newSlide = createPostSlideItem(
                          activeContent.photos.length,
                          activeContent.aspectRatio
                        );
                        handleUpdateContentItem(activeContent.id, {
                          photos: [...activeContent.photos, newSlide],
                          feedType:
                            activeContent.kind === 'feed'
                              ? 'carousel'
                              : activeContent.feedType,
                        });
                        setActiveSlideIndex(activeContent.photos.length);
                      }}
                      onRemoveSlide={(idx) => {
                        if (activeContent.photos.length <= 1) return;
                        const nextPhotos = activeContent.photos.filter(
                          (_, i) => i !== idx
                        );
                        handleUpdateContentItem(activeContent.id, {
                          photos: nextPhotos,
                        });
                        setActiveSlideIndex((prev) =>
                          Math.min(prev, nextPhotos.length - 1)
                        );
                      }}
                      onMoveSlide={(fromIdx, toIdx) => {
                        const nextPhotos = reorderArray(
                          activeContent.photos,
                          fromIdx,
                          toIdx
                        );
                        handleUpdateContentItem(activeContent.id, {
                          photos: nextPhotos,
                        });
                        setActiveSlideIndex(toIdx);
                      }}
                      onTriggerUploadSlide={(slideIdx) => {
                        const targetType =
                          activeContent.kind === 'reel'
                            ? 'reel'
                            : activeContent.kind === 'tagged'
                            ? 'tagged'
                            : 'feed';
                        triggerCropUpload(targetType, slideIdx, {
                          contentId: activeContent.id,
                        });
                      }}
                      onOpenDrivePickerSlide={(slideIdx) => {
                        const targetType =
                          activeContent.kind === 'reel'
                            ? 'reel'
                            : activeContent.kind === 'tagged'
                            ? 'tagged'
                            : 'feed';
                        openDriveAssetPicker(targetType, slideIdx, {
                          contentId: activeContent.id,
                        });
                      }}
                      onOpenEmbedPreview={(html) => setEmbedPreviewHtml(html)}
                    />
                  ) : (
                    <div className="py-16 px-6 text-center space-y-3">
                      <LayoutGrid className="w-10 h-10 text-[#C7C7CC] mx-auto" />
                      <h3 className="text-sm font-semibold text-[#1C1C1E]">
                        Belum ada konten untuk @{activeProfile.profile.username}
                      </h3>
                      <p className="text-xs text-[#636366] max-w-sm mx-auto">
                        Tambahkan Feed, Reel, atau Tagged untuk langsung muncul
                        otomatis pada grid Fake Profile.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCreateContent('feed')}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Feed Pertama</span>
                      </button>
                    </div>
                  ))}

                {/* MODULE 4: FAKE COMMENT (Sheet Editor connected to Fake Content) */}
                {studioMode === 'comment' &&
                  (activeContent ? (
                    commentEditorTab === 'comments' ? (
                      <CommentsEditor
                        activeProfile={activeProfile}
                        allProfiles={workspace.profiles}
                        content={activeContent}
                        expandedCommentIds={expandedCommentIds}
                        focusedCommentId={focusedCommentId}
                        onFocusComment={setFocusedCommentId}
                        onToggleExpandRepliesInPreview={(commentId) =>
                          setExpandedCommentIds((prev) =>
                            prev.includes(commentId)
                              ? prev.filter((id) => id !== commentId)
                              : [...prev, commentId]
                          )
                        }
                        onUpdateComments={(nextComments) =>
                          handleUpdateContentItem(activeContent.id, {
                            comments: nextComments,
                          })
                        }
                      />
                    ) : (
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
                    )
                  ) : (
                    <div className="py-16 px-6 text-center space-y-3">
                      <MessageCircle className="w-10 h-10 text-[#C7C7CC] mx-auto" />
                      <h3 className="text-sm font-semibold text-[#1C1C1E]">
                        Belum ada konten untuk diberi komentar
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleCreateContent('feed')}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Feed Pertama</span>
                      </button>
                    </div>
                  ))}

                {/* MODULE 5: FAKE STORY (Multi-Project 9:16 Editor) */}
                {studioMode === 'story' &&
                  (activeStory ? (
                    <StoryEditor
                      hideTabBar
                      profileState={activeProfile}
                      story={activeStory}
                      activeTab={storyEditorTab}
                      selectedOverlayId={
                        activeStory.textOverlays.some((o) => o.id === selectedOverlayId)
                          ? selectedOverlayId
                          : null
                      }
                      isGoogleConnected={isGoogleConnected}
                      onChangeTab={setStoryEditorTab}
                      onSelectOverlay={setSelectedOverlayId}
                      onUpdateStory={(patch) =>
                        handleUpdateStoryItem(activeStory.id, patch)
                      }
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
                      onTriggerUploadStoryImage={() =>
                        triggerCropUpload('story', 0, {
                          storyId: activeStory.id,
                        })
                      }
                      onOpenDrivePickerStoryImage={() =>
                        openDriveAssetPicker('story', 0, {
                          storyId: activeStory.id,
                        })
                      }
                      onOpenEmbedPreview={(html) => setEmbedPreviewHtml(html)}
                    />
                  ) : (
                    <div className="py-16 px-6 text-center space-y-3">
                      <Sparkles className="w-10 h-10 text-[#C7C7CC] mx-auto" />
                      <h3 className="text-sm font-semibold text-[#1C1C1E]">
                        Belum ada proyek Story untuk @
                        {activeProfile.profile.username}
                      </h3>
                      <p className="text-xs text-[#636366] max-w-sm mx-auto">
                        Buat banyak proyek Instagram Story 9:16 dengan teks,
                        stiker, musik, Close Friends, dan mode viewer/owner.
                      </p>
                      <button
                        type="button"
                        onClick={handleCreateStory}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Buat Proyek Story Pertama</span>
                      </button>
                    </div>
                  ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* SEPARATE BOTTOM CARD FOR FAKE COMMENT (Input Komentar / Bar Komentar Bawah) */}
        {studioMode === 'comment' && activeContent && (
          <CommentBottomCard
            activeProfile={activeProfile}
            allProfiles={workspace.profiles}
            content={activeContent}
            activeTab={commentBottomTab}
            onChangeTab={setCommentBottomTab}
            onUpdateComments={(nextComments) =>
              handleUpdateContentItem(activeContent.id, {
                comments: nextComments,
              })
            }
            onUpdateComposer={(patch) =>
              handleUpdateContentItem(activeContent.id, patch)
            }
          />
        )}
        </div>

        {/* COLUMN 3: STICKY LIVE PREVIEW (Always mounted off-screen on mobile so PNG/JPG export always works) */}
        <aside
          className={`lg:sticky lg:top-[116px] ${
            mobileView === 'preview'
              ? 'block'
              : 'max-lg:fixed max-lg:w-[375px] max-lg:-left-[9999px] max-lg:top-0 max-lg:pointer-events-none'
          }`}
        >
          {studioMode === 'profiles' && (
            <ProfileOverviewCard
              profileState={activeProfile}
              onJumpToMode={(mode) => {
                setStudioMode(mode);
                setMobileView('edit');
              }}
            />
          )}

          {studioMode === 'profile_view' && (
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
              onSelectContentItem={handleSelectContentFromGrid}
            />
          )}

          {studioMode === 'content' &&
            (activeContent ? (
              <PostPreview
                profileState={activeProfile}
                content={activeContent}
                activeSlideIndex={activeSlideIndex}
                captureAreaRef={postCaptureAreaRef}
                onChangeSlideIndex={setActiveSlideIndex}
                onUpdateContent={(patch) =>
                  handleUpdateContentItem(activeContent.id, patch)
                }
                onEditSection={handleEditPostFromPreview}
              />
            ) : (
              <div className="bg-white rounded-[26px] border border-black/[0.06] p-8 text-center text-xs text-[#8E8E93]">
                Tambahkan konten untuk melihat pratinjau langsung.
              </div>
            ))}

          {studioMode === 'comment' &&
            (activeContent ? (
              <CommentPreview
                profileState={activeProfile}
                allProfiles={workspace.profiles}
                content={activeContent}
                expandedCommentIds={expandedCommentIds}
                focusedCommentId={focusedCommentId}
                captureAreaRef={commentCaptureAreaRef}
                scrollContainerRef={commentScrollContainerRef}
                scrollContentRef={commentScrollContentRef}
                onToggleExpandReplies={(commentId) =>
                  setExpandedCommentIds((prev) =>
                    prev.includes(commentId)
                      ? prev.filter((id) => id !== commentId)
                      : [...prev, commentId]
                  )
                }
                onToggleCommentLike={(commentId) =>
                  handleUpdateContentItem(activeContent.id, {
                    comments: (activeContent.comments || []).map((c) =>
                      c.id === commentId ? { ...c, isLiked: !c.isLiked } : c
                    ),
                  })
                }
                onToggleReplyLike={(commentId, replyId) =>
                  handleUpdateContentItem(activeContent.id, {
                    comments: (activeContent.comments || []).map((c) =>
                      c.id === commentId
                        ? {
                            ...c,
                            replies: (c.replies || []).map((r) =>
                              r.id === replyId ? { ...r, isLiked: !r.isLiked } : r
                            ),
                          }
                        : c
                    ),
                  })
                }
                onSelectComment={(commentId) => {
                  setFocusedCommentId(commentId);
                  setCommentEditorTab('comments');
                  setMobileView('edit');
                }}
                onClickComposerBar={() => {
                  setCommentBottomTab('composer_bar');
                  setMobileView('edit');
                }}
              />
            ) : (
              <div className="bg-white rounded-[26px] border border-black/[0.06] p-8 text-center text-xs text-[#8E8E93]">
                Tambahkan konten untuk melihat pratinjau komentar.
              </div>
            ))}

          {studioMode === 'story' &&
            (activeStory ? (
              <StoryPreview
                profileState={activeProfile}
                story={activeStory}
                captureAreaRef={storyCaptureAreaRef}
                selectedOverlayId={
                  activeStory.textOverlays.some((o) => o.id === selectedOverlayId)
                    ? selectedOverlayId
                    : null
                }
                onSelectOverlay={setSelectedOverlayId}
                onUpdateStory={(patch) =>
                  handleUpdateStoryItem(activeStory.id, patch)
                }
                onEditSection={(sec) => {
                  setStoryEditorTab(sec);
                  setMobileView('edit');
                }}
              />
            ) : (
              <div className="bg-white rounded-[26px] border border-black/[0.06] p-8 text-center text-xs text-[#8E8E93]">
                Buat proyek Story untuk melihat pratinjau 9:16.
              </div>
            ))}
        </aside>
      </main>
      )}

      {/* MINIMALIST AUTO-YEAR FOOTER */}
      <footer className="max-w-[1920px] w-full mx-auto px-4 sm:px-6 xl:px-8 pt-2 pb-20 lg:pb-6 border-t border-black/[0.06] text-center">
        <p className="text-xs font-medium text-[#8E8E93] tabular-nums">
          &copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span> Narrative Studio Fake IG
        </p>
      </footer>

      {/* MOBILE 4-TAB BOTTOM NAVIGATION BAR (hidden on Workspace overview page) */}
      {studioMode !== 'workspace' && (
        <MobileBottomBar
          mobileView={mobileView}
          listLabel={mobileListLabel}
          onChangeView={setMobileView}
          onOpenExportSheet={() => setMobileExportOpen(true)}
        />
      )}

      {/* MOBILE EXPORT SHEET (JPG only) */}
      <MobileExportSheet
        open={mobileExportOpen}
        profileTheme={activeProfile.profileTheme}
        isRendering={isRendering}
        onClose={() => setMobileExportOpen(false)}
        onExportJpg={() => void handleExportJpg()}
        onChangeTheme={(theme) =>
          updateActiveProfile((p) => ({ ...p, profileTheme: theme }))
        }
      />

      {/* Hidden File Input for Images */}
      <input
        ref={hiddenImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageFilePicked}
      />

      {/* Cropper Modal */}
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

      {/* Drive Asset Picker Modal */}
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

      {/* Rendered JPG Modal */}
      <RenderResultModal
        result={renderResult}
        isGoogleConnected={isGoogleConnected}
        isSigningIn={isSigningIn}
        driveSaveState={renderDriveSaveState}
        driveSaveMessage={renderDriveSaveMessage}
        onClose={() => {
          setRenderResult(null);
          setRenderDriveSaveState('idle');
          setRenderDriveSaveMessage(null);
        }}
        onSaveToDrive={() => void handleSaveRenderedJpgToDrive()}
        onSignInGoogle={() => void handleGoogleSignIn()}
      />

      {/* Live Standalone Embed Preview Modal */}
      <EmbedPreviewModal
        htmlCode={embedPreviewHtml}
        onClose={() => setEmbedPreviewHtml(null)}
      />

      {/* Project (Workspace) Manager Modal */}
      <ProjectManagerModal
        open={projectManagerOpen}
        projects={rootState.projects}
        activeProjectId={activeProject.id}
        onClose={() => setProjectManagerOpen(false)}
        onSelectProject={handleSelectProject}
        onCreateProject={handleCreateProject}
        onRenameProject={handleRenameProject}
        onDuplicateProject={handleDuplicateProject}
        onRequestDeleteProject={(projectId) =>
          setPendingConfirm({ type: 'delete_project', projectId })
        }
      />

      {/* Standalone Info & Backup Modal (3 Tabs) */}
      <BackupManagerModal
        open={backupModalOpen}
        activeTab={backupModalTab}
        onTabChange={setBackupModalTab}
        projects={rootState.projects}
        activeProject={activeProject}
        storageBytes={storageBytes}
        idbCacheBytes={idbCacheBytes}
        googleUser={googleUser}
        hasDriveToken={hasDriveToken}
        isSigningIn={isSigningIn}
        driveBackups={driveBackups}
        driveAssetsCount={driveAssetsCount}
        isDriveLoading={isDriveLoading}
        isReorganizingDrive={isReorganizingDrive}
        driveReorganizeResult={driveReorganizeResult}
        driveStatusMessage={driveStatusMessage}
        onClose={() => setBackupModalOpen(false)}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleRequestGoogleSignOut}
        onExportLocalJson={handleExportLocalJson}
        onImportLocalJson={(txt, fname, mode) =>
          void applyImportedJson(txt, fname, mode)
        }
        onRefreshDriveFiles={() => void refreshDriveFiles()}
        onSaveBackupToDrive={handleRequestSaveBackupToDrive}
        onUploadAllWebpAssetsToDrive={() =>
          void handleUploadAllWebpAssetsToDrive()
        }
        onReorganizeDriveFolders={() => void handleReorganizeDriveFolders()}
        onOpenAssetGallery={() => openDriveAssetPicker()}
        onLoadBackupFromDrive={(file, mode) =>
          void handleLoadBackupFromDrive(file, mode)
        }
        onRequestDeleteDriveFile={(file) =>
          setPendingConfirm({
            type: 'delete_drive_backup',
            file,
          })
        }
        onRequestResetBrowser={() => setPendingConfirm({ type: 'reset' })}
      />

      {/* Shared Profile Bank Modal */}
      <ProfileBankModal
        open={profileBankOpen}
        profiles={activeProject.profiles}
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
          handleExportLocalJson('active_project', 'narrative_fake_ig_backup')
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
