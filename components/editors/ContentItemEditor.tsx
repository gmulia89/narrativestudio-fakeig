'use client';

import React, { useMemo } from 'react';
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
  FolderOpen,
  Music2,
  MessageSquareText,
  Palette,
  Code2,
  Pin,
  Eye,
  Heart,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Film,
  UserSquare2,
  Calendar,
} from 'lucide-react';
import type {
  ContentAspectRatio,
  ContentItem,
  ContentKind,
  FeedType,
  FontClass,
  IGProfileState,
  PhoneStatusConfig,
  ProfileTheme,
} from '@/types/profile';
import {
  MAX_POST_SLIDES,
  createSolidPlaceholderDataUrl,
  formatIndonesianDate,
  isValidImageSrc,
} from '@/lib/defaults';
import CupertinoSwitch from '@/components/CupertinoSwitch';
import PhoneAppearanceEditor from '@/components/editors/PhoneAppearanceEditor';
import EmbedHtmlEditor from '@/components/editors/EmbedHtmlEditor';

export type ContentEditorTab = 'media' | 'details' | 'appearance' | 'embed';

interface ContentItemEditorProps {
  profileState: IGProfileState;
  content: ContentItem;
  activeTab: ContentEditorTab;
  activeSlideIndex: number;
  isGoogleConnected: boolean;
  onChangeTab: (tab: ContentEditorTab) => void;
  onChangeSlideIndex: (idx: number) => void;
  onUpdateContent: (patch: Partial<ContentItem>) => void;
  onUpdateFont: (fontClass: FontClass) => void;
  onUpdateTheme: (theme: ProfileTheme) => void;
  onUpdatePhone: (patch: Partial<PhoneStatusConfig>) => void;
  onAddSlide: () => void;
  onRemoveSlide: (idx: number) => void;
  onMoveSlide: (fromIdx: number, toIdx: number) => void;
  onTriggerUploadSlide: (slideIdx: number) => void;
  onOpenDrivePickerSlide: (slideIdx: number) => void;
  onOpenEmbedPreview: (html: string) => void;
  hideTabBar?: boolean;
}

const KIND_OPTIONS: { id: ContentKind; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'feed', label: 'Feed', icon: LayoutGrid },
  { id: 'reel', label: 'Reel', icon: Film },
  { id: 'tagged', label: 'Tagged', icon: UserSquare2 },
];

const FEED_TYPE_OPTIONS: { id: FeedType; label: string }[] = [
  { id: 'single', label: 'Foto Tunggal' },
  { id: 'carousel', label: 'Carousel' },
  { id: 'reel', label: 'Video / Reel' },
];

const RATIO_OPTIONS: { id: ContentAspectRatio; label: string }[] = [
  { id: '1:1', label: '1:1 Kotak' },
  { id: '4:5', label: '4:5 Potret' },
  { id: '9:15', label: '9:15 Reel' },
];

const LIKED_DOT_COLORS = [
  '#6366f1',
  '#ec4899',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#1c1c1e',
];

export default function ContentItemEditor({
  profileState,
  content,
  activeTab,
  activeSlideIndex,
  isGoogleConnected,
  onChangeTab,
  onChangeSlideIndex,
  onUpdateContent,
  onUpdateFont,
  onUpdateTheme,
  onUpdatePhone,
  onAddSlide,
  onRemoveSlide,
  onMoveSlide,
  onTriggerUploadSlide,
  onOpenDrivePickerSlide,
  onOpenEmbedPreview,
  hideTabBar = false,
}: ContentItemEditorProps) {
  const photos = content.photos || [];
  const safeSlideIdx =
    photos.length === 0 ? 0 : Math.max(0, Math.min(photos.length - 1, activeSlideIndex));

  const kindLabel = useMemo(() => {
    if (content.kind === 'reel') return 'Reel';
    if (content.kind === 'tagged') return 'Tagged';
    return 'Feed';
  }, [content.kind]);

  const handleKindChange = (nextKind: ContentKind) => {
    const patch: Partial<ContentItem> = { kind: nextKind };
    if (nextKind === 'reel') {
      patch.feedType = 'reel';
      if (content.aspectRatio === '1:1') {
        patch.aspectRatio = '9:15';
      }
      patch.showAudio = true;
    } else if (content.kind === 'reel') {
      patch.feedType = photos.length > 1 ? 'carousel' : 'single';
      if (content.aspectRatio === '9:15') {
        patch.aspectRatio = '4:5';
      }
    }
    onUpdateContent(patch);
  };

  const handleRatioChange = (nextRatio: ContentAspectRatio) => {
    onUpdateContent({
      aspectRatio: nextRatio,
      photos: photos.map((p) => ({ ...p, aspectRatio: nextRatio })),
    });
  };

  return (
    <div className="space-y-5">
      {/* Segmented Sub-tabs (hidden when unified top underline tab bar is rendered by parent) */}
      {!hideTabBar && (
        <div
          className="grid grid-cols-2 sm:grid-cols-4 bg-[#767680]/[0.12] p-[3px] rounded-[11px] gap-0.5"
          role="tablist"
          aria-label="Tab Editor Konten"
        >
          {(
            [
              { id: 'media', label: 'Konten & Slide', icon: ImageIcon },
              { id: 'details', label: 'Detail & Aksi', icon: MessageSquareText },
              { id: 'appearance', label: 'Tampilan & OS', icon: Palette },
              { id: 'embed', label: 'Embed HTML', icon: Code2 },
            ] as {
              id: ContentEditorTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-[8.5px] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                    : 'text-[#636366] hover:text-[#1C1C1E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: MEDIA & SLIDE */}
      {activeTab === 'media' && (
        <div className="space-y-5">
          {/* Category / Kind Switcher */}
          <div className="space-y-2 pb-4 border-b border-black/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[13px] font-semibold text-[#1C1C1E]">
                Penempatan di Fake Profile
              </label>
              <span className="text-xs font-medium text-[#007AFF]">
                Auto-sync grid {kindLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 bg-[#767680]/[0.12] p-[3px] rounded-[11px] gap-0.5">
              {KIND_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = content.kind === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleKindChange(opt.id)}
                    className={`min-h-[38px] rounded-[8.5px] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#007AFF] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                        : 'text-[#636366] hover:text-[#1C1C1E]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid Badge, Ratio & Views */}
          <div className="space-y-3.5 pb-4 border-b border-black/[0.06]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                  Rasio Bingkai
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {RATIO_OPTIONS.map((r) => {
                    const active = content.aspectRatio === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleRatioChange(r.id)}
                        className={`min-h-[36px] px-1.5 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#007AFF] text-white border-[#007AFF]'
                            : 'bg-[#F2F2F7]/80 text-[#3C3C43] border-black/[0.06] hover:bg-[#E5E5EA]'
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {content.kind === 'feed' && (
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                    Ikon Pojok Grid Feed
                  </label>
                  <select
                    value={content.feedType}
                    onChange={(e) =>
                      onUpdateContent({ feedType: e.target.value as FeedType })
                    }
                    className="w-full min-h-[36px] px-3 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
                  >
                    {FEED_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-center justify-between bg-[#F2F2F7]/65 rounded-2xl px-3.5 py-2.5 border border-black/[0.05]">
                <div className="flex items-center gap-2 min-w-0">
                  <Pin className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
                  <span className="text-xs font-semibold text-[#1C1C1E] truncate">
                    Sematkan (Pin)
                  </span>
                </div>
                <CupertinoSwitch
                  checked={Boolean(content.pinned)}
                  onChange={(checked) => onUpdateContent({ pinned: checked })}
                  ariaLabel="Sematkan konten di atas grid"
                />
              </div>

              <div className="flex items-center justify-between gap-2 bg-[#F2F2F7]/65 rounded-2xl px-3.5 py-2 border border-black/[0.05]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Eye className="w-3.5 h-3.5 text-[#636366] shrink-0" />
                  <input
                    type="text"
                    value={content.views}
                    onChange={(e) => onUpdateContent({ views: e.target.value })}
                    placeholder="Views (mis. 12.4K)"
                    className="w-full min-w-0 bg-transparent text-xs font-semibold text-[#1C1C1E] placeholder:text-[#8E8E93] focus:outline-none tabular-nums"
                  />
                </div>
                <CupertinoSwitch
                  checked={content.showViews !== false}
                  onChange={(checked) => onUpdateContent({ showViews: checked })}
                  ariaLabel="Tampilkan angka views di grid"
                />
              </div>
            </div>
          </div>

          {/* Slide Manager */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-semibold text-[#1C1C1E]">
                  Slide Foto ({photos.length}/{MAX_POST_SLIDES})
                </h4>
                <p className="text-[11px] text-[#636366] mt-0.5">
                  Slide 1 otomatis menjadi thumbnail pada grid Fake Profile.
                </p>
              </div>
              {photos.length < MAX_POST_SLIDES && (
                <button
                  type="button"
                  onClick={onAddSlide}
                  className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Slide</span>
                </button>
              )}
            </div>

            {photos.length === 0 ? (
              <button
                type="button"
                onClick={onAddSlide}
                className="w-full py-10 border-2 border-dashed border-black/15 rounded-2xl flex flex-col items-center justify-center gap-2 text-[#636366] hover:border-[#007AFF] hover:text-[#007AFF] transition-colors cursor-pointer"
              >
                <ImageIcon className="w-6 h-6" />
                <span className="text-xs font-semibold">Tambah Slide Pertama</span>
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {photos.map((slide, idx) => {
                  const isSelected = idx === safeSlideIdx;
                  const src = isValidImageSrc(slide.img)
                    ? slide.img
                    : createSolidPlaceholderDataUrl(320, 400, '#E2E8F0');
                  return (
                    <div
                      key={slide.id}
                      onClick={() => onChangeSlideIndex(idx)}
                      className={`rounded-2xl border p-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#007AFF] bg-[#007AFF]/[0.05] shadow-[0_1px_4px_rgba(0,122,255,0.12)]'
                          : 'border-black/[0.07] bg-[#F2F2F7]/50 hover:bg-[#F2F2F7]'
                      }`}
                    >
                      <div className="flex gap-2.5 items-start">
                        <div className="relative w-16 aspect-[4/5] rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-black/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt={`Slide ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover block"
                          />
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-bold tabular-nums leading-none">
                            {idx + 1}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-[#1C1C1E] truncate">
                              {idx === 0 ? 'Cover / Slide 1' : `Slide ${idx + 1}`}
                            </span>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onMoveSlide(idx, idx - 1);
                                }}
                                aria-label="Geser ke kiri"
                                className="w-6 h-6 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === photos.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onMoveSlide(idx, idx + 1);
                                }}
                                aria-label="Geser ke kanan"
                                className="w-6 h-6 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/10 disabled:opacity-30 cursor-pointer"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                              {photos.length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onRemoveSlide(idx);
                                  }}
                                  aria-label="Hapus slide"
                                  className="w-6 h-6 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTriggerUploadSlide(idx);
                              }}
                              className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-black/[0.08] hover:border-[#007AFF] text-[11px] font-semibold text-[#1C1C1E] cursor-pointer"
                            >
                              <Upload className="w-3 h-3 text-[#007AFF]" />
                              <span>Upload</span>
                            </button>
                            {isGoogleConnected && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenDrivePickerSlide(idx);
                                }}
                                className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-black/[0.08] hover:border-[#007AFF] text-[11px] font-semibold text-[#1C1C1E] cursor-pointer"
                              >
                                <FolderOpen className="w-3 h-3 text-[#007AFF]" />
                                <span>Drive</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DETAILS & INTERACTION */}
      {activeTab === 'details' && (
        <div className="space-y-5">
          {/* Audio */}
          <div className="space-y-3 pb-4 border-b border-black/[0.06]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music2 className="w-4 h-4 text-[#007AFF]" />
                <span className="text-xs font-semibold text-[#1C1C1E]">
                  Label Audio / Musik
                </span>
              </div>
              <CupertinoSwitch
                checked={content.showAudio}
                onChange={(checked) => onUpdateContent({ showAudio: checked })}
                ariaLabel="Tampilkan label audio"
              />
            </div>

            {content.showAudio && (
              <div className="grid grid-cols-[64px_1fr] gap-2">
                <input
                  type="text"
                  value={content.audioIcon}
                  onChange={(e) => onUpdateContent({ audioIcon: e.target.value })}
                  placeholder="🎵"
                  className="px-3 py-2.5 text-center text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl focus:bg-white focus:outline-none focus:border-[#007AFF]"
                />
                <input
                  type="text"
                  value={content.audioText}
                  onChange={(e) => onUpdateContent({ audioText: e.target.value })}
                  placeholder="Nama lagu atau Original Audio"
                  className="px-3.5 py-2.5 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
                />
              </div>
            )}
          </div>

          {/* Metrics & Toggles */}
          <div className="space-y-3 pb-4 border-b border-black/[0.06]">
            <h4 className="text-xs font-semibold text-[#1C1C1E]">Angka Interaksi</h4>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-[#636366] mb-1">
                  Likes
                </label>
                <input
                  type="text"
                  value={content.likesCount}
                  onChange={(e) => onUpdateContent({ likesCount: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-semibold bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#636366] mb-1">
                  Komentar
                </label>
                <input
                  type="text"
                  value={content.commentsCount}
                  onChange={(e) => onUpdateContent({ commentsCount: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-semibold bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#636366] mb-1">
                  Share
                </label>
                <input
                  type="text"
                  value={content.sharesCount}
                  onChange={(e) => onUpdateContent({ sharesCount: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-semibold bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onUpdateContent({ isLiked: !content.isLiked })}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  content.isLiked
                    ? 'bg-rose-50 text-rose-600 border-rose-200'
                    : 'bg-[#F2F2F7]/75 text-[#3C3C43] border-black/[0.06]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${content.isLiked ? 'fill-current' : ''}`} />
                <span>{content.isLiked ? 'Sudah Like' : 'Belum Like'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateContent({ isBookmarked: !content.isBookmarked })}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  content.isBookmarked
                    ? 'bg-[#007AFF]/10 text-[#007AFF] border-[#007AFF]/30'
                    : 'bg-[#F2F2F7]/75 text-[#3C3C43] border-black/[0.06]'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${content.isBookmarked ? 'fill-current' : ''}`}
                />
                <span>{content.isBookmarked ? 'Tersimpan' : 'Belum Simpan'}</span>
              </button>
            </div>
          </div>

          {/* Liked by row */}
          <div className="space-y-3 pb-4 border-b border-black/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1C1C1E]">
                Baris &ldquo;Liked by ...&rdquo;
              </span>
              <CupertinoSwitch
                checked={content.showLikedBy}
                onChange={(checked) => onUpdateContent({ showLikedBy: checked })}
                ariaLabel="Tampilkan baris liked by"
              />
            </div>

            {content.showLikedBy && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={content.likedByText}
                  onChange={(e) => onUpdateContent({ likedByText: e.target.value })}
                  placeholder="Liked by *nara* and *others*"
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
                />
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#636366]">Warna avatar kecil:</span>
                  <div className="flex items-center gap-1.5">
                    {LIKED_DOT_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onUpdateContent({ likedByColor: hex })}
                        style={{ backgroundColor: hex }}
                        aria-label={`Pilih warna ${hex}`}
                        className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                          content.likedByColor === hex
                            ? 'border-[#007AFF] scale-110'
                            : 'border-white shadow-sm'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Caption */}
          <div className="space-y-2 pb-4 border-b border-black/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#1C1C1E]">Caption</label>
              <span className="text-[11px] text-[#8E8E93]">
                Gunakan @mention &amp; #hashtag
              </span>
            </div>
            <textarea
              rows={4}
              value={content.caption}
              onChange={(e) => onUpdateContent({ caption: e.target.value })}
              placeholder="Tulis caption cerita..."
              className="w-full px-3.5 py-2.5 text-xs bg-[#F2F2F7]/75 border border-black/[0.08] rounded-2xl text-[#1C1C1E] leading-relaxed focus:bg-white focus:outline-none focus:border-[#007AFF]"
            />
          </div>

          {/* Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#3C3C43] mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>Pilih Tanggal</span>
              </label>
              <input
                type="date"
                value={content.postDateISO || ''}
                onChange={(e) => {
                  const iso = e.target.value;
                  onUpdateContent({
                    postDateISO: iso,
                    postDateText: iso ? formatIndonesianDate(iso) : content.postDateText,
                  });
                }}
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Teks Tanggal Tampil
              </label>
              <input
                type="text"
                value={content.postDateText}
                onChange={(e) => onUpdateContent({ postDateText: e.target.value })}
                placeholder="18 November 2026"
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: APPEARANCE & OS */}
      {activeTab === 'appearance' && (
        <PhoneAppearanceEditor
          profileState={profileState}
          onUpdateFont={onUpdateFont}
          onUpdateTheme={onUpdateTheme}
          onUpdatePhone={onUpdatePhone}
        />
      )}

      {/* TAB 4: EMBED HTML */}
      {activeTab === 'embed' && (
        <EmbedHtmlEditor
          studioMode="content"
          profileState={profileState}
          activeContent={content}
          onOpenPreview={onOpenEmbedPreview}
        />
      )}
    </div>
  );
}
