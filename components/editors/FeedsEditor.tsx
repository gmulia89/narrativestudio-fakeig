'use client';

import React from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Eye,
  RotateCcw,
  Square,
  RectangleVertical,
  FolderOpen,
} from 'lucide-react';
import type {
  FeedItem,
  FeedType,
  IGProfileState,
  PostAspectRatio,
} from '@/types/profile';
import { MAX_MEDIA_ITEMS } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';

interface FeedsEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onAddFeed: () => void;
  onRemoveFeed: (idx: number) => void;
  onSetFeedCount: (count: number) => void;
  onUpdateFeed: (idx: number, patch: Partial<FeedItem>) => void;
  onChangeGridRatio: (ratio: PostAspectRatio) => void;
  onToggleGlobalViews: (show: boolean) => void;
  onToggleAutoSyncPosts: (sync: boolean) => void;
  onResetAllBlank: () => void;
  onTriggerUpload: (idx: number) => void;
  onOpenDrivePicker: (idx: number) => void;
}

export default function FeedsEditor({
  profileState,
  isGoogleConnected,
  onAddFeed,
  onRemoveFeed,
  onSetFeedCount,
  onUpdateFeed,
  onChangeGridRatio,
  onToggleGlobalViews,
  onToggleAutoSyncPosts,
  onResetAllBlank,
  onTriggerUpload,
  onOpenDrivePicker,
}: FeedsEditorProps) {
  const { feeds, feedGridRatio, showFeedViews, autoSyncPosts } = profileState;

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="pb-4 border-b border-slate-100 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <span>Grid Feeds</span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({feeds.length}/{MAX_MEDIA_ITEMS})
            </span>
            <InfoTooltip text="Unggah foto ke grid Feed dengan pilihan rasio 1:1 (persegi) atau 4:5 (potret) ala Instagram." />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={feeds.length >= MAX_MEDIA_ITEMS}
              onClick={onAddFeed}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Feed</span>
            </button>
            <button
              type="button"
              onClick={onResetAllBlank}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap"
              title="Kembalikan semua foto feed ke warna polos"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Poloskan</span>
            </button>
          </div>
        </div>

        {/* Quick Count & Aspect Ratio Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[0, 1, 3, 6, 9, 12].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onSetFeedCount(num)}
                className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors tabular-nums ${
                  feeds.length === num
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {num === 0 ? '0' : num}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => onChangeGridRatio('1:1')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                feedGridRatio === '1:1'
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
                feedGridRatio === '4:5'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <RectangleVertical className="w-3 h-3" />
              <span>4:5</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <label className="inline-flex items-center gap-2 min-h-[32px] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showFeedViews}
              onChange={(e) => onToggleGlobalViews(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600"
            />
            <span className="font-medium text-slate-700 inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              Tampilkan Views
            </span>
          </label>

          <label className="inline-flex items-center gap-2 min-h-[32px] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoSyncPosts}
              onChange={(e) => onToggleAutoSyncPosts(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600"
            />
            <span className="font-medium text-slate-700">
              Auto sinkron angka Posts
            </span>
          </label>
        </div>
      </div>

      {/* Feed Cards Grid */}
      {feeds.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 space-y-2.5">
          <p className="text-sm font-semibold text-slate-800">
            Belum ada foto Feed
          </p>
          <button
            type="button"
            onClick={onAddFeed}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Foto Feed Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {feeds.map((item, idx) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 tabular-nums">
                  Feed #{idx + 1} · {item.aspectRatio}
                </span>
                <div className="flex items-center gap-2.5">
                  <label className="inline-flex items-center gap-1 cursor-pointer text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={item.pinned}
                      onChange={(e) => onUpdateFeed(idx, { pinned: e.target.checked })}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span>Pin</span>
                  </label>
                  <label className="inline-flex items-center gap-1 cursor-pointer text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={item.showViews}
                      onChange={(e) => onUpdateFeed(idx, { showViews: e.target.checked })}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span>Views</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onRemoveFeed(idx)}
                    className="min-w-[32px] min-h-[32px] flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Hapus foto Feed ini"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.img}
                  alt={`Feed ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className={`w-16 ${
                    item.aspectRatio === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                  } rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0`}
                />
                <div className="flex-1 space-y-2 min-w-0">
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
                      onChange={(e) => onUpdateFeed(idx, { views: e.target.value })}
                      placeholder="18.4K"
                      className={`w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:border-blue-600 ${
                        !item.showViews || !showFeedViews ? 'opacity-50' : ''
                      }`}
                    />
                  </div>

                  <select
                    value={item.type}
                    onChange={(e) =>
                      onUpdateFeed(idx, { type: e.target.value as FeedType })
                    }
                    className="w-full px-2 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600"
                  >
                    <option value="single">Tanpa Ikon Sudut</option>
                    <option value="carousel">Ikon Carousel</option>
                    <option value="reel">Ikon Video / Reels</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
