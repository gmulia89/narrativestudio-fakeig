'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, X } from 'lucide-react';
import type { RenderedImageResult } from '@/lib/render-export';

interface RenderResultModalProps {
  result: RenderedImageResult | null;
  onClose: () => void;
}

export default function RenderResultModal({ result, onClose }: RenderResultModalProps) {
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
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[24px] max-w-md w-full border border-black/[0.08] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between pb-3 border-b border-black/[0.06]">
              <div>
                <h3 className="font-semibold text-base text-[#1C1C1E]">
                  Hasil Render {result.format.toUpperCase()}
                </h3>
                <p className="text-xs text-[#636366] mt-0.5">
                  Tangkapan layar sesuai posisi gulir ponsel Anda.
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

            <div className="py-4 flex flex-col items-center gap-3">
              <div className="bg-[#F2F2F7] p-3.5 rounded-2xl border border-black/[0.05] max-h-[420px] overflow-y-auto flex justify-center w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.dataUrl}
                  alt="Hasil Render Profil IG"
                  referrerPolicy="no-referrer"
                  className="max-w-[235px] h-auto rounded-lg shadow-sm border border-black/10"
                />
              </div>
              <p className="text-xs text-[#636366] text-center px-2">
                Jika unduhan otomatis tertahan oleh browser, klik tombol{' '}
                <strong className="text-[#1C1C1E]">
                  Download {result.format.toUpperCase()}
                </strong>{' '}
                di bawah ini.
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-black/[0.06]">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#636366] hover:text-[#1C1C1E] rounded-full"
              >
                Tutup
              </button>
              <a
                href={result.dataUrl}
                download={result.fileName}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download {result.format.toUpperCase()}</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
