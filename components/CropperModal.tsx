'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ZoomIn, ZoomOut, X, Square, RectangleVertical, Upload } from 'lucide-react';
import type { CropTargetType, PostAspectRatio } from '@/types/profile';
import { compressImageElementDirectToWebp, encodeCanvasToWebp } from '@/lib/webp';

export interface CropOutput {
  dataUrl: string;
  blob: Blob;
  aspectRatio: PostAspectRatio;
  mimeType: string;
  byteSize: number;
}

interface CropperModalProps {
  open: boolean;
  targetType: CropTargetType | null;
  imageElement: HTMLImageElement | null;
  initialAspectRatio: PostAspectRatio;
  isGoogleConnected: boolean;
  onCancel: () => void;
  onConfirm: (output: CropOutput) => Promise<void>;
}

function getCanvasSizeForTarget(
  targetType: CropTargetType | null,
  postRatio: PostAspectRatio
): { w: number; h: number } {
  if (targetType === 'avatar' || targetType === 'highlight') {
    return { w: 280, h: 280 };
  }
  if (targetType === 'reel') {
    return { w: 240, h: 400 };
  }
  return postRatio === '1:1' ? { w: 300, h: 300 } : { w: 288, h: 360 };
}

export default function CropperModal({
  open,
  targetType,
  imageElement,
  initialAspectRatio,
  isGoogleConnected,
  onCancel,
  onConfirm,
}: CropperModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedRatio, setSelectedRatio] = useState<PostAspectRatio>(initialAspectRatio);
  const [zoom, setZoom] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  const dragStateRef = useRef({
    baseScale: 1,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    isDragging: false,
    startX: 0,
    startY: 0,
    canvasW: 288,
    canvasH: 360,
  });

  const canSwitchRatio = targetType === 'feed' || targetType === 'tagged';
  const isCircularGuide = targetType === 'avatar' || targetType === 'highlight';

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageElement) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = dragStateRef.current;
    const totalScale = st.baseScale * st.scale;
    const drawW = imageElement.width * totalScale;
    const drawH = imageElement.height * totalScale;

    const minX = st.canvasW - drawW;
    const minY = st.canvasH - drawH;
    st.offsetX = Math.min(0, Math.max(minX, st.offsetX));
    st.offsetY = Math.min(0, Math.max(minY, st.offsetY));

    ctx.clearRect(0, 0, st.canvasW, st.canvasH);
    ctx.drawImage(imageElement, st.offsetX, st.offsetY, drawW, drawH);
  }, [imageElement]);

  // Sync canvas DOM whenever modal opens, image changes, or ratio switches
  useEffect(() => {
    if (!open || !imageElement) return;
    const { w, h } = getCanvasSizeForTarget(targetType, selectedRatio);
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = w;
      canvas.height = h;
    }
    const scaleX = w / imageElement.width;
    const scaleY = h / imageElement.height;
    const baseScale = Math.max(scaleX, scaleY);
    const drawW = imageElement.width * baseScale;
    const drawH = imageElement.height * baseScale;

    dragStateRef.current = {
      baseScale,
      scale: 1,
      offsetX: (w - drawW) / 2,
      offsetY: (h - drawH) / 2,
      isDragging: false,
      startX: 0,
      startY: 0,
      canvasW: w,
      canvasH: h,
    };
    drawCanvas();
  }, [open, imageElement, targetType, selectedRatio, drawCanvas]);

  const handleSelectRatio = (ratio: PostAspectRatio) => {
    setSelectedRatio(ratio);
    setZoom(1);
  };

  const handleZoomChange = (newScale: number) => {
    const st = dragStateRef.current;
    const prevTotal = st.baseScale * st.scale;
    const nextTotal = st.baseScale * newScale;

    const centerX = st.canvasW / 2;
    const centerY = st.canvasH / 2;
    st.offsetX = centerX - (centerX - st.offsetX) * (nextTotal / prevTotal);
    st.offsetY = centerY - (centerY - st.offsetY) * (nextTotal / prevTotal);
    st.scale = newScale;

    setZoom(newScale);
    drawCanvas();
  };

  const handleApplyCrop = async () => {
    if (!imageElement || isSaving) return;
    setIsSaving(true);
    try {
      const st = dragStateRef.current;
      const outScale = 2.0; // Crisp 560-600px+ output compressed as WebP
      const outCanvas = document.createElement('canvas');
      outCanvas.width = Math.round(st.canvasW * outScale);
      outCanvas.height = Math.round(st.canvasH * outScale);
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) throw new Error('Gagal memproses kanvas');

      const totalScale = st.baseScale * st.scale * outScale;
      outCtx.drawImage(
        imageElement,
        st.offsetX * outScale,
        st.offsetY * outScale,
        imageElement.width * totalScale,
        imageElement.height * totalScale
      );

      const compressed = await encodeCanvasToWebp(outCanvas, 0.82);
      await onConfirm({
        ...compressed,
        aspectRatio: canSwitchRatio ? selectedRatio : '1:1',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDirectWithoutCrop = async () => {
    if (!imageElement || isSaving) return;
    setIsSaving(true);
    try {
      const compressed = await compressImageElementDirectToWebp(imageElement, 720, 0.82);
      await onConfirm({
        ...compressed,
        aspectRatio: canSwitchRatio ? selectedRatio : '1:1',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const titleText =
    targetType === 'avatar'
      ? 'Potong Foto Profil (1:1)'
      : targetType === 'highlight'
      ? 'Potong Foto Highlight (1:1)'
      : targetType === 'reel'
      ? 'Potong Cover Reels (9:15)'
      : `Potong Foto Post (${selectedRatio})`;

  return (
    <AnimatePresence>
      {open && imageElement && (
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
            className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto border border-slate-200 p-4 sm:p-5 shadow-xl"
          >
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-semibold text-base text-slate-900">{titleText}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Geser foto &amp; atur zoom. Otomatis dikompresi ke WebP.
                </p>
              </div>
              <button
                type="button"
                onClick={onCancel}
                disabled={isSaving}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Instagram-style 1:1 vs 4:5 Aspect Ratio Switcher for Posts */}
            {canSwitchRatio && (
              <div className="pt-3 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">
                  Rasio Instagram:
                </span>
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => handleSelectRatio('1:1')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      selectedRatio === '1:1'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>1:1 Persegi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectRatio('4:5')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      selectedRatio === '4:5'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <RectangleVertical className="w-3.5 h-3.5" />
                    <span>4:5 Potret</span>
                  </button>
                </div>
              </div>
            )}

            {/* Canvas Crop Viewport */}
            <div className="py-4 flex flex-col items-center gap-4">
              <div className="relative max-w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-300">
                <canvas
                  ref={canvasRef}
                  onPointerDown={(e) => {
                    const st = dragStateRef.current;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const scaleX = rect.width ? e.currentTarget.width / rect.width : 1;
                    const scaleY = rect.height ? e.currentTarget.height / rect.height : 1;
                    st.isDragging = true;
                    st.startX = e.clientX * scaleX - st.offsetX;
                    st.startY = e.clientY * scaleY - st.offsetY;
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {}
                  }}
                  onPointerMove={(e) => {
                    const st = dragStateRef.current;
                    if (!st.isDragging) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const scaleX = rect.width ? e.currentTarget.width / rect.width : 1;
                    const scaleY = rect.height ? e.currentTarget.height / rect.height : 1;
                    st.offsetX = e.clientX * scaleX - st.startX;
                    st.offsetY = e.clientY * scaleY - st.startY;
                    drawCanvas();
                  }}
                  onPointerUp={() => {
                    dragStateRef.current.isDragging = false;
                  }}
                  onPointerCancel={() => {
                    dragStateRef.current.isDragging = false;
                  }}
                  className="cursor-move touch-none block max-w-full h-auto"
                />

                {/* Rule of Thirds Grid */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  <div className="border-r border-b border-white/25" />
                  <div className="border-r border-b border-white/25" />
                  <div className="border-b border-white/25" />
                  <div className="border-r border-b border-white/25" />
                  <div className="border-r border-b border-white/25" />
                  <div className="border-b border-white/25" />
                  <div className="border-r border-white/25" />
                  <div className="border-r border-white/25" />
                  <div />
                </div>

                {/* Circular Avatar / Highlight Overlay Guide */}
                {isCircularGuide && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="w-[92%] h-[92%] rounded-full border-2 border-white/80 shadow-[0_0_0_999px_rgba(15,23,42,0.38)]" />
                  </div>
                )}
              </div>

              {/* Zoom Slider */}
              <div className="w-full px-1 flex items-center gap-3">
                <ZoomOut className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                  aria-label="Zoom Foto"
                  className="w-full accent-slate-900 cursor-pointer"
                />
                <ZoomIn className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs font-mono text-slate-500 w-10 text-right tabular-nums">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              {isGoogleConnected && (
                <div className="w-full flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  <Upload className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>
                    Hasil WebP otomatis tersimpan ke folder Google Drive sesuai kategori.
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDirectWithoutCrop}
                disabled={isSaving}
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Tanpa Crop
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isSaving}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleApplyCrop}
                  disabled={isSaving}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-xl transition-colors"
                >
                  {isSaving ? 'Mengompresi...' : 'Simpan Crop'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
