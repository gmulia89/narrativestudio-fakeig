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
          className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs font-medium ${
            driveStatusMessage.isError
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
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
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-blue-600 shrink-0" />
            <h3 className="text-sm font-semibold text-slate-900">
              Google Drive &amp; Galeri WebP
            </h3>
            <InfoTooltip text="Foto otomatis dikompresi ke WebP lalu disimpan rapi di folder Narrative Studio — Fake IG (Photo Profile, Highlights, Feeds, Reels, Tagged, Backups)." />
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
          <div className="pt-3 border-t border-slate-100 space-y-4">
            {/* Organized Drive Folder Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <FolderTree className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="font-medium text-slate-700 truncate">
                  Narrative Studio — Fake IG ({driveAssetsCount} WebP)
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenAssetGallery}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors shrink-0"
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
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-xl transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                <span>Sync Foto WebP</span>
              </button>
              <button
                type="button"
                disabled={isDriveLoading}
                onClick={() => onSaveBackupToDrive(exportFileName)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Simpan Backup Drive</span>
              </button>
              <button
                type="button"
                disabled={isDriveLoading}
                onClick={onRefreshDriveFiles}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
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
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <span>Backup Profil (.json)</span>
                <InfoTooltip text="Tersimpan di subfolder Backups/. Klik Muat untuk memulihkan profil beserta seluruh foto WebP-nya." />
              </div>

              {driveBackups.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-xs text-slate-500 text-center">
                  Belum ada file backup di subfolder Backups.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {driveBackups.map((file) => (
                    <div
                      key={file.id}
                      className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 bg-white hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <FileJson className="w-4 h-4 text-blue-600 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {file.name}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 tabular-nums">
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
                          className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <FolderOpen className="w-3 h-3" />
                          <span>Muat</span>
                        </button>
                        <button
                          type="button"
                          disabled={isDriveLoading}
                          onClick={() => onSaveBackupToDrive(file.name, file.id)}
                          className="min-h-[36px] px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          Timpa
                        </button>
                        <button
                          type="button"
                          disabled={isDriveLoading}
                          onClick={() => onRequestDeleteDriveFile(file)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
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
          <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
            Mode Tamu aktif (tersimpan di Local Storage perangkat ini).
          </div>
        )}
      </div>

      {/* SECTION B: LOCAL JSON EXPORT & IMPORT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Export JSON */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 inline-flex items-center gap-1">
                <span>Export File (.JSON)</span>
                <InfoTooltip text="Simpan semua profil & foto WebP menjadi satu file .json cadangan offline." />
              </span>
              <span className="text-slate-500 tabular-nums">
                {workspace.profiles.length} profil
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama File
              </label>
              <div className="flex items-center">
                <input
                  type="text"
                  value={exportFileName}
                  onChange={(e) => setExportFileName(e.target.value)}
                  placeholder="narrative_fake_ig_backup"
                  className="flex-1 min-w-0 px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-l-xl text-slate-900 focus:outline-none focus:border-blue-600"
                />
                <span className="px-2.5 py-2 text-xs font-mono text-slate-500 bg-slate-50 border border-l-0 border-slate-200 rounded-r-xl">
                  .json
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onExportLocalJson('all', exportFileName)}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Semua (.json)</span>
            </button>
            <button
              type="button"
              onClick={() => onExportLocalJson('active', exportFileName)}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Profil Aktif</span>
            </button>
          </div>
        </div>

        {/* Card 2: Load JSON */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 inline-flex items-center gap-1">
                <span>Muat Backup (.JSON)</span>
                <InfoTooltip text="Pilih mode Gabung atau Timpa sebelum memuat file .json dari perangkat maupun Google Drive." />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300 text-xs">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                  className="accent-slate-900"
                />
                <span className="font-semibold text-slate-900">Gabungkan</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300 text-xs">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  className="accent-rose-600"
                />
                <span className="font-semibold text-slate-900">Timpa Semua</span>
              </label>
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
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 ${
                isDragOver
                  ? 'border-blue-600 bg-blue-50/50'
                  : 'border-slate-200 hover:border-slate-400 bg-slate-50/40'
              }`}
            >
              <Upload className="w-5 h-5 text-slate-600" />
              <span className="text-xs font-semibold text-slate-900">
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
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-[200px]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
              <span>Memori Browser</span>
              <InfoTooltip text="Gambar dikompresi WebP agar hemat ruang Local Storage (~5.000 KB)." />
            </span>
            <span className="font-mono font-medium text-slate-600 tabular-nums">
              {storageKb.toLocaleString('id-ID')} KB ({pct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              style={{ width: `${pct}%` }}
              className={`h-full transition-all ${
                pct > 85 ? 'bg-rose-600' : pct > 65 ? 'bg-amber-500' : 'bg-slate-900'
              }`}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onRequestResetBrowser}
          className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 rounded-xl transition-colors whitespace-nowrap"
        >
          Reset Browser
        </button>
      </div>
    </div>
  );
}
