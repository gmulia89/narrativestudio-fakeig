'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  X,
  Info,
  BookOpen,
  AlertTriangle,
  FileJson,
  Clock,
  FolderKanban,
  Smartphone,
  Camera,
  ShieldCheck,
} from 'lucide-react';
import type {
  DriveBackupFile,
  DriveReorganizeResult,
  InfoBackupTab,
  ProjectWorkspace,
} from '@/types/profile';
import SaveLoadDriveEditor from '@/components/editors/SaveLoadDriveEditor';

interface BackupManagerModalProps {
  open: boolean;
  activeTab: InfoBackupTab;
  onTabChange: (tab: InfoBackupTab) => void;
  projects: ProjectWorkspace[];
  activeProject: ProjectWorkspace;
  storageBytes: number;
  idbCacheBytes?: number;
  googleUser: User | null;
  hasDriveToken: boolean;
  isSigningIn: boolean;
  driveBackups: DriveBackupFile[];
  driveAssetsCount: number;
  isDriveLoading: boolean;
  isReorganizingDrive: boolean;
  driveReorganizeResult: DriveReorganizeResult | null;
  driveStatusMessage: { text: string; isError?: boolean } | null;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onExportLocalJson: (
    scope: 'all_projects' | 'active_project' | 'active_profile',
    baseName: string
  ) => void;
  onImportLocalJson: (
    jsonText: string,
    fileName: string,
    mode: 'merge' | 'replace'
  ) => void;
  onRefreshDriveFiles: () => void;
  onSaveBackupToDrive: (fileName: string, existingFileId?: string) => void;
  onUploadAllWebpAssetsToDrive: () => void;
  onReorganizeDriveFolders: () => void;
  onOpenAssetGallery: () => void;
  onLoadBackupFromDrive: (file: DriveBackupFile, mode: 'merge' | 'replace') => void;
  onRequestDeleteDriveFile: (file: DriveBackupFile) => void;
  onRequestResetBrowser: () => void;
}

const MODAL_TABS: {
  id: InfoBackupTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'guide',
    label: 'Panduan Penggunaan',
    shortLabel: 'Panduan',
    icon: BookOpen,
  },
  {
    id: 'storage',
    label: 'Peringatan Local Storage',
    shortLabel: 'Local Storage',
    icon: AlertTriangle,
  },
  {
    id: 'json',
    label: 'Backup JSON',
    shortLabel: 'Backup JSON',
    icon: FileJson,
  },
];

export default function BackupManagerModal({
  open,
  activeTab,
  onTabChange,
  projects,
  activeProject,
  storageBytes,
  idbCacheBytes = 0,
  googleUser,
  hasDriveToken,
  isSigningIn,
  driveBackups,
  driveAssetsCount,
  isDriveLoading,
  isReorganizingDrive,
  driveReorganizeResult,
  driveStatusMessage,
  onClose,
  onSignIn,
  onSignOut,
  onExportLocalJson,
  onImportLocalJson,
  onRefreshDriveFiles,
  onSaveBackupToDrive,
  onUploadAllWebpAssetsToDrive,
  onReorganizeDriveFolders,
  onOpenAssetGallery,
  onLoadBackupFromDrive,
  onRequestDeleteDriveFile,
  onRequestResetBrowser,
}: BackupManagerModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[4px] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Info dan Backup"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-[28px] sm:rounded-[24px] max-w-3xl w-full max-h-[90vh] flex flex-col border border-black/[0.08] shadow-2xl overflow-hidden"
          >
            {/* Mobile Grabber */}
            <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
              <div className="w-10 h-1 bg-[#C7C7CC] rounded-full" />
            </div>

            {/* Header */}
            <div className="px-5 pt-4 pb-3 border-b border-black/[0.06] space-y-3 shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-2xl bg-[#007AFF]/10 flex items-center justify-center shrink-0">
                    <Info className="w-4.5 h-4.5 text-[#007AFF]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#1C1C1E] truncate">
                      Info &amp; Backup
                    </h3>
                    <p className="text-xs text-[#636366] truncate">
                      Panduan, batas Local Storage, backup JSON, dan info sesi Google Drive.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full bg-[#F2F2F7] text-[#636366] hover:text-[#1C1C1E] shrink-0 cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* 3-Tab Segmented Switcher */}
              <div
                className="grid grid-cols-3 bg-[#767680]/[0.12] p-[3px] rounded-[11px] gap-0.5"
                role="tablist"
                aria-label="Tab Info dan Backup"
              >
                {MODAL_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onTabChange(tab.id)}
                      className={`min-h-[36px] px-2 py-1.5 rounded-[8.5px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                          : 'text-[#636366] hover:text-[#1C1C1E]'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                        }`}
                      />
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span className="sm:hidden truncate">{tab.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1">
              {activeTab === 'guide' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#F2F2F7]/65 border border-black/[0.06] space-y-2">
                    <h4 className="text-sm font-semibold text-[#1C1C1E]">
                      Alur Kerja Singkat Studio
                    </h4>
                    <p className="text-xs leading-relaxed text-[#3C3C43]">
                      Aplikasi ini dibagi menjadi 5 menu utama di bagian atas agar skenario cerita Anda tetap terpisah dan mudah dikelola:
                    </p>
                    <ol className="list-decimal pl-5 space-y-1.5 text-xs leading-relaxed text-[#3C3C43]">
                      <li>
                        <strong>Workspace:</strong> Pisahkan proyek atau skenario cerita. Setiap workspace baru berisi 1 profil kosong siap diisi, tanpa konten atau story lama.
                      </li>
                      <li>
                        <strong>Profile:</strong> Atur identitas akun (username, nama tampilan, bio, foto profil, angka pengikut, dan status tombol Follow seperti <em>Following</em>, <em>Private</em>, atau <em>Requested</em>).
                      </li>
                      <li>
                        <strong>Fake Profile:</strong> Kelola Highlights, tema terang/gelap ponsel, tampilan iOS/Android, serta kode Embed HTML.
                      </li>
                      <li>
                        <strong>Fake Content:</strong> Buat postingan Feed (single/carousel), Reels, dan Tagged lengkap dengan caption dan interaksi.
                      </li>
                      <li>
                        <strong>Fake Story:</strong> Susun slide Story dengan latar gambar/gradien, stiker, musik, dan teks yang bisa digeser.
                      </li>
                    </ol>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-white border border-black/[0.08] space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1C1E]">
                        <FolderKanban className="w-4 h-4 text-[#007AFF]" />
                        <span>Penanda &amp; Pencarian Workspace</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#636366]">
                        Berikan nama, catatan, dan warna penanda pada tiap workspace di halaman <strong>Workspace</strong> agar mudah dikenali. Klik penunjuk workspace di toolbar kiri kapan saja untuk kembali ke daftar.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-black/[0.08] space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1C1E]">
                        <Smartphone className="w-4 h-4 text-[#007AFF]" />
                        <span>Mode Private &amp; Requested</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#636366]">
                        Saat tombol Follow diatur ke <strong>Private</strong> atau <strong>Requested</strong>, tab Feeds, Reels, dan Tagged otomatis terkunci dan Highlights disembunyikan sementara.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-black/[0.08] space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1C1E]">
                        <Camera className="w-4 h-4 text-[#007AFF]" />
                        <span>Render Gambar JPG Tajam</span>
                      </div>
                      <p className="text-[13px] leading-relaxed text-[#636366]">
                        Gunakan tombol <strong>Simpan ke JPG</strong> di toolbar untuk mengunduh tangkapan layar resolusi tajam 2x dalam format JPG untuk Profile, Content, maupun Story.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-black/[0.08] space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1C1E]">
                        <ShieldCheck className="w-4 h-4 text-[#34C759]" />
                        <span>Privasi Saat Sign-Out</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#636366]">
                        Saat menekan <strong>Sign-out Google</strong>, aplikasi akan meminta konfirmasi sebelum membersihkan seluruh data lokal ke placeholder. Cadangan di Google Drive tetap aman.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-[#EAB308]/45 bg-[#FEF9C3] text-[#1C1C1E] flex items-start gap-2.5 text-xs leading-relaxed">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#1C1C1E]" />
                    <p>
                      <strong>Pengingat Google Drive:</strong> Kunci akses Google Drive hanya berlaku sementara (±<strong>1 jam</strong> atau sampai halaman di-<strong>refresh</strong>). Jika Anda me-refresh halaman, cukup masuk kembali (relogin) lewat tombol Google di kanan atas.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'storage' && (
                <SaveLoadDriveEditor
                  section="storage"
                  projects={projects}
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
                  onSignIn={onSignIn}
                  onSignOut={onSignOut}
                  onExportLocalJson={onExportLocalJson}
                  onImportLocalJson={onImportLocalJson}
                  onRefreshDriveFiles={onRefreshDriveFiles}
                  onSaveBackupToDrive={onSaveBackupToDrive}
                  onUploadAllWebpAssetsToDrive={onUploadAllWebpAssetsToDrive}
                  onReorganizeDriveFolders={onReorganizeDriveFolders}
                  onOpenAssetGallery={onOpenAssetGallery}
                  onLoadBackupFromDrive={onLoadBackupFromDrive}
                  onRequestDeleteDriveFile={onRequestDeleteDriveFile}
                  onRequestResetBrowser={onRequestResetBrowser}
                />
              )}

              {activeTab === 'json' && (
                <SaveLoadDriveEditor
                  section="json"
                  projects={projects}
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
                  onSignIn={onSignIn}
                  onSignOut={onSignOut}
                  onExportLocalJson={onExportLocalJson}
                  onImportLocalJson={onImportLocalJson}
                  onRefreshDriveFiles={onRefreshDriveFiles}
                  onSaveBackupToDrive={onSaveBackupToDrive}
                  onUploadAllWebpAssetsToDrive={onUploadAllWebpAssetsToDrive}
                  onReorganizeDriveFolders={onReorganizeDriveFolders}
                  onOpenAssetGallery={onOpenAssetGallery}
                  onLoadBackupFromDrive={onLoadBackupFromDrive}
                  onRequestDeleteDriveFile={onRequestDeleteDriveFile}
                  onRequestResetBrowser={onRequestResetBrowser}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
