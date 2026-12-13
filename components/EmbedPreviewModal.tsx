'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface EmbedPreviewModalProps {
  htmlCode: string | null;
  onClose: () => void;
}

export default function EmbedPreviewModal({
  htmlCode,
  onClose,
}: EmbedPreviewModalProps) {
  return (
    <AnimatePresence>
      {htmlCode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 p-5 shadow-xl flex flex-col max-h-[92vh]"
          >
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="font-semibold text-base text-slate-900">
                  Uji Coba Interaktif Embed HTML
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Klik tab Feeds, Reels, dan Tagged di dalam pratinjau untuk menguji widget.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-3 flex-1 overflow-y-auto flex justify-center bg-slate-50 rounded-xl my-3 border border-slate-200">
              <iframe
                title="Pratinjau Standalone Embed"
                srcDoc={htmlCode}
                className="w-full min-h-[640px] border-0 rounded-lg"
              />
            </div>

            <div className="flex items-center justify-between pt-1 shrink-0">
              <span className="text-xs text-slate-500">
                Hasil identik saat ditempel ke Google Sites atau blog.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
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
