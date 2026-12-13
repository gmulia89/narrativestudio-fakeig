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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl max-w-md w-full border border-slate-200 p-5 shadow-xl"
          >
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-semibold text-base text-slate-900">
                  Hasil Render {result.format.toUpperCase()}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tangkapan layar sesuai posisi gulir ponsel Anda.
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

            <div className="py-4 flex flex-col items-center gap-3">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 max-h-[420px] overflow-y-auto flex justify-center w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.dataUrl}
                  alt="Hasil Render Profil IG"
                  referrerPolicy="no-referrer"
                  className="max-w-[235px] h-auto rounded-[22px] shadow-sm border border-slate-200"
                />
              </div>
              <p className="text-xs text-slate-500 text-center px-2">
                Jika unduhan otomatis tertahan oleh browser, klik tombol{' '}
                <strong className="text-slate-700">
                  Download {result.format.toUpperCase()}
                </strong>{' '}
                di bawah ini.
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg"
              >
                Tutup
              </button>
              <a
                href={result.dataUrl}
                download={result.fileName}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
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
