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
} from 'lucide-react';
import type { DriveBackupFile, WorkspaceState } from '@/types/profile';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import InfoTooltip from '@/components/InfoTooltip';
import { formatBytesCompact } from '@/lib/webp';

interface SaveLoadDriveEditorProps {
  workspace: WorkspaceState;
  storageBytes: number;
  googleUser: User | null;
  hasDriveToken: boolean;
  isSigningIn: boolean;
  driveBackups: DriveBackupFile[];
  driveAssetsCount: number;
  isDriveLoading: boolean;
  driveStatusMessage: { text: string; isError?: boolean } | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onExportLocalJson: (scope: 'all' | 'active', baseName: string) => void;
  onImportLocalJson: (jsonText: string, fileName: string, mode: 'merge' | 'replace') => void;
  onRefreshDriveFiles: () => void;
  onSaveBackupToDrive: (fileName: string, existingFileId?: string) => void;
  onUploadAllWebpAssetsToDrive: () => void;
  onOpenAssetGallery: () => void;
  onLoadBackupFromDrive: (file: DriveBackupFile, mode: 'merge' | 'replace') => void;
  onRequestDeleteDriveFile: (file: DriveBackupFile) => void;
  onRequestResetBrowser: () => void;
}

export default function SaveLoadDriveEditor({
  workspace,
  storageBytes,
  googleUser,
  hasDriveToken,
  isSigningIn,
  driveBackups,
  driveAssetsCount,
  isDriveLoading,
  driveStatusMessage,
  onSignIn,
  onSignOut,
  onExportLocalJson,
  onImportLocalJson,
  onRefreshDriveFiles,
  onSaveBackupToDrive,
  onUploadAllWebpAssetsToDrive,
  onOpenAssetGallery,
  onLoadBackupFromDrive,
  onRequestDeleteDriveFile,
  onRequestResetBrowser,
}: SaveLoadDriveEditorProps) {
  const [exportFileName, setExportFileName] = useState('narrative_fake_ig_backup');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const storageKb = Math.round(storageBytes / 1024);
  const maxKb = 5000;
  const pct = Math.min(100, Math.max(2, Math.round((storageKb / maxKb) * 100)));

  const handleFileRead = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        onImportLocalJson(ev.target.result, file.name, importMode);
      }
    };
    reader.readAsText(file);
  };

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

      {/* SECTION A: GOOGLE DRIVE CLOUD BACKUP & ORGANIZED WEBP ASSETS */}
      <div className="p-4 sm:p-5 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/45 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[#007AFF] shrink-0" />
            <h3 className="text-sm font-semibold text-[#1C1C1E]">
              Google Drive &amp; Galeri WebP
            </h3>
            <InfoTooltip text="Foto otomatis dikompresi ke WebP lalu disimpan rapi di folder Narrative Studio — Fake IG (Photo Profile, Highlights, Feeds, Reels, Tagged, Posts, Backups)." />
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
              <div className="flex items-center gap-2 min-w-0">
                <FolderTree className="w-4 h-4 text-[#636366] shrink-0" />
                <span className="font-medium text-[#1C1C1E] truncate">
                  Narrative Studio — Fake IG ({driveAssetsCount} WebP)
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenAssetGallery}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Cari Aset Drive</span>
              </button>
            </div>

            {/* Quick Drive Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isDriveLoading}
                onClick={onUploadAllWebpAssetsToDrive}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] bg-white border border-black/[0.08] hover:bg-[#F2F2F7] disabled:opacity-50 rounded-full transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>Sync Foto WebP</span>
              </button>
              <button
                type="button"
                disabled={isDriveLoading}
                onClick={() => onSaveBackupToDrive(exportFileName)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-50 rounded-full transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Simpan Backup Drive</span>
              </button>
              <button
                type="button"
                disabled={isDriveLoading}
                onClick={onRefreshDriveFiles}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#636366] hover:text-[#1C1C1E] bg-white border border-black/[0.08] rounded-full hover:bg-[#F2F2F7] transition-colors"
                title="Muat ulang daftar file"
                aria-label="Muat ulang"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isDriveLoading ? 'animate-spin' : ''}`}
                />
              </button>
            </div>

            {/* List of Drive JSON Backups */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3C3C43]">
                <span>Backup Profil (.json)</span>
                <InfoTooltip text="Tersimpan di subfolder Backups/. Klik Muat untuk memulihkan profil beserta seluruh foto WebP-nya." />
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
                          disabled={isDriveLoading}
                          onClick={() => onLoadBackupFromDrive(file, importMode)}
                          className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors"
                        >
                          <FolderOpen className="w-3 h-3" />
                          <span>Muat</span>
                        </button>
                        <button
                          type="button"
                          disabled={isDriveLoading}
                          onClick={() => onSaveBackupToDrive(file.name, file.id)}
                          className="min-h-[36px] px-3 py-1 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors"
                        >
                          Timpa
                        </button>
                        <button
                          type="button"
                          disabled={isDriveLoading}
                          onClick={() => onRequestDeleteDriveFile(file)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-full transition-colors"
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
            Mode Tamu aktif (tersimpan di Local Storage perangkat ini).
          </div>
        )}
      </div>

      {/* SECTION B: LOCAL JSON EXPORT & IMPORT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Export JSON */}
        <div className="p-4 sm:p-5 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/45 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#1C1C1E] inline-flex items-center gap-1">
                <span>Export File (.JSON)</span>
                <InfoTooltip text="Simpan semua profil & foto WebP menjadi satu file .json cadangan offline." />
              </span>
              <span className="text-[#8E8E93] tabular-nums">
                {workspace.profiles.length} profil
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
              onClick={() => onExportLocalJson('all', exportFileName)}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-xl transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Semua (.json)</span>
            </button>
            <button
              type="button"
              onClick={() => onExportLocalJson('active', exportFileName)}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] bg-white border border-black/[0.08] hover:bg-[#E5E5EA]/60 rounded-xl transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Profil Aktif</span>
            </button>
          </div>
        </div>

        {/* Card 2: Load JSON */}
        <div className="p-4 sm:p-5 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/45 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#1C1C1E] inline-flex items-center gap-1">
                <span>Muat Backup (.JSON)</span>
                <InfoTooltip text="Pilih mode Gabung atau Timpa sebelum memuat file .json dari perangkat maupun Google Drive." />
              </span>
            </div>

            <div className="grid grid-cols-2 bg-[#767680]/[0.12] p-[3px] rounded-[11px]">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-[8px] text-xs font-semibold transition-all ${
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
                className={`min-h-[36px] px-2.5 py-1.5 rounded-[8px] text-xs font-semibold transition-all ${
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
              className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 ${
                isDragOver
                  ? 'border-[#007AFF] bg-[#007AFF]/10'
                  : 'border-black/[0.15] hover:border-[#007AFF]/60 bg-white'
              }`}
            >
              <Upload className="w-5 h-5 text-[#007AFF]" />
              <span className="text-xs font-semibold text-[#1C1C1E]">
                Pilih File .JSON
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

      {/* SECTION C: LOCALSTORAGE QUOTA METER */}
      <div className="p-4 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/70 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-[200px]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1C1C1E] inline-flex items-center gap-1">
              <span>Memori Browser</span>
              <InfoTooltip text="Gambar dikompresi WebP agar hemat ruang Local Storage (~5.000 KB)." />
            </span>
            <span className="font-mono font-medium text-[#636366] tabular-nums">
              {storageKb.toLocaleString('id-ID')} KB ({pct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-[#E5E5EA] rounded-full overflow-hidden">
            <div
              style={{ width: `${pct}%` }}
              className={`h-full transition-all ${
                pct > 85 ? 'bg-[#FF3B30]' : pct > 65 ? 'bg-[#FF9500]' : 'bg-[#007AFF]'
              }`}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onRequestResetBrowser}
          className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#FF3B30] bg-[#FF3B30]/10 hover:bg-[#FF3B30]/15 rounded-full transition-colors whitespace-nowrap"
        >
          Reset Browser
        </button>
      </div>
    </div>
  );
}
