'use client';

import React from 'react';
import { Plus, Trash2, Upload, Eye, FolderOpen } from 'lucide-react';
import type { IGProfileState } from '@/types/profile';
import { MAX_MEDIA_ITEMS } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';

interface ReelsEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onAddReel: () => void;
  onRemoveReel: (idx: number) => void;
  onSetReelCount: (count: number) => void;
  onUpdateReelViews: (idx: number, views: string) => void;
  onTriggerUpload: (idx: number) => void;
  onOpenDrivePicker: (idx: number) => void;
  onSwitchToPreview: () => void;
}

export default function ReelsEditor({
  profileState,
  isGoogleConnected,
  onAddReel,
  onRemoveReel,
  onSetReelCount,
  onUpdateReelViews,
  onTriggerUpload,
  onOpenDrivePicker,
  onSwitchToPreview,
}: ReelsEditorProps) {
  const { reels } = profileState;

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-slate-100 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <span>Grid Reels</span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({reels.length}/{MAX_MEDIA_ITEMS})
            </span>
            <InfoTooltip text="Sampul Reels memakai rasio 9:15 dengan jumlah tayangan di pojok kiri bawah." />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={reels.length >= MAX_MEDIA_ITEMS}
              onClick={onAddReel}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Reels</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToPreview}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[0, 1, 2, 3, 6, 9, 12].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => onSetReelCount(num)}
              className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors tabular-nums ${
                reels.length === num
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {reels.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 space-y-2.5">
          <p className="text-sm font-semibold text-slate-800">
            Belum ada konten Reels
          </p>
          <button
            type="button"
            onClick={onAddReel}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Reels Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {reels.map((item, idx) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-slate-200 bg-white flex gap-3 items-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.img}
                alt={`Reel ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-14 aspect-[9/15] rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
              />

              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 tabular-nums">
                    Reels #{idx + 1} · 9:15
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveReel(idx)}
                    className="min-w-[32px] min-h-[32px] flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Hapus Reels ini"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onTriggerUpload(idx)}
                    className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Upload className="w-3 h-3 shrink-0" />
                    <span>Upload</span>
                  </button>
                  {isGoogleConnected && (
                    <button
                      type="button"
                      onClick={() => onOpenDrivePicker(idx)}
                      className="min-h-[36px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors shrink-0"
                      title="Pilih dari Google Drive"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Drive</span>
                    </button>
                  )}
                </div>

                <div className="relative flex items-center">
                  <Eye className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={item.views}
                    onChange={(e) => onUpdateReelViews(idx, e.target.value)}
                    placeholder="124K"
                    className="w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
