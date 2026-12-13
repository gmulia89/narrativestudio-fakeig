'use client';

import React from 'react';
import { Upload, RotateCcw, FolderOpen } from 'lucide-react';
import type { HighlightRingMode, IGProfileState } from '@/types/profile';
import InfoTooltip from '@/components/InfoTooltip';

interface HighlightsEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onToggleShow: (show: boolean) => void;
  onChangeCount: (count: number) => void;
  onUpdateItem: (
    idx: number,
    patch: Partial<IGProfileState['highlightsConfig']['items'][number]>
  ) => void;
  onTriggerUpload: (idx: number) => void;
  onOpenDrivePicker: (idx: number) => void;
  onResetItem: (idx: number) => void;
}

export default function HighlightsEditor({
  profileState,
  isGoogleConnected,
  onToggleShow,
  onChangeCount,
  onUpdateItem,
  onTriggerUpload,
  onOpenDrivePicker,
  onResetItem,
}: HighlightsEditorProps) {
  const { show, count, items } = profileState.highlightsConfig;
  const visibleCount = Math.min(4, Math.max(1, count || 4));

  return (
    <div className="pt-6 border-t border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2.5 min-h-[36px] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => onToggleShow(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-blue-600"
          />
          <span className="text-sm font-semibold text-slate-900 inline-flex items-center gap-1.5">
            <span>Story Highlights</span>
            <InfoTooltip text="Menampilkan 1 hingga 4 lingkaran sorotan cerita tepat di bawah tombol Follow." />
          </span>
        </label>

        {show && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Slot:</span>
            <select
              value={visibleCount}
              onChange={(e) => onChangeCount(parseInt(e.target.value, 10) || 4)}
              className="px-2.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value={1}>1 Highlight</option>
              <option value={2}>2 Highlights</option>
              <option value={3}>3 Highlights</option>
              <option value={4}>4 Highlights</option>
            </select>
          </div>
        )}
      </div>

      {show && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {items.slice(0, visibleCount).map((item, idx) => {
            const ringStyle: React.CSSProperties =
              item.ring === 'close_friends'
                ? {
                    background: 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)',
                    padding: '2.5px',
                  }
                : item.ring === 'story'
                ? {
                    background:
                      'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                    padding: '2.5px',
                  }
                : { background: '#cbd5e1', padding: '2px' };

            return (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-white"
              >
                <div
                  style={ringStyle}
                  className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.img}
                    alt={item.title || `Highlight ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover border-2 border-white bg-white"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => onUpdateItem(idx, { title: e.target.value })}
                    placeholder="Judul Highlight"
                    className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                  />

                  <select
                    value={item.ring}
                    onChange={(e) =>
                      onUpdateItem(idx, { ring: e.target.value as HighlightRingMode })
                    }
                    className="w-full px-2 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600"
                  >
                    <option value="normal">Ring Standar</option>
                    <option value="close_friends">Close Friends</option>
                    <option value="story">Story Gradient</option>
                  </select>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTriggerUpload(idx)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload</span>
                    </button>

                    {isGoogleConnected && (
                      <button
                        type="button"
                        onClick={() => onOpenDrivePicker(idx)}
                        className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <FolderOpen className="w-3 h-3" />
                        <span>Drive</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onResetItem(idx)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Polos</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
