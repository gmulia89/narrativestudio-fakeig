'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import { X, HardDriveDownload } from 'lucide-react';
import type {
  DriveBackupFile,
  DriveReorganizeResult,
  ProjectWorkspace,
} from '@/types/profile';
import SaveLoadDriveEditor from '@/components/editors/SaveLoadDriveEditor';

interface BackupManagerModalProps {
  open: boolean;
  projects: ProjectWorkspace[];
  activeProject: ProjectWorkspace;
  storageBytes: number;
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

export default function BackupManagerModal({
  open,
  projects,
  activeProject,
  storageBytes,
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
          aria-label="Simpan dan Backup"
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
            <div className="px-5 py-4 border-b border-black/[0.06] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-[#007AFF]/10 flex items-center justify-center shrink-0">
                  <HardDriveDownload className="w-4.5 h-4.5 text-[#007AFF]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[#1C1C1E] truncate">
                    Simpan &amp; Backup
                  </h3>
                  <p className="text-xs text-[#636366] truncate">
                    Kelola cadangan JSON lokal, Google Drive, galeri WebP, dan perapian folder Drive.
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

            {/* Body */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1">
              <SaveLoadDriveEditor
                projects={projects}
                activeProject={activeProject}
                storageBytes={storageBytes}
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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
