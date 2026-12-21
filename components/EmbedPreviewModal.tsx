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
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[4px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[24px] max-w-xl w-full border border-black/[0.08] p-5 shadow-2xl flex flex-col max-h-[92vh]"
          >
            <div className="flex items-start justify-between pb-3 border-b border-black/[0.06] shrink-0">
              <div>
                <h3 className="font-semibold text-base text-[#1C1C1E]">
                  Uji Coba Interaktif Embed HTML
                </h3>
                <p className="text-xs text-[#636366] mt-0.5">
                  Klik tab Feeds, Reels, dan Tagged di dalam pratinjau untuk menguji widget.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center bg-[#F2F2F7] text-[#636366] hover:text-[#1C1C1E] rounded-full"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-3 flex-1 overflow-y-auto flex justify-center bg-[#F2F2F7] rounded-2xl my-3 border border-black/[0.05]">
              <iframe
                title="Pratinjau Standalone Embed"
                srcDoc={htmlCode}
                className="w-full min-h-[640px] border-0 rounded-xl"
              />
            </div>

            <div className="flex items-center justify-between pt-1 shrink-0">
              <span className="text-xs text-[#636366]">
                Hasil identik saat ditempel ke Google Sites atau blog.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors"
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
