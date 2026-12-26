'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Download, FolderUp, Loader2, LogIn, X } from 'lucide-react';
import type { RenderedImageResult } from '@/lib/render-export';
import { RENDER_OUTPUT_FOLDER_NAME } from '@/lib/firebase-drive';

export type RenderDriveSaveState = 'idle' | 'saving' | 'saved' | 'error';

interface RenderResultModalProps {
  result: RenderedImageResult | null;
  isGoogleConnected: boolean;
  isSigningIn: boolean;
  driveSaveState: RenderDriveSaveState;
  driveSaveMessage: string | null;
  onClose: () => void;
  onSaveToDrive: () => void;
  onSignInGoogle: () => void;
}

export default function RenderResultModal({
  result,
  isGoogleConnected,
  isSigningIn,
  driveSaveState,
  driveSaveMessage,
  onClose,
  onSaveToDrive,
  onSignInGoogle,
}: RenderResultModalProps) {
  return (
    <AnimatePresence>
      {result && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[4px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Hasil Simpan ke JPG"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[24px] max-w-md w-full border border-black/[0.08] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-black/[0.06]">
              <div className="min-w-0">
                <h3 className="font-semibold text-base text-[#1C1C1E]">
                  Hasil Simpan ke JPG
                </h3>
                <p className="text-[13px] text-[#636366] mt-0.5">
                  Pilih unduh langsung ke perangkat atau simpan ke Google Drive.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center bg-[#F2F2F7] text-[#636366] hover:text-[#1C1C1E] rounded-full shrink-0 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 flex flex-col items-center gap-3">
              <div className="bg-[#F2F2F7] p-3.5 rounded-2xl border border-black/[0.05] max-h-[400px] overflow-y-auto flex justify-center w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.dataUrl}
                  alt="Hasil Simpan ke JPG"
                  referrerPolicy="no-referrer"
                  className="max-w-[235px] h-auto rounded-lg shadow-sm border border-black/10"
                />
              </div>

              <div className="w-full text-center space-y-1.5 px-1">
                <p className="text-xs font-medium text-[#636366] truncate">
                  {result.fileName}
                </p>
                {driveSaveState === 'saved' && (
                  <p className="text-[12.5px] font-medium text-[#15803D] inline-flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {driveSaveMessage ||
                        `Tersimpan di Drive/${RENDER_OUTPUT_FOLDER_NAME}`}
                    </span>
                  </p>
                )}
                {driveSaveState === 'error' && driveSaveMessage && (
                  <p className="text-[12.5px] font-medium text-[#FF3B30]">
                    {driveSaveMessage}
                  </p>
                )}
                {driveSaveState === 'idle' && (
                  <p className="text-xs text-[#8E8E93]">
                    Folder Google Drive otomatis: {RENDER_OUTPUT_FOLDER_NAME}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-3 border-t border-black/[0.06]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={result.dataUrl}
                  download={result.fileName}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-xl transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download JPG</span>
                </a>

                {isGoogleConnected ? (
                  <button
                    type="button"
                    onClick={onSaveToDrive}
                    disabled={driveSaveState === 'saving' || driveSaveState === 'saved'}
                    className={`min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                      driveSaveState === 'saved'
                        ? 'bg-[#34C759]/15 text-[#15803D] cursor-default'
                        : 'bg-[#007AFF] hover:bg-[#0066D6] text-white disabled:opacity-60'
                    }`}
                  >
                    {driveSaveState === 'saving' ? (
                      <>
                        <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                        <span>Menyimpan...</span>
                      </>
                    ) : driveSaveState === 'saved' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Tersimpan</span>
                      </>
                    ) : (
                      <>
                        <FolderUp className="w-4 h-4 shrink-0" />
                        <span>Simpan ke Drive</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignInGoogle}
                    disabled={isSigningIn}
                    className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isSigningIn ? (
                      <>
                        <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                        <span>Menghubungkan...</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4 shrink-0" />
                        <span>Login Google Drive</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[36px] w-full text-xs font-semibold text-[#636366] hover:text-[#1C1C1E] rounded-lg transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
