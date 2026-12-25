'use client';

import React from 'react';
import {
  BadgeCheck,
  Eye,
  Heart,
  MapPin,
  MoreHorizontal,
  Music2,
  Send,
  Star,
  X,
  AtSign,
  Hash,
  Clock,
  Share2,
} from 'lucide-react';
import type { IGProfileState, StoryItem } from '@/types/profile';
import { PhoneBottomOsBar, PhoneStatusBar } from '@/components/PhoneOsChrome';
import {
  createSolidPlaceholderDataUrl,
  getPhoneFontClassName,
  isValidImageSrc,
} from '@/lib/defaults';

interface StoryPreviewProps {
  profileState: IGProfileState;
  story: StoryItem;
  captureAreaRef: React.RefObject<HTMLDivElement | null>;
  onUpdateStory: (patch: Partial<StoryItem>) => void;
  onEditSection?: (section: 'media' | 'header' | 'appearance') => void;
}

export default function StoryPreview({
  profileState,
  story,
  captureAreaRef,
  onUpdateStory,
  onEditSection,
}: StoryPreviewProps) {
  const { profile, phone } = profileState;
  const phoneFontClass = getPhoneFontClassName(profileState.fontClass);
  const validAvatar = isValidImageSrc(profile.avatar)
    ? profile.avatar
    : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1');
  const validStoryImg = isValidImageSrc(story.img)
    ? story.img
    : createSolidPlaceholderDataUrl(540, 960, '#1C1C1E');

  const segTotal = Math.max(1, Math.min(8, story.progressTotal || 1));
  const segIndex = Math.max(1, Math.min(segTotal, story.progressIndex || 1));

  const backgroundStyle: React.CSSProperties =
    story.backgroundMode === 'solid'
      ? { backgroundColor: story.backgroundValue || '#1C1C1E' }
      : story.backgroundMode === 'gradient'
      ? { background: story.backgroundValue || 'linear-gradient(155deg,#4f46e5,#ec4899)' }
      : { backgroundColor: '#000000' };

  const renderStickerIcon = () => {
    switch (story.stickerType) {
      case 'location':
        return <MapPin className="w-3.5 h-3.5 text-[#FF3B30] shrink-0" />;
      case 'mention':
        return <AtSign className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />;
      case 'hashtag':
        return <Hash className="w-3.5 h-3.5 text-[#5856D6] shrink-0" />;
      case 'time':
        return <Clock className="w-3.5 h-3.5 text-[#1C1C1E] shrink-0" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full max-w-[360px] mb-2.5 flex items-center justify-between bg-white/95 px-3.5 py-2 rounded-2xl border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-xs">
        <span className="text-[#3C3C43] truncate">
          Pratinjau Story 9:16 · @{profile.username || 'profil'}
        </span>
        <span className="font-mono text-[11px] text-[#8E8E93] tabular-nums shrink-0 ml-2">
          {segIndex}/{segTotal}
        </span>
      </div>

      <div className="w-full flex justify-center">
        <div
          id="story-capture-area"
          ref={captureAreaRef}
          className={`w-full max-w-[360px] rounded-[26px] border border-black/[0.12] overflow-hidden relative flex flex-col select-none bg-black shadow-[0_8px_28px_rgba(0,0,0,0.12)] ${phoneFontClass}`}
        >
          {/* OS Status Bar */}
          <div
            onClick={() => onEditSection?.('appearance')}
            className="shrink-0 z-20 cursor-pointer"
          >
            <PhoneStatusBar phone={phone} bgHex="#000000" fgHex="#FFFFFF" compact />
          </div>

          {/* 9:16 Story Canvas */}
          <div
            style={backgroundStyle}
            className="relative w-full aspect-[9/16] overflow-hidden flex flex-col justify-between"
          >
            {story.backgroundMode === 'image' && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={validStoryImg}
                alt={story.label || 'Story'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
            )}

            {/* Top & Bottom Scrims for Legibility */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 via-black/25 to-transparent z-[1]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 via-black/25 to-transparent z-[1]" />

            {/* Top Story Chrome: Progress Segments + Contact Header */}
            <div
              onClick={() => onEditSection?.('header')}
              className="relative z-10 px-3 pt-2.5 space-y-2.5 cursor-pointer"
            >
              {/* Segmented Progress Bars */}
              <div className="flex items-center gap-1">
                {Array.from({ length: segTotal }).map((_, idx) => {
                  const active = idx < segIndex;
                  return (
                    <div
                      key={idx}
                      className="flex-1 h-[2.5px] rounded-full bg-white/35 overflow-hidden"
                    >
                      <div
                        className={`h-full rounded-full bg-white ${
                          active ? 'w-full' : 'w-0'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Header Row */}
              <div className="flex items-center justify-between gap-2 text-white">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full overflow-hidden shrink-0 ${
                      story.isCloseFriends
                        ? 'ring-2 ring-[#34C759] ring-offset-1 ring-offset-black/40'
                        : 'border border-white/60'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={validAvatar}
                      alt={profile.username}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="text-[12.5px] font-semibold leading-tight truncate drop-shadow-xs">
                        {profile.username || 'username'}
                      </span>
                      {profile.verified && (
                        <BadgeCheck className="w-3.5 h-3.5 text-[#0095F6] fill-white shrink-0" />
                      )}
                      {story.timeAgo.trim() !== '' && (
                        <span className="text-[11.5px] text-white/75 font-medium shrink-0 ml-0.5">
                          {story.timeAgo}
                        </span>
                      )}
                    </div>
                    {story.showMusic && (story.musicTitle || story.musicArtist) && (
                      <div className="flex items-center gap-1 text-[10.5px] text-white/90 truncate mt-0.5">
                        <Music2 className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">
                          {[story.musicTitle, story.musicArtist]
                            .filter(Boolean)
                            .join(' • ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {story.isCloseFriends && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#34C759] text-white text-[10px] font-bold">
                      <Star className="w-2.5 h-2.5 fill-white" />
                      <span className="sr-only">Close Friends</span>
                    </span>
                  )}
                  <MoreHorizontal className="w-4 h-4 text-white/90" />
                  <X className="w-5 h-5 text-white/90" />
                </div>
              </div>
            </div>

            {/* Middle Area: Text Overlays & Sticker */}
            <div
              onClick={() => onEditSection?.('media')}
              className="relative z-10 flex-1 cursor-pointer"
            >
              {story.textOverlays.map((ov) => {
                if (!ov.text.trim()) return null;
                const sizeClass =
                  ov.size === 'sm'
                    ? 'text-xs'
                    : ov.size === 'lg'
                    ? 'text-lg leading-snug'
                    : 'text-sm leading-snug';
                const alignClass =
                  ov.align === 'left'
                    ? 'text-left'
                    : ov.align === 'right'
                    ? 'text-right'
                    : 'text-center';
                const styleClass =
                  ov.style === 'bubble_dark'
                    ? 'bg-black/75 text-white px-3.5 py-2 rounded-xl'
                    : ov.style === 'bubble_light'
                    ? 'bg-white/95 text-[#1C1C1E] px-3.5 py-2 rounded-xl shadow-sm'
                    : ov.style === 'accent'
                    ? 'bg-[#007AFF] text-white px-3.5 py-2 rounded-xl shadow-sm'
                    : 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] px-2 py-1';

                return (
                  <div
                    key={ov.id}
                    style={{
                      left: `${ov.xPercent}%`,
                      top: `${ov.yPercent}%`,
                      transform: 'translate(-50%, -50%)',
                      color: ov.style === 'clean' ? ov.color || '#FFFFFF' : undefined,
                    }}
                    className={`absolute max-w-[82%] font-semibold whitespace-pre-line break-words ${sizeClass} ${alignClass} ${styleClass}`}
                  >
                    {ov.text}
                  </div>
                );
              })}

              {story.stickerType !== 'none' && story.stickerText.trim() !== '' && (
                <div className="absolute left-1/2 bottom-5 -translate-x-1/2 max-w-[84%]">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 text-[#1C1C1E] text-xs font-bold shadow-md">
                    {renderStickerIcon()}
                    <span className="truncate tracking-tight">
                      {story.stickerType === 'mention' && !story.stickerText.startsWith('@')
                        ? `@${story.stickerText}`
                        : story.stickerType === 'hashtag' && !story.stickerText.startsWith('#')
                        ? `#${story.stickerText}`
                        : story.stickerText}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Story Bar: Viewer Reply OR Owner Views */}
            <div className="relative z-10 px-3 pb-3 pt-1">
              {story.viewerMode === 'owner' ? (
                <div className="flex items-center justify-between text-white px-1 py-1">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-1.5">
                      <span className="w-5 h-5 rounded-full bg-white/30 border border-black/40" />
                      <span className="w-5 h-5 rounded-full bg-white/50 border border-black/40" />
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{story.viewsCount || '0'} Tayangan</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-white/90">
                    <Share2 className="w-4 h-4" />
                    <MoreHorizontal className="w-4 h-4" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 text-white">
                  <div className="flex-1 h-10 px-4 rounded-full border border-white/55 bg-black/20 backdrop-blur-xs flex items-center text-[12.5px] text-white/85 truncate">
                    {story.replyPlaceholder || 'Kirim pesan...'}
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateStory({ isLiked: !story.isLiked })}
                    aria-label="Suka Story"
                    className="p-1.5 active:scale-90 transition-transform"
                  >
                    <Heart
                      className={`w-6 h-6 ${
                        story.isLiked ? 'text-[#FF3B30] fill-[#FF3B30]' : 'text-white'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    aria-label="Bagikan Story"
                    className="p-1.5"
                  >
                    <Send className="w-5 h-5 text-white -rotate-12" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* OS Bottom Navigation Bar */}
          {story.showBottomOsBar && (
            <div
              onClick={() => onEditSection?.('appearance')}
              className="shrink-0 cursor-pointer"
            >
              <PhoneBottomOsBar
                phone={phone}
                bgHex="#000000"
                fgHex="#FFFFFF"
                borderHex="#1F1F1F"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
