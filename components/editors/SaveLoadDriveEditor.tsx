'use client';

import React, { useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Download,
  Upload,
  HardDrive,
  RefreshCw,
  Trash2,
  FolderOpen,
  FileJson,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Search,
  FolderTree,
  FolderSync,
  RotateCcw,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import type {
  DriveBackupFile,
  DriveReorganizeResult,
  ProjectWorkspace,
} from '@/types/profile';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import InfoTooltip from '@/components/InfoTooltip';
import { formatBytesCompact } from '@/lib/webp';

interface SaveLoadDriveEditorProps {
  section?: 'all' | 'storage' | 'json';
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
  onSignIn: () => void;
  onSignOut: () => void;
  onExportLocalJson: (
    scope: 'all_projects' | 'active_project' | 'active_profile',
    baseName: string
  ) => void;
  onImportLocalJson: (jsonText: string, fileName: string, mode: 'merge' | 'replace') => void;
  onRefreshDriveFiles: () => void;
  onSaveBackupToDrive: (fileName: string, existingFileId?: string) => void;
  onUploadAllWebpAssetsToDrive: () => void;
  onReorganizeDriveFolders: () => void;
  onOpenAssetGallery: () => void;
  onLoadBackupFromDrive: (file: DriveBackupFile, mode: 'merge' | 'replace') => void;
  onRequestDeleteDriveFile: (file: DriveBackupFile) => void;
  onRequestResetBrowser: () => void;
}

export default function SaveLoadDriveEditor({
  section = 'all',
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
}: SaveLoadDriveEditorProps) {
  const showJson = section === 'all' || section === 'json';
  const showStorage = section === 'all' || section === 'storage';
  const [exportFileName, setExportFileName] = useState('narrative_fake_ig_backup');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const storageKb = Math.round(storageBytes / 1024);
  const maxKb = 5000;
  const pct = Math.min(100, Math.max(2, Math.round((storageKb / maxKb) * 100)));

  const totalProfiles = projects.reduce((acc, proj) => acc + proj.profiles.length, 0);

  const handleFileRead = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        onImportLocalJson(ev.target.result, file.name, importMode);
      }
    };
    reader.readAsText(file);
  };

  const busy = isDriveLoading || isReorganizingDrive;

  return (
    <div className="space-y-5">
      {/* Feedback Banner */}
      {driveStatusMessage && (
        <div
          className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs font-medium ${
            driveStatusMessage.isError
              ? 'bg-[#FF3B30]/[0.08] border-[#FF3B30]/20 text-[#C62828]'
              : 'bg-[#34C759]/[0.1] border-[#34C759]/25 text-[#1B7A34]'
          }`}
        >
          {driveStatusMessage.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{driveStatusMessage.text}</span>
        </div>
      )}

      {/* SECTION A: GOOGLE DRIVE TOKEN NOTICE + CLOUD BACKUP & WEBP ASSETS */}
      {showJson && (
      <>
      <div className="p-3.5 rounded-2xl border border-[#EAB308]/45 bg-[#FEF9C3] text-[#1C1C1E] flex items-start gap-2.5 text-xs leading-relaxed">
        <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#1C1C1E]" />
        <div className="space-y-1">
          <p className="font-semibold">Info Sesi &amp; Kunci Akses Google Drive</p>
          <p>
            Kunci akses (token) Google Drive hanya disimpan sementara di memori tab browser demi keamanan. Apabila halaman <strong>di-refresh</strong> atau setelah sekitar <strong>1 jam</strong>, Anda perlu <strong>Sign-in ulang</strong> ke akun Google untuk menyambungkan kembali akses Drive. Data draf lokal Anda tetap aman selama tidak menekan tombol <strong>Sign-out</strong>.
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/45 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[#007AFF] shrink-0" />
            <h3 className="text-sm font-semibold text-[#1C1C1E]">
              Google Drive &amp; Galeri WebP
            </h3>
            <InfoTooltip text="Foto otomatis dikompresi ke WebP dan disimpan rapi di Narrative Studio — Fake IG (Backups, Photo Profile, Highlights, Feeds, Reels, Tagged, Stories)." />
          </div>

          <GoogleSignInButton
            user={googleUser}
            hasToken={hasDriveToken}
            isSigningIn={isSigningIn}
            onSignIn={onSignIn}
            onSignOut={onSignOut}
          />
        </div>

        {googleUser && hasDriveToken ? (
          <div className="pt-3 border-t border-black/[0.06] space-y-4">
            {/* Organized Drive Folder Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-2xl bg-white border border-black/[0.06] text-xs">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <FolderTree className="w-4 h-4 text-[#636366] shrink-0" />
                  <span className="font-semibold text-[#1C1C1E] truncate">
                    Narrative Studio — Fake IG ({driveAssetsCount} WebP)
                  </span>
                </div>
                <p className="text-[11px] text-[#8E8E93] pl-6">
                  Backups · Photo Profile · Highlights · Feeds · Reels · Tagged · Stories
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAssetGallery}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors shrink-0 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Cari Aset Drive</span>
              </button>
            </div>

            {/* Quick Drive Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => onSaveBackupToDrive(exportFileName)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-50 rounded-full transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Simpan Backup Drive</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onUploadAllWebpAssetsToDrive}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] bg-white border border-black/[0.08] hover:bg-[#F2F2F7] disabled:opacity-50 rounded-full transition-colors cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>Sync Foto WebP</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onReorganizeDriveFolders}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] bg-white border border-black/[0.08] hover:bg-[#F2F2F7] disabled:opacity-50 rounded-full transition-colors cursor-pointer"
                title="Pindahkan backup dan aset lama ke struktur subfolder terbaru yang rapi"
              >
                <FolderSync
                  className={`w-3.5 h-3.5 text-[#34C759] ${
                    isReorganizingDrive ? 'animate-spin' : ''
                  }`}
                />
                <span>
                  {isReorganizingDrive ? 'Merapikan...' : 'Rapikan Folder Drive'}
                </span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onRefreshDriveFiles}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#636366] hover:text-[#1C1C1E] bg-white border border-black/[0.08] rounded-full hover:bg-[#F2F2F7] transition-colors cursor-pointer"
                title="Muat ulang daftar file"
                aria-label="Muat ulang"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isDriveLoading ? 'animate-spin' : ''}`}
                />
              </button>
            </div>

            {/* Drive Cleanup Summary Report */}
            {driveReorganizeResult && (
              <div className="p-3.5 rounded-2xl bg-white border border-[#34C759]/30 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-[#1B7A34]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Hasil Rapikan Folder Drive</span>
                  </span>
                  <span className="tabular-nums text-[11px]">
                    {driveReorganizeResult.movedFiles} dipindah ·{' '}
                    {driveReorganizeResult.mergedFolders} digabung ·{' '}
                    {driveReorganizeResult.removedFolders} dihapus
                  </span>
                </div>
                {driveReorganizeResult.details.length > 0 ? (
                  <ul className="list-disc pl-5 text-[11px] text-[#3C3C43] space-y-0.5 max-h-28 overflow-y-auto">
                    {driveReorganizeResult.details.slice(0, 8).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                    {driveReorganizeResult.details.length > 8 && (
                      <li>
                        +{driveReorganizeResult.details.length - 8} perubahan lainnya.
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="text-[11px] text-[#636366]">
                    Struktur folder Google Drive Anda sudah rapi dan sesuai versi terbaru.
                  </p>
                )}
              </div>
            )}

            {/* List of Drive JSON Backups */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3C3C43]">
                <span>Daftar Backup (.json)</span>
                <InfoTooltip text="Tersimpan di subfolder Backups/. Mendukung pemulihan file backup Proyek baru maupun file versi lama." />
              </div>

              {driveBackups.length === 0 ? (
                <div className="p-4 rounded-2xl border border-dashed border-black/[0.15] bg-white/70 text-xs text-[#636366] text-center">
                  Belum ada file backup di subfolder Backups.
                </div>
              ) : (
                <div className="divide-y divide-black/[0.06] border border-black/[0.06] rounded-2xl overflow-hidden bg-white">
                  {driveBackups.map((file) => (
                    <div
                      key={file.id}
                      className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 hover:bg-[#F2F2F7]/50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <FileJson className="w-4 h-4 text-[#007AFF] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1C1C1E] truncate">
                            {file.name}
                          </div>
                          <div className="text-[11px] text-[#8E8E93] flex items-center gap-1.5 tabular-nums">
                            <span>
                              {new Date(file.modifiedTime).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                            {file.size && (
                              <>
                                <span>·</span>
                                <span>{formatBytesCompact(Number(file.size))}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onLoadBackupFromDrive(file, importMode)}
                          className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors cursor-pointer"
                        >
                          <FolderOpen className="w-3 h-3" />
                          <span>Muat</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onSaveBackupToDrive(file.name, file.id)}
                          className="min-h-[36px] px-3 py-1 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors cursor-pointer"
                        >
                          Timpa
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onRequestDeleteDriveFile(file)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-full transition-colors cursor-pointer"
                          title="Hapus file ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="pt-2 border-t border-black/[0.06] text-xs text-[#636366]">
            Mode Tamu aktif (tersimpan di Local Storage perangkat ini). Masuk Google untuk backup cloud &amp; merapikan folder Drive versi lama.
          </div>
        )}
      </div>

      {/* SECTION B: LOCAL JSON EXPORT & IMPORT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Export JSON */}
        <div className="p-4 sm:p-5 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/45 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-semibold text-[#1C1C1E] inline-flex items-center gap-1">
                <span>Export File (.JSON)</span>
                <InfoTooltip text="Pilih simpan Semua Proyek, Proyek Aktif, atau Profile Aktif ke file .json offline." />
              </span>
              <span className="text-[#8E8E93] tabular-nums shrink-0">
                {projects.length} proyek · {totalProfiles} profile
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Nama File
              </label>
              <div className="flex items-center">
                <input
                  type="text"
                  value={exportFileName}
                  onChange={(e) => setExportFileName(e.target.value)}
                  placeholder="narrative_fake_ig_backup"
                  className="flex-1 min-w-0 px-3 py-2 text-xs font-medium bg-white border border-black/[0.08] rounded-l-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                />
                <span className="px-2.5 py-2 text-xs font-mono text-[#636366] bg-[#E5E5EA]/70 border border-l-0 border-black/[0.08] rounded-r-xl">
                  .json
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-black/[0.06]">
            <button
              type="button"
              onClick={() => onExportLocalJson('all_projects', exportFileName)}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Semua Proyek ({projects.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onExportLocalJson('active_project', exportFileName)}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] bg-white border border-black/[0.08] hover:bg-[#E5E5EA]/60 rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="truncate">
                Download Proyek: {activeProject.name}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onExportLocalJson('active_profile', exportFileName)}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-[#3C3C43] bg-white border border-black/[0.08] hover:bg-[#E5E5EA]/60 rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Profile Aktif</span>
            </button>
          </div>
        </div>

        {/* Card 2: Load JSON */}
        <div className="p-4 sm:p-5 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/45 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#1C1C1E] inline-flex items-center gap-1">
                <span>Muat Backup (.JSON)</span>
                <InfoTooltip text="File versi lama otomatis dikonversi menjadi Proyek baru tanpa kehilangan data." />
              </span>
            </div>

            <div className="grid grid-cols-2 bg-[#767680]/[0.12] p-[3px] rounded-[11px]">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-[8px] text-xs font-semibold transition-all cursor-pointer ${
                  importMode === 'merge'
                    ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                    : 'text-[#636366] hover:text-[#1C1C1E]'
                }`}
              >
                Gabungkan
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-[8px] text-xs font-semibold transition-all cursor-pointer ${
                  importMode === 'replace'
                    ? 'bg-white text-[#FF3B30] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                    : 'text-[#636366] hover:text-[#1C1C1E]'
                }`}
              >
                Timpa Semua
              </button>
            </div>
          </div>

          <div>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileRead(file);
              }}
              className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 ${
                isDragOver
                  ? 'border-[#007AFF] bg-[#007AFF]/10'
                  : 'border-black/[0.15] hover:border-[#007AFF]/60 bg-white'
              }`}
            >
              <Upload className="w-5 h-5 text-[#007AFF]" />
              <span className="text-xs font-semibold text-[#1C1C1E]">
                Pilih atau Seret File .JSON
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileRead(file);
                e.target.value = '';
              }}
            />
          </div>
        </div>
      </div>
      </>
      )}

      {/* SECTION C: LOCALSTORAGE WARNING & QUOTA METER */}
      {showStorage && (
        <div className="space-y-4">
          {section === 'storage' && (
            <div className="p-4 rounded-2xl border border-[#EAB308]/45 bg-[#FEF9C3] text-[#1C1C1E] space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#1C1C1E]" />
                <div className="space-y-1.5 text-xs leading-relaxed">
                  <p className="font-semibold text-[13px]">
                    Cara Kerja Penyimpanan Local Storage di Aplikasi Ini
                  </p>
                  <p>
                    Teks, struktur Workspace, Profile, Fake Content, Fake Comment, dan Fake Story disimpan ringan di <strong>Local Storage</strong> (±<strong>5 MB</strong>). Seluruh file gambar disimpan terpisah di <strong>IndexedDB</strong> agar Local Storage tidak cepat penuh dan tetap cepat saat halaman di-refresh.
                  </p>
                </div>
              </div>
              <ul className="list-disc pl-8 space-y-1 text-xs leading-relaxed text-[#1C1C1E]">
                <li>
                  Data bisa <strong>hilang</strong> jika Anda membersihkan cache/riwayat browser, memakai mode penyamaran (Incognito), atau berganti perangkat.
                </li>
                <li>
                  Saat Anda menekan tombol <strong>Sign-out Google</strong>, seluruh data di <strong>Local Storage</strong> maupun cache gambar di <strong>IndexedDB</strong> akan dibersihkan kembali ke placeholder (dengan konfirmasi terlebih dahulu).
                </li>
                <li>
                  Untuk cadangan permanen, gunakan tab <strong>Backup JSON</strong> untuk mengunduh file <code>.json</code> ke komputer atau menyimpannya ke Google Drive.
                </li>
              </ul>
            </div>
          )}

          <div className="p-4 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/70 space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#1C1C1E] inline-flex items-center gap-1">
                  <span>Local Storage (Teks &amp; Struktur)</span>
                  <InfoTooltip text="Gambar tidak lagi disimpan di Local Storage sehingga kapasitas 5 MB tetap sangat lega untuk teks, pengaturan, dan komentar." />
                </span>
                <span className="font-mono font-medium text-[#636366] tabular-nums">
                  {storageKb.toLocaleString('id-ID')} KB / 5.000 KB ({pct}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#E5E5EA] rounded-full overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className={`h-full transition-all ${
                    pct > 85 ? 'bg-[#DC2626]' : pct > 65 ? 'bg-[#FF9500]' : 'bg-[#007AFF]'
                  }`}
                />
              </div>
            </div>

            <div className="pt-2.5 border-t border-black/[0.06] flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#1C1C1E] inline-flex items-center gap-1">
                <span>Cache Gambar (IndexedDB)</span>
                <InfoTooltip text="Menampung gambar WebP dari Google Drive (tetap privat) dan foto manual lokal agar tampil instan tanpa unduh ulang tiap refresh." />
              </span>
              <span className="font-mono font-medium text-[#636366] tabular-nums shrink-0">
                {formatBytesCompact(idbCacheBytes)}
              </span>
            </div>

            <div className="pt-2 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-[#636366]">
                {pct > 80
                  ? 'Kapasitas Local Storage hampir penuh. Segera ekspor JSON atau rapikan data teks.'
                  : 'Ruang Local Storage masih sangat lega.'}
              </p>
              <button
                type="button"
                onClick={onRequestResetBrowser}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DC2626] hover:opacity-75 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Browser</span>
              </button>
            </div>
          </div>

          {section === 'storage' && (
            <div className="p-4 rounded-2xl border border-black/[0.06] bg-white space-y-1.5 text-xs leading-relaxed text-[#3C3C43]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1C1C1E]">
                <Clock className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>Catatan Sesi Google Drive (±1 Jam / Refresh)</span>
              </div>
              <p>
                Jika Anda login Google untuk menyimpan backup ke Drive, kunci akses sementara akan otomatis berakhir saat halaman di-<strong>refresh</strong> atau setelah sekitar <strong>1 jam</strong>. Cukup klik <strong>Sign-in ulang</strong> di menu kanan atas untuk menyambungkan kembali.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
