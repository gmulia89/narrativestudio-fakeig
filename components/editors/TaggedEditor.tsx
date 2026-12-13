'use client';

import React from 'react';
import {
  Plus,
  Trash2,
  Upload,
  RotateCcw,
  Eye,
  Square,
  RectangleVertical,
  FolderOpen,
} from 'lucide-react';
import type { IGProfileState, PostAspectRatio } from '@/types/profile';
import { MAX_MEDIA_ITEMS } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';

interface TaggedEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onAddTagged: () => void;
  onRemoveTagged: (idx: number) => void;
  onSetTaggedCount: (count: number) => void;
  onChangeGridRatio: (ratio: PostAspectRatio) => void;
  onResetSingleTagged: (idx: number) => void;
  onTriggerUpload: (idx: number) => void;
  onOpenDrivePicker: (idx: number) => void;
  onSwitchToPreview: () => void;
}

export default function TaggedEditor({
  profileState,
  isGoogleConnected,
  onAddTagged,
  onRemoveTagged,
  onSetTaggedCount,
  onChangeGridRatio,
  onResetSingleTagged,
  onTriggerUpload,
  onOpenDrivePicker,
  onSwitchToPreview,
}: TaggedEditorProps) {
  const { tagged, taggedGridRatio } = profileState;

  return (
    <div className="space-y-5">
      <div className="pb-4 border-b border-slate-100 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <span>Grid Tagged</span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({tagged.length}/{MAX_MEDIA_ITEMS})
            </span>
            <InfoTooltip text="Foto yang menandai akun ini. Mendukung pemotongan rasio 1:1 atau 4:5." />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={tagged.length >= MAX_MEDIA_ITEMS}
              onClick={onAddTagged}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Tagged</span>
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

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[0, 1, 2, 3, 6, 12].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onSetTaggedCount(num)}
                className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors tabular-nums ${
                  tagged.length === num
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {num}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => onChangeGridRatio('1:1')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                taggedGridRatio === '1:1'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Square className="w-3 h-3" />
              <span>1:1</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeGridRatio('4:5')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                taggedGridRatio === '4:5'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <RectangleVertical className="w-3 h-3" />
              <span>4:5</span>
            </button>
          </div>
        </div>
      </div>

      {tagged.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 space-y-2.5">
          <p className="text-sm font-semibold text-slate-800">
            Belum ada foto Tagged
          </p>
          <button
            type="button"
            onClick={onAddTagged}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Foto Tagged Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {tagged.map((item, idx) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-slate-200 bg-white flex gap-3 items-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.img}
                alt={`Tagged ${idx + 1}`}
                referrerPolicy="no-referrer"
                className={`w-14 ${
                  item.aspectRatio === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                } rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0`}
              />

              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 tabular-nums">
                    Tagged #{idx + 1} · {item.aspectRatio}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveTagged(idx)}
                    className="min-w-[32px] min-h-[32px] flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Hapus foto Tagged ini"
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

                <button
                  type="button"
                  onClick={() => onResetSingleTagged(idx)}
                  className="w-full min-h-[34px] inline-flex items-center justify-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Polos Default</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
