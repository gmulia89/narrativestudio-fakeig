'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Camera, Image as ImageIcon, Sun, Moon, RotateCcw } from 'lucide-react';
import type { ProfileTheme } from '@/types/profile';
import type { ExportImageFormat } from '@/lib/render-export';

interface MobileExportSheetProps {
  open: boolean;
  profileTheme: ProfileTheme;
  isRendering: ExportImageFormat | null;
  onClose: () => void;
  onExportImage: (format: ExportImageFormat) => void;
  onChangeTheme: (theme: ProfileTheme) => void;
  onRequestReset: () => void;
}

export default function MobileExportSheet({
  open,
  profileTheme,
  isRendering,
  onClose,
  onExportImage,
  onChangeTheme,
  onRequestReset,
}: MobileExportSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-slate-900/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-2xl border-t border-slate-200 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Export Gambar &amp; Aksi Cepat
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                disabled={isRendering !== null}
                onClick={() => {
                  onClose();
                  onExportImage('png');
                }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-xl transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>{isRendering === 'png' ? 'Merender PNG...' : 'Download PNG (Tajam 2x)'}</span>
              </button>

              <button
                type="button"
                disabled={isRendering !== null}
                onClick={() => {
                  onClose();
                  onExportImage('jpg');
                }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-xl transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-slate-700" />
                <span>{isRendering === 'jpg' ? 'Merender JPG...' : 'Download JPG (Ringan)'}</span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 flex-1">
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    profileTheme === 'light'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>IG Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    profileTheme === 'dark'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span>IG Dark</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestReset();
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
