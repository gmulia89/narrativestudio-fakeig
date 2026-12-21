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
  GripVertical,
} from 'lucide-react';
import type {
  FeedItem,
  FeedType,
  IGProfileState,
  PostAspectRatio,
} from '@/types/profile';
import { MAX_MEDIA_ITEMS } from '@/lib/defaults';
import { usePointerReorder } from '@/lib/usePointerReorder';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

interface FeedsEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onAddFeed: () => void;
  onRemoveFeed: (idx: number) => void;
  onSetFeedCount: (count: number) => void;
  onUpdateFeed: (idx: number, patch: Partial<FeedItem>) => void;
  onReorderFeeds: (fromIndex: number, toIndex: number) => void;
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
  onReorderFeeds,
  onChangeGridRatio,
  onToggleGlobalViews,
  onToggleAutoSyncPosts,
  onResetAllBlank,
  onTriggerUpload,
  onOpenDrivePicker,
}: FeedsEditorProps) {
  const { feeds, feedGridRatio, showFeedViews, autoSyncPosts } = profileState;
  const { dragIndex, hoverIndex, startDrag } = usePointerReorder({
    groupId: 'editor-feeds',
    enabled: feeds.length > 1,
    onReorder: onReorderFeeds,
  });

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="pb-4 border-b border-black/[0.06] space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1C1E]">
            <span>Grid Feeds</span>
            <span className="font-mono text-xs text-[#8E8E93] tabular-nums">
              ({feeds.length}/{MAX_MEDIA_ITEMS})
            </span>
            <InfoTooltip text="Unggah foto ke grid Feed dengan pilihan rasio 1:1 (persegi) atau 4:5 (potret) ala Instagram." />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={feeds.length >= MAX_MEDIA_ITEMS}
              onClick={onAddFeed}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-50 rounded-full transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Feed</span>
            </button>
            <button
              type="button"
              onClick={onResetAllBlank}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#3C3C43] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors whitespace-nowrap"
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
                className={`min-h-[32px] px-2.5 py-1 text-xs font-semibold rounded-full transition-colors tabular-nums ${
                  feeds.length === num
                    ? 'bg-[#007AFF] text-white'
                    : 'bg-[#F2F2F7] text-[#3C3C43] hover:bg-[#E5E5EA]'
                }`}
              >
                {num === 0 ? '0' : num}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px]">
            <button
              type="button"
              onClick={() => onChangeGridRatio('1:1')}
              className={`min-h-[32px] px-2.5 py-1 rounded-[8px] text-xs font-semibold flex items-center gap-1 transition-all ${
                feedGridRatio === '1:1'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <Square className="w-3 h-3" />
              <span>1:1</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeGridRatio('4:5')}
              className={`min-h-[32px] px-2.5 py-1 rounded-[8px] text-xs font-semibold flex items-center gap-1 transition-all ${
                feedGridRatio === '4:5'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <RectangleVertical className="w-3 h-3" />
              <span>4:5</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
            <span className="text-xs font-medium text-[#1C1C1E] inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#007AFF]" />
              Tampilkan Views
            </span>
            <CupertinoSwitch
              checked={showFeedViews}
              onChange={onToggleGlobalViews}
              ariaLabel="Tampilkan Views di Grid Feed"
            />
          </div>

          <div className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
            <span className="text-xs font-medium text-[#1C1C1E]">
              Auto sinkron angka Posts
            </span>
            <CupertinoSwitch
              checked={autoSyncPosts}
              onChange={onToggleAutoSyncPosts}
              ariaLabel="Auto sinkron angka Posts"
            />
          </div>
        </div>
      </div>

      {/* Feed Cards Grid */}
      {feeds.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-black/[0.15] bg-[#F2F2F7]/50 space-y-2.5">
          <p className="text-sm font-semibold text-[#1C1C1E]">
            Belum ada foto Feed
          </p>
          <button
            type="button"
            onClick={onAddFeed}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Foto Feed Pertama</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {feeds.length > 1 && (
            <p className="text-[11px] text-[#636366] flex items-center gap-1.5">
              <GripVertical className="w-3.5 h-3.5 text-[#8E8E93] shrink-0" />
              <span>
                Seret ikon pegangan di kiri atas kartu untuk mengatur ulang urutan Feeds.
              </span>
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {feeds.map((item, idx) => {
              const isDragged = dragIndex === idx;
              const isDropTarget =
                dragIndex !== null && hoverIndex === idx && hoverIndex !== dragIndex;

              return (
                <div
                  key={item.id}
                  data-reorder-group="editor-feeds"
                  data-reorder-index={idx}
                  className={`p-3.5 rounded-2xl border flex flex-col gap-3 transition-all duration-150 ${
                    isDragged
                      ? 'opacity-50 scale-[0.98] border-[#007AFF] border-dashed bg-[#007AFF]/5'
                      : isDropTarget
                      ? 'border-[#007AFF] ring-2 ring-[#007AFF]/25 bg-[#007AFF]/[0.04]'
                      : 'border-black/[0.06] bg-[#F2F2F7]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {feeds.length > 1 && (
                        <button
                          type="button"
                          onPointerDown={(e) => startDrag(idx, e)}
                          aria-label={`Geser Feed #${idx + 1}`}
                          title="Seret untuk mengatur ulang posisi"
                          className="min-w-[32px] min-h-[32px] -ml-1 flex items-center justify-center rounded-lg text-[#8E8E93] hover:text-[#1C1C1E] hover:bg-black/[0.05] cursor-grab active:cursor-grabbing touch-none select-none shrink-0"
                        >
                          <GripVertical className="w-4 h-4" />
                        </button>
                      )}
                      <span className="text-xs font-semibold text-[#1C1C1E] tabular-nums truncate">
                        Feed #{idx + 1} · {item.aspectRatio}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateFeed(idx, { pinned: !item.pinned })}
                    className={`min-h-[28px] px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                      item.pinned
                        ? 'bg-[#007AFF] text-white'
                        : 'bg-white text-[#636366] border border-black/[0.08] hover:text-[#1C1C1E]'
                    }`}
                  >
                    Pin
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateFeed(idx, { showViews: !item.showViews })}
                    className={`min-h-[28px] px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                      item.showViews
                        ? 'bg-[#007AFF] text-white'
                        : 'bg-white text-[#636366] border border-black/[0.08] hover:text-[#1C1C1E]'
                    }`}
                  >
                    Views
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFeed(idx)}
                    className="min-w-[32px] min-h-[32px] flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-full transition-colors"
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
                  } rounded-xl object-cover border border-black/[0.08] bg-white shrink-0`}
                />
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTriggerUpload(idx)}
                      className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-xl transition-colors"
                    >
                      <Upload className="w-3 h-3 shrink-0" />
                      <span>Upload</span>
                    </button>
                    {isGoogleConnected && (
                      <button
                        type="button"
                        onClick={() => onOpenDrivePicker(idx)}
                        className="min-h-[36px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-xl transition-colors shrink-0"
                        title="Pilih dari Google Drive"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Drive</span>
                      </button>
                    )}
                  </div>

                  <div className="relative flex items-center">
                    <Eye className="w-3.5 h-3.5 text-[#8E8E93] absolute left-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={item.views}
                      onChange={(e) => onUpdateFeed(idx, { views: e.target.value })}
                      placeholder="18.4K"
                      className={`w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:outline-none focus:border-[#007AFF] transition-colors ${
                        !item.showViews || !showFeedViews ? 'opacity-45' : ''
                      }`}
                    />
                  </div>

                  <select
                    value={item.type}
                    onChange={(e) =>
                      onUpdateFeed(idx, { type: e.target.value as FeedType })
                    }
                    className="w-full px-2.5 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#3C3C43] focus:outline-none focus:border-[#007AFF] transition-colors"
                  >
                    <option value="single">Tanpa Ikon Sudut</option>
                    <option value="carousel">Ikon Carousel</option>
                    <option value="reel">Ikon Video / Reels</option>
                  </select>
                </div>
              </div>
            </div>
            );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
