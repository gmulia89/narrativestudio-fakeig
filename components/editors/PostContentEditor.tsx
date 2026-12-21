'use client';

import React from 'react';
import {
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Bookmark,
  FolderOpen,
  Square,
  RectangleVertical,
} from 'lucide-react';
import type { IGPostState, IGProfileState, PostAspectRatio } from '@/types/profile';
import { formatIndonesianDate, MAX_POST_SLIDES } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

interface PostContentEditorProps {
  profileState: IGProfileState;
  activeSlideIndex: number;
  isGoogleConnected: boolean;
  onSelectSlide: (idx: number) => void;
  onUpdatePost: (patch: Partial<IGPostState>) => void;
  onChangeAspectRatio: (ratio: PostAspectRatio) => void;
  onMoveSlideOrder: (idx: number, delta: -1 | 1) => void;
  onRemoveSlide: (idx: number) => void;
  onTriggerAddSlideCrop: () => void;
  onOpenDrivePickerAddSlide: () => void;
}

export default function PostContentEditor({
  profileState,
  activeSlideIndex,
  isGoogleConnected,
  onSelectSlide,
  onUpdatePost,
  onChangeAspectRatio,
  onMoveSlideOrder,
  onRemoveSlide,
  onTriggerAddSlideCrop,
  onOpenDrivePickerAddSlide,
}: PostContentEditorProps) {
  const { post } = profileState;
  const photos = post.photos;
  const isFull = photos.length >= MAX_POST_SLIDES;

  return (
    <div className="space-y-6">
      {/* 1. Slide Carousel Manager (Max 6) */}
      <div className="space-y-3.5 pb-6 border-b border-black/[0.06]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-[#1C1C1E]">
              Foto Slide Postingan
            </h3>
            <InfoTooltip text="Maksimal 6 slide foto. Setiap foto dapat dipotong 1:1 atau 4:5 lalu disimpan WebP ke subfolder Posts di Google Drive." />
            <span className="ml-1 text-xs font-mono font-semibold text-[#8E8E93] tabular-nums">
              {photos.length}/{MAX_POST_SLIDES}
            </span>
          </div>

          {/* Aspect Ratio Switcher (4:5 vs 1:1) */}
          <div className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px]">
            <button
              type="button"
              onClick={() => onChangeAspectRatio('4:5')}
              className={`min-h-[32px] px-2.5 py-1 rounded-[8px] text-xs font-semibold flex items-center gap-1 transition-all ${
                post.aspectRatio === '4:5'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <RectangleVertical className="w-3.5 h-3.5" />
              <span>4:5</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeAspectRatio('1:1')}
              className={`min-h-[32px] px-2.5 py-1 rounded-[8px] text-xs font-semibold flex items-center gap-1 transition-all ${
                post.aspectRatio === '1:1'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span>1:1</span>
            </button>
          </div>
        </div>

        {/* Slide Thumbnails Grid */}
        {photos.length === 0 ? (
          <div className="py-5 px-4 rounded-2xl border border-dashed border-black/[0.15] bg-[#F2F2F7]/50 text-center text-xs text-[#636366]">
            Belum ada foto postingan. Tambahkan hingga {MAX_POST_SLIDES} slide foto di bawah.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {photos.map((slide, idx) => {
              const isSelected = idx === activeSlideIndex;
              return (
                <div
                  key={slide.id}
                  onClick={() => onSelectSlide(idx)}
                  className={`relative rounded-2xl overflow-hidden border-2 cursor-pointer group transition-all ${
                    post.aspectRatio === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                  } ${
                    isSelected
                      ? 'border-[#007AFF] ring-2 ring-[#007AFF]/20'
                      : 'border-black/[0.08] hover:border-black/20'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.img}
                    alt={`Slide ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />

                  <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-black/75 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveSlide(idx);
                    }}
                    title="Hapus slide"
                    aria-label={`Hapus slide ${idx + 1}`}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#FF3B30] hover:bg-[#D93026] text-white flex items-center justify-center shadow-xs z-10"
                  >
                    <X className="w-3 h-3" />
                  </button>

                  {photos.length > 1 && (
                    <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between gap-1 z-10">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveSlideOrder(idx, -1);
                        }}
                        disabled={idx === 0}
                        aria-label="Geser ke kiri"
                        className={`w-5 h-5 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center ${
                          idx === 0 ? 'invisible' : ''
                        }`}
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveSlideOrder(idx, 1);
                        }}
                        disabled={idx === photos.length - 1}
                        aria-label="Geser ke kanan"
                        className={`w-5 h-5 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center ${
                          idx === photos.length - 1 ? 'invisible' : ''
                        }`}
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Add Slide Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isFull}
            onClick={onTriggerAddSlideCrop}
            className="flex-1 min-w-[170px] min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-45 rounded-xl transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {isFull ? `Maksimal ${MAX_POST_SLIDES} Foto` : 'Upload & Crop Slide'}
            </span>
          </button>

          {isGoogleConnected && (
            <button
              type="button"
              disabled={isFull}
              onClick={onOpenDrivePickerAddSlide}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 disabled:opacity-45 rounded-xl transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Dari Drive (Posts)</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Interaction Toggles & Counters */}
      <div className="space-y-3.5 pb-6 border-b border-black/[0.06]">
        <h3 className="text-sm font-semibold text-[#1C1C1E]">
          Interaksi &amp; Angka Counter
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onUpdatePost({ isLiked: !post.isLiked })}
            className={`min-h-[44px] px-3.5 py-2 rounded-2xl border text-xs font-semibold flex items-center justify-between transition-colors ${
              post.isLiked
                ? 'border-[#FF3B30]/35 bg-[#FF3B30]/[0.08] text-[#D93026]'
                : 'border-black/[0.06] bg-[#F2F2F7]/75 text-[#3C3C43] hover:bg-[#E5E5EA]/75'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Heart
                className={`w-4 h-4 ${post.isLiked ? 'fill-[#FF3B30] text-[#FF3B30]' : ''}`}
              />
              <span>Status Love</span>
            </span>
            <span className="text-[11px] font-medium">
              {post.isLiked ? 'Liked' : 'Belum'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onUpdatePost({ isBookmarked: !post.isBookmarked })}
            className={`min-h-[44px] px-3.5 py-2 rounded-2xl border text-xs font-semibold flex items-center justify-between transition-colors ${
              post.isBookmarked
                ? 'border-[#007AFF]/35 bg-[#007AFF]/[0.08] text-[#007AFF]'
                : 'border-black/[0.06] bg-[#F2F2F7]/75 text-[#3C3C43] hover:bg-[#E5E5EA]/75'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Bookmark
                className={`w-4 h-4 ${
                  post.isBookmarked ? 'fill-[#007AFF] text-[#007AFF]' : ''
                }`}
              />
              <span>Bookmark</span>
            </span>
            <span className="text-[11px] font-medium">
              {post.isBookmarked ? 'Aktif' : 'Nonaktif'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Counter Love
            </label>
            <input
              type="text"
              value={post.likesCount}
              onChange={(e) => onUpdatePost({ likesCount: e.target.value })}
              placeholder="1,240"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Komentar
            </label>
            <input
              type="text"
              value={post.commentsCount}
              onChange={(e) => onUpdatePost({ commentsCount: e.target.value })}
              placeholder="84"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Bagikan
            </label>
            <input
              type="text"
              value={post.sharesCount}
              onChange={(e) => onUpdatePost({ sharesCount: e.target.value })}
              placeholder="19"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 3. Liked By Row */}
      <div className="space-y-3.5 pb-6 border-b border-black/[0.06]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-[#1C1C1E]">
              Baris &ldquo;Liked by&rdquo;
            </h3>
            <InfoTooltip text="Gunakan tanda *teks* untuk menebalkan nama akun atau angka (mis. Liked by *nara.senja* and *1,240 others*)." />
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-[#3C3C43]">Tampilkan</span>
            <CupertinoSwitch
              checked={post.showLikedBy}
              onChange={(checked) => onUpdatePost({ showLikedBy: checked })}
              ariaLabel="Tampilkan baris Liked by"
            />
          </div>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-3 gap-3 transition-opacity ${
            post.showLikedBy ? 'opacity-100' : 'opacity-45 pointer-events-none'
          }`}
        >
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Warna Avatar Solid
            </label>
            <div className="flex items-center gap-2 px-2.5 py-1.5 bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl min-h-[42px]">
              <input
                type="color"
                value={post.likedByColor}
                onChange={(e) => onUpdatePost({ likedByColor: e.target.value })}
                className="w-7 h-7 rounded-lg cursor-pointer border-0 bg-transparent shrink-0"
              />
              <span className="text-xs font-mono font-semibold text-[#3C3C43] truncate">
                {post.likedByColor}
              </span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Teks Liked By
            </label>
            <input
              type="text"
              value={post.likedByText}
              onChange={(e) => onUpdatePost({ likedByText: e.target.value })}
              placeholder="Liked by *nara.senja* and *1,240 others*"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 4. Caption & Post Date */}
      <div className="space-y-4">
        <div>
          <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43] mb-1.5">
            <span>Caption Postingan</span>
            <InfoTooltip text="Username profil otomatis muncul di awal caption. Mendukung #hashtag & @mention berwarna biru." />
          </label>
          <textarea
            rows={3}
            value={post.caption}
            onChange={(e) => onUpdatePost({ caption: e.target.value })}
            placeholder="Tulis caption cerita novelmu di sini... #NovelCerita"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] leading-relaxed focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Pilih Tanggal
            </label>
            <input
              type="date"
              value={post.postDateISO}
              onChange={(e) => {
                const iso = e.target.value;
                onUpdatePost({
                  postDateISO: iso,
                  postDateText: formatIndonesianDate(iso),
                });
              }}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Teks Tanggal (Bisa Diedit)
            </label>
            <input
              type="text"
              value={post.postDateText}
              onChange={(e) => onUpdatePost({ postDateText: e.target.value })}
              placeholder="18 November 2026"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
