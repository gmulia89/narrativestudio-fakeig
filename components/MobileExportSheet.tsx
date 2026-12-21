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
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-black/40 backdrop-blur-[4px]"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-[28px] border-t border-black/[0.08] px-5 pt-2.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4 shadow-2xl"
          >
            <div className="w-10 h-1 bg-[#C7C7CC] rounded-full mx-auto" />

            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1C1C1E]">
                Export Gambar &amp; Aksi Cepat
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#F2F2F7] text-[#636366] hover:text-[#1C1C1E]"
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
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-55 rounded-2xl transition-colors"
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
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] disabled:opacity-55 rounded-2xl transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-[#3C3C43]" />
                <span>{isRendering === 'jpg' ? 'Merender JPG...' : 'Download JPG (Ringan)'}</span>
              </button>
            </div>

            <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-3">
              <div className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px] flex-1">
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    profileTheme === 'light'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                      : 'text-[#636366]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-[#FF9500]" />
                  <span>IG Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    profileTheme === 'dark'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                      : 'text-[#636366]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-[#5856D6]" />
                  <span>IG Dark</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestReset();
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FF3B30] bg-[#FF3B30]/10 hover:bg-[#FF3B30]/15 rounded-2xl transition-colors shrink-0"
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
