'use client';

import React, { useRef, useState } from 'react';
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
import type { IGProfileState, StoryItem, StoryTextOverlay } from '@/types/profile';
import { PhoneBottomOsBar, PhoneStatusBar } from '@/components/PhoneOsChrome';
import {
  createSolidPlaceholderDataUrl,
  getPhoneFontClassName,
  hexToRgba,
  isValidImageSrc,
} from '@/lib/defaults';

interface StoryPreviewProps {
  profileState: IGProfileState;
  story: StoryItem;
  captureAreaRef: React.RefObject<HTMLDivElement | null>;
  selectedOverlayId?: string | null;
  onSelectOverlay?: (id: string | null) => void;
  onUpdateStory: (patch: Partial<StoryItem>) => void;
  onEditSection?: (section: 'media' | 'header' | 'appearance') => void;
}

const SNAP_THRESHOLD = 2.5;
const MIN_POS = 6;
const MAX_POS = 94;

interface DragSession {
  id: string;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startXPercent: number;
  startYPercent: number;
  hasMoved: boolean;
}

export default function StoryPreview({
  profileState,
  story,
  captureAreaRef,
  selectedOverlayId,
  onSelectOverlay,
  onUpdateStory,
  onEditSection,
}: StoryPreviewProps) {
  const { profile, phone } = profileState;
  const phoneFontClass = getPhoneFontClassName(profileState.fontClass);
  const middleAreaRef = useRef<HTMLDivElement | null>(null);
  const dragSessionRef = useRef<DragSession | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [snapGuide, setSnapGuide] = useState<{ x: boolean; y: boolean }>({
    x: false,
    y: false,
  });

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

  const handleOverlayPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    ov: StoryTextOverlay
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    dragSessionRef.current = {
      id: ov.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startXPercent: ov.xPercent,
      startYPercent: ov.yPercent,
      hasMoved: false,
    };
    setDraggingId(ov.id);
    onSelectOverlay?.(ov.id);
  };

  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    const container = middleAreaRef.current;
    if (!session || session.pointerId !== e.pointerId || !container) return;

    const dx = e.clientX - session.startClientX;
    const dy = e.clientY - session.startClientY;
    if (!session.hasMoved && Math.hypot(dx, dy) < 3) return;
    session.hasMoved = true;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    let nextX = session.startXPercent + (dx / rect.width) * 100;
    let nextY = session.startYPercent + (dy / rect.height) * 100;

    nextX = Math.min(MAX_POS, Math.max(MIN_POS, nextX));
    nextY = Math.min(MAX_POS, Math.max(MIN_POS, nextY));

    const snapX = Math.abs(nextX - 50) <= SNAP_THRESHOLD;
    const snapY = Math.abs(nextY - 50) <= SNAP_THRESHOLD;
    if (snapX) nextX = 50;
    if (snapY) nextY = 50;

    setSnapGuide({ x: snapX, y: snapY });

    const roundedX = Math.round(nextX * 10) / 10;
    const roundedY = Math.round(nextY * 10) / 10;

    onUpdateStory({
      textOverlays: story.textOverlays.map((item) =>
        item.id === session.id
          ? { ...item, xPercent: roundedX, yPercent: roundedY }
          : item
      ),
    });
  };

  const handleOverlayPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    const wasTap = !session.hasMoved;
    dragSessionRef.current = null;
    setDraggingId(null);
    setSnapGuide({ x: false, y: false });
    if (wasTap) {
      onSelectOverlay?.(session.id);
      onEditSection?.('media');
    }
  };

  const getOverlayVisualStyle = (ov: StoryTextOverlay): React.CSSProperties => {
    const sizePx =
      typeof ov.fontSizePx === 'number' && ov.fontSizePx > 0
        ? ov.fontSizePx
        : ov.size === 'sm'
        ? 12
        : ov.size === 'lg'
        ? 18
        : 14;
    const rotation = typeof ov.rotationDeg === 'number' ? ov.rotationDeg : 0;

    let backgroundColor = 'transparent';
    let padding = '4px 8px';
    let boxShadow = 'none';
    let textShadow = '0 1px 4px rgba(0,0,0,0.75)';
    let textColor = ov.color || '#FFFFFF';

    if (ov.style === 'bubble_light') {
      backgroundColor = 'rgba(255,255,255,0.95)';
      padding = '8px 14px';
      boxShadow = '0 1px 3px rgba(0,0,0,0.12)';
      textShadow = 'none';
      textColor = ov.color || '#1C1C1E';
    } else if (ov.style === 'bubble_dark') {
      backgroundColor = 'rgba(0,0,0,0.75)';
      padding = '8px 14px';
      boxShadow = 'none';
      textShadow = 'none';
      textColor = ov.color || '#FFFFFF';
    } else if (ov.style === 'accent') {
      backgroundColor = '#007AFF';
      padding = '8px 14px';
      boxShadow = '0 1px 4px rgba(0,122,255,0.28)';
      textShadow = 'none';
      textColor = ov.color || '#FFFFFF';
    } else if (ov.style === 'custom') {
      const opacity = typeof ov.bgOpacity === 'number' ? ov.bgOpacity : 85;
      backgroundColor = hexToRgba(ov.bgColor || '#000000', opacity);
      padding = opacity > 0 ? '8px 14px' : '4px 8px';
      boxShadow = opacity > 10 ? '0 2px 6px rgba(0,0,0,0.16)' : 'none';
      textShadow = opacity > 35 ? 'none' : '0 1px 4px rgba(0,0,0,0.75)';
      textColor = ov.color || '#FFFFFF';
    }

    return {
      left: `${ov.xPercent}%`,
      top: `${ov.yPercent}%`,
      transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
      fontSize: `${sizePx}px`,
      lineHeight: 1.32,
      textAlign: ov.align || 'center',
      color: textColor,
      backgroundColor,
      padding,
      borderRadius: '12px',
      boxShadow,
      textShadow,
    };
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full max-w-[360px] mb-2.5 flex items-center justify-between bg-white/95 px-3.5 py-2 rounded-2xl border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-xs gap-2">
        <span className="text-[#3C3C43] truncate">
          {draggingId
            ? snapGuide.x || snapGuide.y
              ? 'Terkunci ke garis tengah'
              : 'Geser teks bebas di layar Story'
            : 'Seret teks di layar · Auto snap tengah'}
        </span>
        <span className="font-mono text-[11px] text-[#8E8E93] tabular-nums shrink-0">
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
          {phone.osStyle !== 'none' && (
            <div
              onClick={() => onEditSection?.('appearance')}
              className="shrink-0 z-20 cursor-pointer"
            >
              <PhoneStatusBar phone={phone} bgHex="#000000" fgHex="#FFFFFF" compact />
            </div>
          )}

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
                draggable={false}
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
                    style={{
                      background: story.isCloseFriends
                        ? 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)'
                        : 'rgba(255,255,255,0.65)',
                    }}
                    className="relative w-8 h-8 rounded-full shrink-0 aspect-square"
                  >
                    <div
                      style={{
                        backgroundColor: story.isCloseFriends ? 'rgba(0,0,0,0.45)' : 'transparent',
                        inset: story.isCloseFriends ? '2px' : '1px',
                      }}
                      className="absolute rounded-full overflow-hidden"
                    >
                      <div
                        style={{ inset: story.isCloseFriends ? '1px' : '0px' }}
                        className="absolute rounded-full overflow-hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={validAvatar}
                          alt={profile.username}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="w-full h-full object-cover object-center block"
                        />
                      </div>
                    </div>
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

            {/* Middle Area: Free Drag & Drop Text Overlays + Snap Guides + Sticker */}
            <div
              ref={middleAreaRef}
              onClick={() => {
                onSelectOverlay?.(null);
                onEditSection?.('media');
              }}
              className="relative z-10 flex-1 overflow-visible"
            >
              {/* Snap-to-Center Guides (Hidden during PNG/JPG export) */}
              {draggingId && snapGuide.x && (
                <div
                  data-export-ignore="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-[#00A3FF] shadow-[0_0_6px_rgba(0,163,255,0.85)] z-30"
                />
              )}
              {draggingId && snapGuide.y && (
                <div
                  data-export-ignore="true"
                  className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#00A3FF] shadow-[0_0_6px_rgba(0,163,255,0.85)] z-30"
                />
              )}

              {story.textOverlays.map((ov) => {
                if (!ov.text.trim()) return null;
                const isSelected = selectedOverlayId === ov.id;
                const isDragging = draggingId === ov.id;

                return (
                  <div
                    key={ov.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Geser teks: ${ov.text}`}
                    onPointerDown={(e) => handleOverlayPointerDown(e, ov)}
                    onPointerMove={handleOverlayPointerMove}
                    onPointerUp={handleOverlayPointerUp}
                    onPointerCancel={handleOverlayPointerUp}
                    onClick={(e) => e.stopPropagation()}
                    style={getOverlayVisualStyle(ov)}
                    className={`absolute max-w-[88%] font-semibold whitespace-pre-line break-words touch-none select-none cursor-grab active:cursor-grabbing ${getPhoneFontClassName(
                      ov.fontClass || profileState.fontClass
                    )} ${
                      isDragging ? 'z-40 scale-[1.02]' : isSelected ? 'z-30' : 'z-20'
                    }`}
                  >
                    {ov.text}
                    {(isSelected || isDragging) && (
                      <div
                        data-export-ignore="true"
                        className="pointer-events-none absolute -inset-1 rounded-[14px] border border-dashed border-[#00A3FF] shadow-[0_0_0_1px_rgba(255,255,255,0.5)]"
                      />
                    )}
                  </div>
                );
              })}

              {story.stickerType !== 'none' && story.stickerText.trim() !== '' && (
                <div className="pointer-events-none absolute left-1/2 bottom-5 -translate-x-1/2 max-w-[84%] z-10">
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
          {story.showBottomOsBar && phone.osStyle !== 'none' && (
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
