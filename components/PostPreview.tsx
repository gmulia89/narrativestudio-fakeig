'use client';

import React, { useRef } from 'react';
import { Pencil, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import type { ContentItem, IGProfileState } from '@/types/profile';
import {
  IgMoreIcon,
  PhoneBottomOsBar,
  PhoneStatusBar,
} from '@/components/PhoneOsChrome';
import {
  createSolidPlaceholderDataUrl,
  formatBioToHtml,
  formatLikedByToHtml,
  getPhoneFontClassName,
  isValidImageSrc,
} from '@/lib/defaults';

export type PostPreviewEditSection =
  | 'statusbar'
  | 'post_header'
  | 'post_media'
  | 'post_caption';

interface PostPreviewProps {
  profileState: IGProfileState;
  content: ContentItem;
  activeSlideIndex: number;
  captureAreaRef: React.RefObject<HTMLDivElement | null>;
  onChangeSlideIndex: (idx: number) => void;
  onUpdateContent: (patch: Partial<ContentItem>) => void;
  onEditSection: (section: PostPreviewEditSection) => void;
}

function HoverEditOverlay({ label }: { label: string }) {
  return (
    <div
      data-export-ignore="true"
      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute inset-0 z-30 border-2 border-dashed border-blue-500/80 bg-blue-500/[0.04]"
    >
      <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/90 text-white text-[10px] font-semibold shadow-sm">
        <Pencil className="w-2.5 h-2.5" />
        <span>{label}</span>
      </span>
    </div>
  );
}

export default function PostPreview({
  profileState,
  content,
  activeSlideIndex,
  captureAreaRef,
  onChangeSlideIndex,
  onUpdateContent,
  onEditSection,
}: PostPreviewProps) {
  const touchStartXRef = useRef<number | null>(null);

  const isDark = profileState.profileTheme === 'dark';
  const bgHex = isDark ? '#000000' : '#ffffff';
  const fgHex = isDark ? '#f5f5f5' : '#0f172a';
  const borderHex = isDark ? '#262626' : '#e2e8f0';

  const { profile, phone } = profileState;
  const post = content;
  const photos = post.photos || [];
  const clampedSlide =
    photos.length === 0 ? 0 : Math.max(0, Math.min(photos.length - 1, activeSlideIndex));

  const validAvatar = isValidImageSrc(profile.avatar)
    ? profile.avatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');

  const storyGradientCss =
    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)';
  const closeFriendsGreenCss =
    'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)';

  const avatarRingBg =
    profile.storyRing === 'story'
      ? storyGradientCss
      : profile.storyRing === 'close_friends'
      ? closeFriendsGreenCss
      : isDark
      ? '#262626'
      : '#dbdbdb';
  const avatarRingPx = profile.storyRing === 'none' ? 1 : 2;
  const avatarGapPx = profile.storyRing === 'none' ? 0 : 2;

  const osStyle = phone.osStyle === 'android' ? 'android' : 'ios';
  const phoneFontClass = getPhoneFontClassName(profileState.fontClass);

  const handleKeyActivate = (
    e: React.KeyboardEvent,
    section: PostPreviewEditSection
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onEditSection(section);
    }
  };

  const moveSlide = (delta: number) => {
    const next = clampedSlide + delta;
    if (next >= 0 && next < photos.length) {
      onChangeSlideIndex(next);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Subtle Live Preview Utility Strip */}
      <div className="w-full max-w-[375px] mb-2.5 flex items-center justify-between bg-white/95 px-3.5 py-2 rounded-2xl border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-xs">
        <span className="text-[#3C3C43] truncate">
          {post.kind === 'reel'
            ? 'Pratinjau Reel · Ketuk area untuk edit'
            : post.kind === 'tagged'
            ? 'Pratinjau Tagged · Ketuk area untuk edit'
            : 'Pratinjau Feed · Ketuk area untuk edit'}
        </span>
        {photos.length > 1 && (
          <span className="font-mono text-[11px] text-[#8E8E93] tabular-nums shrink-0 ml-2">
            {clampedSlide + 1}/{photos.length}
          </span>
        )}
      </div>

      {/* Clean Thin-Bordered Frameless Post Card */}
      <div className="w-full flex justify-center">
        <div
          id="post-capture-area"
          ref={captureAreaRef}
          style={{
            backgroundColor: bgHex,
            color: fgHex,
            borderColor: borderHex,
          }}
          className={`w-full max-w-[375px] rounded-[26px] border overflow-hidden relative flex flex-col select-none shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${phoneFontClass}`}
        >
          {/* 1. PHONE STATUS BAR (Hover/Tap -> Tampilan) */}
          {phone.osStyle !== 'none' && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Edit Status Bar & Gaya OS"
              onClick={() => onEditSection('statusbar')}
              onKeyDown={(e) => handleKeyActivate(e, 'statusbar')}
              className="shrink-0 z-20 relative group cursor-pointer focus:outline-none"
            >
              <HoverEditOverlay label="Edit Status Bar" />
              <PhoneStatusBar phone={phone} bgHex={bgHex} fgHex={fgHex} compact />
            </div>
          )}

          {/* 2. INSTAGRAM POST HEADER (Hover/Tap -> Profil & Audio) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Edit Profil & Audio"
            onClick={() => onEditSection('post_header')}
            onKeyDown={(e) => handleKeyActivate(e, 'post_header')}
            style={{ borderBottom: `1px solid ${borderHex}` }}
            className="px-3.5 py-2.5 flex items-center justify-between relative group cursor-pointer focus:outline-none"
          >
            <HoverEditOverlay label="Edit Profil & Audio" />

            <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
              <div
                style={{ background: avatarRingBg }}
                className="relative w-9 h-9 rounded-full shrink-0 aspect-square"
              >
                <div
                  style={{
                    backgroundColor: avatarGapPx > 0 ? bgHex : 'transparent',
                    inset: `${avatarRingPx}px`,
                  }}
                  className="absolute rounded-full overflow-hidden"
                >
                  <div
                    style={{ inset: `${avatarGapPx}px` }}
                    className="absolute rounded-full overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={validAvatar}
                      alt="Profile"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center block"
                    />
                  </div>
                </div>
              </div>

              <div className="min-w-0 flex-1 py-0.5">
                <div className="flex items-center gap-1 leading-[1.3]">
                  <span className="font-bold text-[13px] truncate">
                    {profile.username || 'username'}
                  </span>
                  {profile.verified && (
                    <span style={{ color: '#0095F6' }} className="inline-flex shrink-0">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 40 40" fill="currentColor">
                        <path
                          d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z"
                          fillRule="evenodd"
                        />
                      </svg>
                    </span>
                  )}
                </div>

                {post.showAudio && (
                  <div className="flex items-center gap-1 text-[11px] opacity-80 leading-[1.3] mt-0.5 truncate">
                    <span className="shrink-0">{post.audioIcon}</span>
                    <span className="truncate">{post.audioText}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-1 opacity-80 shrink-0">
              <IgMoreIcon osStyle={osStyle} />
            </div>
          </div>

          {/* 3. POST CAROUSEL MEDIA (4:5 or 1:1, Touch Swipe + Hover/Tap -> Konten) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Edit Foto Slide Post"
            onClick={() => onEditSection('post_media')}
            onKeyDown={(e) => handleKeyActivate(e, 'post_media')}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(diff) > 40) {
                e.stopPropagation();
                if (diff < 0) moveSlide(1);
                else moveSlide(-1);
              }
            }}
            className={`w-full relative overflow-hidden group cursor-pointer focus:outline-none ${
              post.aspectRatio === '1:1'
                ? 'aspect-square'
                : post.aspectRatio === '9:15'
                ? 'aspect-[9/15]'
                : 'aspect-[4/5]'
            } ${isDark ? 'bg-neutral-900' : 'bg-slate-100'}`}
          >
            <HoverEditOverlay label="Edit Foto Slide" />

            {photos.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                <ImageIcon className="w-9 h-9 mb-2 opacity-60" />
                <span className="text-xs font-semibold">Belum ada foto postingan</span>
                <span className="text-[11px] opacity-80 mt-0.5">
                  Ketuk di sini untuk mengunggah foto slide
                </span>
              </div>
            ) : (
              <div
                style={{ transform: `translateX(-${clampedSlide * 100}%)` }}
                className="flex w-full h-full transition-transform duration-300 ease-out"
              >
                {photos.map((slide, idx) => (
                  <div key={slide.id} className="min-w-full h-full shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.img}
                      alt={`Slide ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block pointer-events-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Slide Counter Indicator (Visible inside IG screenshot when > 1 slide) */}
            {photos.length > 1 && (
              <div className="absolute top-3 right-3 h-6 px-2.5 rounded-full bg-black/75 text-white text-[11px] font-semibold tracking-wide inline-flex items-center justify-center leading-none z-10 tabular-nums">
                {clampedSlide + 1}/{photos.length}
              </div>
            )}

            {/* Prev / Next Navigation Arrows (Ignored during PNG/JPG export) */}
            {photos.length > 1 && clampedSlide > 0 && (
              <button
                type="button"
                data-export-ignore="true"
                onClick={(e) => {
                  e.stopPropagation();
                  moveSlide(-1);
                }}
                aria-label="Slide sebelumnya"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center z-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {photos.length > 1 && clampedSlide < photos.length - 1 && (
              <button
                type="button"
                data-export-ignore="true"
                onClick={(e) => {
                  e.stopPropagation();
                  moveSlide(1);
                }}
                aria-label="Slide berikutnya"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center z-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* 3B. CAROUSEL DOTS ROW */}
          {photos.length > 1 && (
            <div className="pt-2.5 pb-0.5 flex items-center justify-center gap-1.5">
              {photos.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => onChangeSlideIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  style={{
                    backgroundColor: idx === clampedSlide ? '#0095F6' : fgHex,
                    opacity: idx === clampedSlide ? 1 : 0.25,
                  }}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    idx === clampedSlide ? 'scale-110' : 'hover:opacity-50'
                  }`}
                />
              ))}
            </div>
          )}

          {/* 4. ACTION BAR & CAPTION & DATE (Hover/Tap -> Konten Post) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Edit Interaksi & Caption"
            onClick={() => onEditSection('post_caption')}
            onKeyDown={(e) => handleKeyActivate(e, 'post_caption')}
            className="relative group cursor-pointer focus:outline-none"
          >
            <HoverEditOverlay label="Edit Interaksi & Caption" />

            {/* Action Bar */}
            <div className="px-3.5 pt-2.5 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateContent({ isLiked: !post.isLiked });
                  }}
                  className="flex items-center gap-1.5 focus:outline-none relative z-40"
                  aria-label="Toggle Love"
                >
                  {post.isLiked ? (
                    <svg
                      className="w-[23px] h-[23px] text-rose-500"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  ) : (
                    <svg
                      className="w-[23px] h-[23px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  )}
                  <span className="text-[13px] font-semibold tracking-tight tabular-nums">
                    {post.likesCount}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <svg
                    className="w-[22px] h-[22px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z"
                    />
                  </svg>
                  <span className="text-[13px] font-semibold tracking-tight tabular-nums">
                    {post.commentsCount}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <svg
                    className="w-[22px] h-[22px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    viewBox="0 0 24 24"
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  <span className="text-[13px] font-semibold tracking-tight tabular-nums">
                    {post.sharesCount}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateContent({ isBookmarked: !post.isBookmarked });
                }}
                className="focus:outline-none relative z-40"
                aria-label="Toggle Bookmark"
              >
                <svg
                  className="w-[22px] h-[22px]"
                  fill={post.isBookmarked ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.9"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                  />
                </svg>
              </button>
            </div>

            {/* Liked By, Caption & Post Date */}
            <div className="px-3.5 pb-4 space-y-1.5 text-[13px]">
              {post.showLikedBy && post.likedByText.trim() !== '' && (
                <div className="flex items-center gap-2 pt-0.5">
                  <div
                    className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: post.likedByColor || '#6366f1' }}
                  />
                  <div
                    className="leading-snug text-[12.5px]"
                    dangerouslySetInnerHTML={{
                      __html: formatLikedByToHtml(post.likedByText),
                    }}
                  />
                </div>
              )}

              <div className="leading-[1.4] break-words">
                <span className="font-bold mr-1.5">
                  {profile.username || 'username'}
                </span>
                <span
                  className="whitespace-pre-line"
                  dangerouslySetInnerHTML={{
                    __html: formatBioToHtml(post.caption || '', isDark),
                  }}
                />
              </div>

              {post.postDateText.trim() !== '' && (
                <div className="text-[11px] opacity-55 pt-0.5 font-medium">
                  {post.postDateText}
                </div>
              )}
            </div>
          </div>

          {/* 5. OS SYSTEM BOTTOM NAVIGATION BAR (Hover/Tap -> Tampilan) */}
          {phone.osStyle !== 'none' && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Edit Bar Navigasi Ponsel"
              onClick={() => onEditSection('statusbar')}
              onKeyDown={(e) => handleKeyActivate(e, 'statusbar')}
              className="relative group cursor-pointer focus:outline-none shrink-0"
            >
              <HoverEditOverlay label="Edit Gaya OS" />
              <PhoneBottomOsBar
                phone={phone}
                bgHex={bgHex}
                fgHex={fgHex}
                borderHex={borderHex}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
