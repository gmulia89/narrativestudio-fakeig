'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Search,
  Pencil,
  Copy,
  Trash2,
  Check,
  X,
  ArrowUpRight,
  Download,
  RotateCcw,
  FolderOpen,
} from 'lucide-react';
import type { CloudSyncState, InfoBackupTab, ProjectWorkspace } from '@/types/profile';
import { WORKSPACE_ACCENT_COLORS } from '@/lib/defaults';

interface WorkspaceViewProps {
  projects: ProjectWorkspace[];
  activeProjectId: string;
  selectedWorkspaceId: string;
  isGoogleLoggedIn?: boolean;
  cloudSyncState?: CloudSyncState;
  lastSyncedAt?: string | null;
  syncErrorText?: string | null;
  onSelectWorkspace: (projectId: string) => void;
  onOpenInEditor: (projectId: string) => void;
  onCreateProject: (name: string) => void;
  onUpdateProjectMeta: (
    projectId: string,
    patch: { name?: string; description?: string; accentColor?: string }
  ) => void;
  onDuplicateProject: (projectId: string) => void;
  onExportProjectJson: (projectId: string) => void;
  onRequestResetProject: (projectId: string) => void;
  onRequestDeleteProject: (projectId: string) => void;
  onOpenInfoBackup: (tab: InfoBackupTab) => void;
  onReconnectDrive?: () => void;
}

function getWorkspaceCounts(proj: ProjectWorkspace) {
  const profilesCount = proj.profiles.length;
  const fakeProfilesCount = proj.profiles.filter(
    (p) =>
      (p.highlightsConfig?.items?.length || 0) > 0 ||
      Boolean(p.profile?.bio?.trim())
  ).length;
  let feedsCount = 0;
  let reelsCount = 0;
  let taggedCount = 0;
  let topCommentsCount = 0;
  let repliesCount = 0;
  for (const p of proj.profiles) {
    for (const c of p.contents || []) {
      if (c.kind === 'reel') reelsCount += 1;
      else if (c.kind === 'tagged') taggedCount += 1;
      else feedsCount += 1;
      for (const cm of c.comments || []) {
        topCommentsCount += 1;
        repliesCount += cm.replies?.length || 0;
      }
    }
  }
  const contentsCount = feedsCount + reelsCount + taggedCount;
  const commentsCount = topCommentsCount + repliesCount;
  const storiesCount = proj.profiles.reduce(
    (sum, p) => sum + (p.stories?.length || 0),
    0
  );
  return {
    profilesCount,
    fakeProfilesCount,
    contentsCount,
    feedsCount,
    reelsCount,
    taggedCount,
    commentsCount,
    topCommentsCount,
    repliesCount,
    storiesCount,
  };
}

function formatWorkspaceDate(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  const day = date.getUTCDate();
  const month = months[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export default function WorkspaceView({
  projects,
  activeProjectId,
  selectedWorkspaceId,
  isGoogleLoggedIn = false,
  cloudSyncState = 'offline',
  lastSyncedAt = null,
  syncErrorText = null,
  onSelectWorkspace,
  onOpenInEditor,
  onCreateProject,
  onUpdateProjectMeta,
  onDuplicateProject,
  onExportProjectJson,
  onRequestResetProject,
  onRequestDeleteProject,
  onOpenInfoBackup,
  onReconnectDrive,
}: WorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const selectedProject = useMemo(() => {
    return (
      projects.find((p) => p.id === selectedWorkspaceId) ||
      projects.find((p) => p.id === activeProjectId) ||
      projects[0]
    );
  }, [projects, selectedWorkspaceId, activeProjectId]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((proj) => {
      const nameMatch = proj.name.toLowerCase().includes(q);
      const descMatch = (proj.description || '').toLowerCase().includes(q);
      return nameMatch || descMatch;
    });
  }, [projects, searchQuery]);

  const selectedCounts = useMemo(
    () => (selectedProject ? getWorkspaceCounts(selectedProject) : null),
    [selectedProject]
  );

  const totalCounts = useMemo(() => {
    let contentsCount = 0;
    let feedsCount = 0;
    let reelsCount = 0;
    let taggedCount = 0;
    let commentsCount = 0;
    for (const proj of projects) {
      const c = getWorkspaceCounts(proj);
      contentsCount += c.contentsCount;
      feedsCount += c.feedsCount;
      reelsCount += c.reelsCount;
      taggedCount += c.taggedCount;
      commentsCount += c.commentsCount;
    }
    return { contentsCount, feedsCount, reelsCount, taggedCount, commentsCount };
  }, [projects]);

  const selectedAccent = selectedProject?.accentColor || '#007AFF';
  const selectedAccentLabel =
    WORKSPACE_ACCENT_COLORS.find(
      (c) => c.hex.toLowerCase() === selectedAccent.toLowerCase()
    )?.label || 'Kustom';

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateProject(trimmed);
    setNewName('');
    setIsCreating(false);
    setSearchQuery('');
  };

  const handleStartRename = (proj: ProjectWorkspace) => {
    setRenamingId(proj.id);
    setRenameDraft(proj.name);
  };

  const handleCommitRename = () => {
    if (!renamingId) return;
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onUpdateProjectMeta(renamingId, { name: trimmed });
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  const handleCancelRename = () => {
    setRenamingId(null);
    setRenameDraft('');
  };

  const formattedSyncTime = useMemo(() => {
    if (!lastSyncedAt) return '';
    const d = new Date(lastSyncedAt);
    if (Number.isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }, [lastSyncedAt]);

  return (
    <div className="flex-1 max-w-[1920px] w-full mx-auto px-4 sm:px-6 xl:px-8 py-5 pb-20 lg:pb-8 space-y-5">
      {/* FULL-WIDTH WARNING CARD (ONLY WHEN NOT LOGGED IN) */}
      {!isGoogleLoggedIn && (
        <div
          role="region"
          aria-label="Informasi Penyimpanan"
          className="w-full rounded-2xl bg-[#FEF9C3] border border-[#EAB308]/45 px-4 py-3.5 sm:px-5 text-[#1C1C1E] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="w-4.5 h-4.5 text-[#1C1C1E] shrink-0 mt-0.5" />
            <p className="text-[13.5px] leading-relaxed text-[#1C1C1E]">
              <strong>Penting:</strong> Aplikasi ini menyimpan seluruh draf di{' '}
              <strong>Local Storage</strong> browser perangkat ini (dapat hilang jika
              cache browser dibersihkan atau berganti perangkat). Masuk dengan{' '}
              <strong>akun Google</strong> untuk mencadangkan data ke Google Drive
              atau simpan file cadangan JSON secara berkala.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenInfoBackup('storage')}
            className="text-[13px] font-semibold text-[#1C1C1E] underline underline-offset-2 hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer pl-7 sm:pl-0"
          >
            Baca selengkapnya
          </button>
        </div>
      )}

      {/* Subtle one-line cloud sync feedback when logged in */}
      {isGoogleLoggedIn && cloudSyncState !== 'offline' && (
        <div
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-2 px-1 text-[13px] ${
            cloudSyncState === 'error'
              ? 'text-[#FF3B30]'
              : cloudSyncState === 'needs_relogin'
              ? 'text-[#9A6700]'
              : 'text-[#636366]'
          }`}
        >
          <span>
            {cloudSyncState === 'pulling' &&
              'Menarik data terbaru dari Google Drive…'}
            {cloudSyncState === 'pending' &&
              'Perubahan terdeteksi — Auto Sync ke Google Drive dalam 5 detik.'}
            {cloudSyncState === 'syncing' &&
              'Menyinkronkan ke Google Drive…'}
            {cloudSyncState === 'synced' &&
              `Tersinkron otomatis ke Google Drive${
                formattedSyncTime ? ` · ${formattedSyncTime}` : ''
              }`}
            {cloudSyncState === 'needs_relogin' &&
              'Sesi akses Google Drive berakhir setelah refresh atau 1 jam. Hubungkan ulang agar Auto Sync aktif kembali.'}
            {cloudSyncState === 'error' &&
              (syncErrorText || 'Gagal menyinkronkan ke Google Drive.')}
          </span>
          {(cloudSyncState === 'needs_relogin' || cloudSyncState === 'error') &&
            onReconnectDrive && (
              <button
                type="button"
                onClick={onReconnectDrive}
                className="font-semibold text-[#007AFF] hover:underline underline-offset-2 whitespace-nowrap cursor-pointer"
              >
                Hubungkan ulang Google Drive
              </button>
            )}
        </div>
      )}

      {/* 2-COLUMN WORKSPACE LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-[350px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)] gap-5 xl:gap-6 items-start">
        {/* LEFT COLUMN: SEARCHABLE SCROLLABLE WORKSPACE LIST */}
        <section
          aria-label="Daftar Workspace"
          className="bg-white rounded-2xl border border-black/[0.08] overflow-hidden flex flex-col"
        >
          <div className="px-4 py-4 border-b border-black/[0.06] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-[#1C1C1E] flex items-baseline gap-2">
                <span>Daftar Workspace</span>
                <span className="text-[13px] font-medium text-[#8E8E93] tabular-nums">
                  {projects.length}
                </span>
              </h2>
              <p className="text-[11.5px] text-[#636366] tabular-nums mt-0.5 truncate">
                {totalCounts.contentsCount} Fake Content · {totalCounts.commentsCount} Fake Comment
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsCreating((v) => !v);
                setNewName('');
              }}
              className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Baru</span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="px-3.5 py-2.5 border-b border-black/[0.06] bg-[#F2F2F7]/40">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[#8E8E93] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari workspace..."
                aria-label="Cari workspace"
                className="w-full h-10 pl-8.5 pr-8 text-[13.5px] bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#007AFF]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="w-6 h-6 flex items-center justify-center rounded-full text-[#8E8E93] hover:text-[#1C1C1E] absolute right-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Inline Create Form */}
          {isCreating && (
            <form
              onSubmit={handleSubmitCreate}
              className="px-3.5 py-3 border-b border-black/[0.06] bg-[#007AFF]/[0.04] space-y-2"
            >
              <label className="block text-[11px] font-semibold text-[#3C3C43]">
                Nama Workspace Baru
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Kampanye Akhir Tahun"
                  className="flex-1 min-w-0 h-9 px-3 text-xs bg-white border border-black/[0.1] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                />
                <button
                  type="submit"
                  disabled={!newName.trim()}
                  className="h-9 px-3 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-45 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Buat
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  aria-label="Batal"
                  className="h-9 w-9 flex items-center justify-center rounded-xl text-[#636366] hover:bg-black/[0.06] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-[#636366]">
                Workspace baru berisi 1 profil kosong siap diisi, konten dan story kosong.
              </p>
            </form>
          )}

          {/* Scrollable List */}
          <div className="max-h-[420px] lg:max-h-[calc(100vh-328px)] overflow-y-auto divide-y divide-black/[0.05]">
            {filteredProjects.length === 0 ? (
              <div className="px-4 py-10 text-center space-y-2">
                <FolderOpen className="w-7 h-7 text-[#C7C7CC] mx-auto" />
                <p className="text-xs font-medium text-[#3C3C43]">
                  Tidak ada workspace yang cocok dengan &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-[#007AFF] hover:underline cursor-pointer"
                >
                  Hapus pencarian
                </button>
              </div>
            ) : (
              filteredProjects.map((proj) => {
                const counts = getWorkspaceCounts(proj);
                const isSelected = selectedProject?.id === proj.id;
                const isActive = proj.id === activeProjectId;
                const isRenaming = renamingId === proj.id;
                const dotColor = proj.accentColor || '#007AFF';

                return (
                  <div
                    key={proj.id}
                    onClick={() => {
                      if (!isRenaming) onSelectWorkspace(proj.id);
                    }}
                    className={`px-3.5 py-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#007AFF]/[0.07]'
                        : 'hover:bg-[#F2F2F7]/70'
                    }`}
                  >
                    {isRenaming ? (
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommitRename();
                            if (e.key === 'Escape') handleCancelRename();
                          }}
                          className="flex-1 min-w-0 h-8 px-2.5 text-xs font-medium bg-white border border-[#007AFF] rounded-lg text-[#1C1C1E] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleCommitRename}
                          aria-label="Simpan nama"
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#007AFF] text-white hover:bg-[#0066D6] shrink-0 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelRename}
                          aria-label="Batal ubah nama"
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#E5E5EA] text-[#3C3C43] hover:bg-[#D1D1D6] shrink-0 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 mt-1"
                            style={{ backgroundColor: dotColor }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-sm truncate ${
                                isSelected
                                  ? 'font-semibold text-[#1C1C1E]'
                                  : 'font-medium text-[#1C1C1E]'
                              }`}
                            >
                              {proj.name}
                            </div>
                            <div className="mt-0.5 text-xs text-[#636366] tabular-nums truncate">
                              {counts.profilesCount} profile · {counts.contentsCount} konten ·{' '}
                              {counts.commentsCount} komentar
                              {isActive && (
                                <>
                                  {' · '}
                                  <span className="font-semibold text-[#007AFF]">
                                    Aktif
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#8E8E93] tabular-nums truncate">
                              {counts.feedsCount} feed · {counts.reelsCount} reels ·{' '}
                              {counts.taggedCount} tagged
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-0.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleStartRename(proj)}
                            title="Ubah nama workspace"
                            aria-label={`Ubah nama ${proj.name}`}
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#636366] hover:text-[#1C1C1E] hover:bg-black/[0.06] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateProject(proj.id)}
                            title="Duplikat workspace"
                            aria-label={`Duplikat ${proj.name}`}
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#636366] hover:text-[#1C1C1E] hover:bg-black/[0.06] transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={projects.length <= 1}
                            onClick={() => onRequestDeleteProject(proj.id)}
                            title={
                              projects.length <= 1
                                ? 'Minimal harus ada 1 workspace'
                                : 'Hapus workspace'
                            }
                            aria-label={`Hapus ${proj.name}`}
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#636366] hover:text-[#DC2626] hover:bg-[#DC2626]/10 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: CUSTOMIZATION, SUMMARY COUNTS & ACTIONS */}
        {selectedProject && selectedCounts ? (
          <section
            aria-label="Kustomisasi Workspace"
            className="bg-white rounded-2xl border border-black/[0.08] overflow-hidden"
          >
            {/* Top Bar */}
            <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: selectedAccent }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[#1C1C1E] truncate">
                    {selectedProject.name}
                  </h2>
                  <p className="text-xs text-[#636366] tabular-nums">
                    {selectedProject.id === activeProjectId
                      ? 'Workspace aktif di editor'
                      : 'Sedang ditinjau'}
                    {' · '}Diubah {formatWorkspaceDate(selectedProject.updatedAt)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenInEditor(selectedProject.id)}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Buka di Editor</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Summary Counts Row (flat hairline dividers, tabular-nums) */}
            <div className="grid grid-cols-2 md:grid-cols-5 border-y border-black/[0.06] bg-[#F2F2F7]/40">
              <div className="px-4 py-3.5 border-b md:border-b-0 border-r border-black/[0.06]">
                <div className="text-[11px] font-medium text-[#636366]">
                  Profile
                </div>
                <div className="mt-1 text-2xl font-semibold text-[#1C1C1E] tabular-nums leading-none">
                  {selectedCounts.profilesCount}
                </div>
                <div className="mt-1 text-[11px] text-[#8E8E93]">
                  identitas akun
                </div>
              </div>
              <div className="px-4 py-3.5 border-b md:border-b-0 md:border-r border-black/[0.06]">
                <div className="text-[11px] font-medium text-[#636366]">
                  Fake Profile
                </div>
                <div className="mt-1 text-2xl font-semibold text-[#1C1C1E] tabular-nums leading-none">
                  {selectedCounts.fakeProfilesCount}
                </div>
                <div className="mt-1 text-[11px] text-[#8E8E93]">
                  terisi bio/highlight
                </div>
              </div>
              <div className="px-4 py-3.5 border-b md:border-b-0 border-r border-black/[0.06]">
                <div className="text-[11px] font-medium text-[#636366]">
                  Fake Content
                </div>
                <div className="mt-1 text-2xl font-semibold text-[#1C1C1E] tabular-nums leading-none">
                  {selectedCounts.contentsCount}
                </div>
                <div className="mt-1 text-[11px] text-[#8E8E93] tabular-nums">
                  {selectedCounts.feedsCount} feed · {selectedCounts.reelsCount} reels ·{' '}
                  {selectedCounts.taggedCount} tagged
                </div>
              </div>
              <div className="px-4 py-3.5 border-b md:border-b-0 md:border-r border-black/[0.06]">
                <div className="text-[11px] font-medium text-[#636366]">
                  Fake Comment
                </div>
                <div className="mt-1 text-2xl font-semibold text-[#1C1C1E] tabular-nums leading-none">
                  {selectedCounts.commentsCount}
                </div>
                <div className="mt-1 text-[11px] text-[#8E8E93] tabular-nums">
                  {selectedCounts.topCommentsCount} utama · {selectedCounts.repliesCount} balasan
                </div>
              </div>
              <div className="col-span-2 md:col-span-1 px-4 py-3.5">
                <div className="text-[11px] font-medium text-[#636366]">
                  Fake Story
                </div>
                <div className="mt-1 text-2xl font-semibold text-[#1C1C1E] tabular-nums leading-none">
                  {selectedCounts.storiesCount}
                </div>
                <div className="mt-1 text-[11px] text-[#8E8E93]">
                  slide story tersimpan
                </div>
              </div>
            </div>

            {/* Customization Form */}
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="workspace-name-input"
                    className="block text-xs font-semibold text-[#3C3C43] mb-1.5"
                  >
                    Nama Workspace
                  </label>
                  <input
                    id="workspace-name-input"
                    type="text"
                    value={selectedProject.name}
                    onChange={(e) =>
                      onUpdateProjectMeta(selectedProject.id, {
                        name: e.target.value,
                      })
                    }
                    onBlur={(e) => {
                      if (!e.target.value.trim()) {
                        onUpdateProjectMeta(selectedProject.id, {
                          name: 'Workspace Tanpa Nama',
                        });
                      }
                    }}
                    placeholder="Nama workspace..."
                    className="w-full h-10 px-3 text-sm font-medium bg-[#F2F2F7]/55 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                    Warna Penanda ·{' '}
                    <span className="font-normal text-[#636366]">
                      {selectedAccentLabel}
                    </span>
                  </span>
                  <div className="h-10 flex items-center gap-2">
                    {WORKSPACE_ACCENT_COLORS.map((swatch) => {
                      const active =
                        selectedAccent.toLowerCase() === swatch.hex.toLowerCase();
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() =>
                            onUpdateProjectMeta(selectedProject.id, {
                              accentColor: swatch.hex,
                            })
                          }
                          title={swatch.label}
                          aria-label={`Pilih warna ${swatch.label}`}
                          aria-pressed={active}
                          className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                            active
                              ? 'scale-110 ring-2 ring-offset-2 ring-[#1C1C1E]/35'
                              : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="workspace-desc-input"
                  className="block text-xs font-semibold text-[#3C3C43] mb-1.5"
                >
                  Catatan Workspace
                </label>
                <textarea
                  id="workspace-desc-input"
                  rows={3}
                  value={selectedProject.description || ''}
                  onChange={(e) =>
                    onUpdateProjectMeta(selectedProject.id, {
                      description: e.target.value,
                    })
                  }
                  placeholder="Tulis catatan singkat, nama klien, ide cerita, atau pengingat untuk workspace ini..."
                  className="w-full px-3 py-2.5 text-xs sm:text-[13px] leading-relaxed bg-[#F2F2F7]/55 border border-black/[0.08] rounded-xl text-[#1C1C1E] placeholder:text-[#8E8E93] focus:bg-white focus:outline-none focus:border-[#007AFF] resize-y"
                />
              </div>

              {/* Action Row */}
              <div className="pt-4 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDuplicateProject(selectedProject.id)}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#636366]" />
                    <span>Duplikat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportProjectJson(selectedProject.id)}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#636366]" />
                    <span>Export JSON</span>
                  </button>
                </div>

                {/* Simple text + icon Reset & Delete actions */}
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onRequestResetProject(selectedProject.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#636366] hover:text-[#1C1C1E] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Isi</span>
                  </button>
                  <button
                    type="button"
                    disabled={projects.length <= 1}
                    onClick={() => onRequestDeleteProject(selectedProject.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DC2626] hover:opacity-75 disabled:opacity-35 disabled:pointer-events-none transition-opacity whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
