'use client';

import React, { useState } from 'react';
import { Pencil, ArrowUpDown, Check } from 'lucide-react';
import type { ContentKind, IGProfileState, PreviewTab } from '@/types/profile';
import {
  IgBackIcon,
  IgMoreIcon,
  PhoneBottomOsBar,
  PhoneStatusBar,
} from '@/components/PhoneOsChrome';
import {
  createSolidPlaceholderDataUrl,
  formatBioToHtml,
  formatCleanIGLink,
  getContentCoverImage,
  getContentsByKind,
  getPhoneFontClassName,
  isValidImageSrc,
} from '@/lib/defaults';
import { usePointerReorder } from '@/lib/usePointerReorder';

export type PreviewEditSection =
  | 'statusbar'
  | 'profile'
  | 'viewer_avatar'
  | 'highlights'
  | 'feeds'
  | 'reels'
  | 'tagged';

interface PhonePreviewProps {
  profileState: IGProfileState;
  captureAreaRef: React.RefObject<HTMLDivElement | null>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  scrollContentRef: React.RefObject<HTMLDivElement | null>;
  onSwitchPreviewTab: (tab: PreviewTab) => void;
  onEditSection: (section: PreviewEditSection) => void;
  onReorderFeeds: (fromIndex: number, toIndex: number) => void;
  onSelectContentItem?: (contentId: string, kind: ContentKind) => void;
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

export default function PhonePreview({
  profileState,
  captureAreaRef,
  scrollContainerRef,
  scrollContentRef,
  onSwitchPreviewTab,
  onEditSection,
  onReorderFeeds,
  onSelectContentItem,
}: PhonePreviewProps) {
  const [isReorderingFeeds, setIsReorderingFeeds] = useState(false);

  const feedItems = getContentsByKind(profileState, 'feed');
  const reelItems = getContentsByKind(profileState, 'reel');
  const taggedItems = getContentsByKind(profileState, 'tagged');

  const isPrivateProfile = profileState.profile.followStatus === 'private';
  const isRequestedProfile = profileState.profile.followStatus === 'requested';
  const isLockedPrivate = isPrivateProfile || isRequestedProfile;
  const isFollowingProfile = profileState.profile.followStatus === 'following';

  const reorderActive =
    !isLockedPrivate &&
    isReorderingFeeds &&
    profileState.activePreviewTab === 'feeds' &&
    feedItems.length > 1;

  const { dragIndex, hoverIndex, startDrag } = usePointerReorder({
    groupId: 'preview-feeds',
    enabled: reorderActive,
    onReorder: onReorderFeeds,
  });

  const isDark = profileState.profileTheme === 'dark';
  const bgHex = isDark ? '#000000' : '#ffffff';
  const fgHex = isDark ? '#ffffff' : '#000000';
  const borderHex = isDark ? '#262626' : '#e2e8f0';
  const secBtnBg = isDark ? '#262626' : '#EFEFEF';
  const secBtnFg = isDark ? '#ffffff' : '#000000';
  const subTextHex = isDark ? '#a3a3a3' : '#737373';
  const linkHex = isDark ? '#E0F1FF' : '#00376B';

  const storyGradientCss =
    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)';
  const closeFriendsGreenCss =
    'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)';

  const validAvatar = isValidImageSrc(profileState.profile.avatar)
    ? profileState.profile.avatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');
  const validViewerAvatar = isValidImageSrc(profileState.profile.viewerAvatar)
    ? profileState.profile.viewerAvatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');

  const ringMode = profileState.profile.storyRing;
  const avatarRingBg =
    ringMode === 'story'
      ? storyGradientCss
      : ringMode === 'close_friends'
      ? closeFriendsGreenCss
      : isDark
      ? '#262626'
      : '#dbdbdb';
  const avatarRingPx = ringMode === 'none' ? 1 : 3;
  const avatarGapPx = ringMode === 'none' ? 0 : 2;

  const osStyle = profileState.phone.osStyle === 'android' ? 'android' : 'ios';
  const notifCnt = (profileState.phone.notifCount || '').trim();

  const hlCount = Math.min(4, Math.max(1, profileState.highlightsConfig.count || 4));
  const hlItems = profileState.highlightsConfig.items.slice(0, hlCount);
  const ringBorderHex = isDark ? '#363636' : '#dbdbdb';

  const feedAspectClass =
    profileState.feedGridRatio === '1:1' ? 'aspect-square' : 'aspect-[4/5]';
  const taggedAspectClass =
    profileState.taggedGridRatio === '1:1' ? 'aspect-square' : 'aspect-[4/5]';

  const phoneFontClass = getPhoneFontClassName(profileState.fontClass);

  const activeContentLabel =
    profileState.activePreviewTab === 'reels'
      ? 'Kelola Reels di Fake Content'
      : profileState.activePreviewTab === 'tagged'
      ? 'Kelola Tagged di Fake Content'
      : 'Kelola Feeds di Fake Content';

  const handleKeyActivate = (
    e: React.KeyboardEvent,
    section: PreviewEditSection
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onEditSection(section);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Subtle Live Preview Utility Strip */}
      <div className="w-full max-w-[375px] mb-2.5 flex items-center justify-between gap-2 bg-white/95 px-3.5 py-2 rounded-2xl border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-xs">
        <span className="text-[#3C3C43] truncate">
          {reorderActive
            ? 'Seret foto di grid untuk tukar urutan'
            : 'Ketuk area pratinjau untuk langsung mengedit'}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {!isLockedPrivate &&
            profileState.activePreviewTab === 'feeds' &&
            feedItems.length > 1 && (
            <button
              type="button"
              onClick={() => setIsReorderingFeeds((v) => !v)}
              className={`min-h-[28px] inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                reorderActive
                  ? 'bg-[#007AFF] text-white'
                  : 'bg-[#F2F2F7] text-[#007AFF] hover:bg-[#E5E5EA]'
              }`}
            >
              {reorderActive ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Selesai</span>
                </>
              ) : (
                <>
                  <ArrowUpDown className="w-3 h-3" />
                  <span>Atur Urutan</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Clean Thin-Bordered Frameless Screen Card */}
      <div className="w-full flex justify-center">
        <div
          id="phone-capture-area"
          ref={captureAreaRef}
          style={{
            backgroundColor: bgHex,
            color: fgHex,
            borderColor: borderHex,
          }}
          className={`w-full max-w-[375px] h-[min(790px,calc(100dvh-13.5rem))] lg:h-[790px] rounded-[26px] border overflow-hidden relative flex flex-col select-none shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${phoneFontClass}`}
        >
          {/* 1. PHONE STATUS BAR (Hover/Tap -> Tampilan) */}
          {profileState.phone.osStyle !== 'none' && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Edit Status Bar & Gaya OS"
              onClick={() => onEditSection('statusbar')}
              onKeyDown={(e) => handleKeyActivate(e, 'statusbar')}
              className="shrink-0 z-20 relative group cursor-pointer focus:outline-none"
            >
              <HoverEditOverlay label="Edit Status Bar" />
              <PhoneStatusBar
                phone={profileState.phone}
                bgHex={bgHex}
                fgHex={fgHex}
              />
            </div>
          )}

          {/* 2. INSTAGRAM TOP NAV BAR (Hover/Tap -> Profil) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Edit Username & Profil"
            onClick={() => onEditSection('profile')}
            onKeyDown={(e) => handleKeyActivate(e, 'profile')}
            style={{ backgroundColor: bgHex, color: fgHex }}
            className="h-11 px-3.5 flex items-center justify-between shrink-0 z-20 relative group cursor-pointer focus:outline-none"
          >
            <HoverEditOverlay label="Edit Profil" />

            <div className="flex items-center gap-3 min-w-0">
              <IgBackIcon osStyle={osStyle} />
              <div className="flex items-center gap-1 truncate min-w-0">
                <span className="font-bold text-[16px] tracking-tight truncate">
                  {profileState.profile.username || 'memoryofwind'}
                </span>
                {profileState.profile.verified && (
                  <span style={{ color: '#0095F6' }} className="inline-flex shrink-0">
                    <svg className="w-4 h-4" viewBox="0 0 40 40" fill="currentColor">
                      <path
                        d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z"
                        fillRule="evenodd"
                      />
                    </svg>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="relative">
                <svg
                  width="22"
                  height="22"
                  className="w-[22px] h-[22px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                {profileState.phone.bellBadge && (
                  <span
                    style={{
                      backgroundColor: '#FF3040',
                      color: '#ffffff',
                      border: `2px solid ${bgHex}`,
                    }}
                    className={
                      notifCnt
                        ? 'absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-[3px] rounded-full text-[9px] font-bold flex items-center justify-center leading-none'
                        : 'absolute top-0 right-0 w-2.5 h-2.5 rounded-full'
                    }
                  >
                    {notifCnt}
                  </span>
                )}
              </div>
              <IgMoreIcon osStyle={osStyle} />
            </div>
          </div>

          {/* 3. SCROLLABLE INSTAGRAM BODY */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar relative"
          >
            <div ref={scrollContentRef} className="pb-4 w-full min-w-0">
              {/* PROFILE & BIO SECTION (Hover/Tap -> Profil & Bio) */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Edit Profil & Bio"
                onClick={() => onEditSection('profile')}
                onKeyDown={(e) => handleKeyActivate(e, 'profile')}
                className="relative group cursor-pointer focus:outline-none"
              >
                <HoverEditOverlay label="Edit Profil & Bio" />

                {/* Avatar + Stats */}
                <div className="px-3.5 sm:px-4 pt-2 pb-2.5 flex items-center gap-4 sm:gap-6">
                  <div
                    style={{ background: avatarRingBg }}
                    className="relative w-[76px] h-[76px] sm:w-[84px] sm:h-[84px] rounded-full shrink-0 aspect-square"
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
                          alt="Profile Avatar"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center block"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[14px] leading-snug mb-2 truncate">
                      {profileState.profile.displayName || ''}
                    </div>
                    <div className="grid grid-cols-3 text-left gap-1">
                      <div className="min-w-0">
                        <div className="font-bold text-[15px] leading-tight truncate tabular-nums">
                          {profileState.autoSyncPosts
                            ? String(feedItems.length)
                            : profileState.profile.postsCount || '0'}
                        </div>
                        <div className="text-[12px] opacity-80 leading-tight truncate">
                          posts
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-[15px] leading-tight truncate">
                          {profileState.profile.followersCount || '0'}
                        </div>
                        <div className="text-[12px] opacity-80 leading-tight truncate">
                          followers
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-[15px] leading-tight truncate">
                          {profileState.profile.followingCount || '0'}
                        </div>
                        <div className="text-[12px] opacity-80 leading-tight truncate">
                          following
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bio, Category, Link & Mutuals */}
                <div className="px-3.5 sm:px-4 space-y-0.5 text-[13px] leading-[1.35] min-w-0">
                  {profileState.profile.category.trim() !== '' && (
                    <div
                      style={{ color: subTextHex }}
                      className="text-[12.5px] font-normal truncate"
                    >
                      {profileState.profile.category}
                    </div>
                  )}

                  <div
                    className="whitespace-pre-line break-words"
                    dangerouslySetInnerHTML={{
                      __html: formatBioToHtml(profileState.profile.bio, isDark),
                    }}
                  />

                  {profileState.profile.link.trim() !== '' && (
                    <div
                      style={{ color: linkHex }}
                      className="pt-1 flex items-center gap-1.5 font-semibold min-w-0"
                    >
                      <svg
                        className="w-3.5 h-3.5 shrink-0 -rotate-45"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                        />
                      </svg>
                      <span className="truncate text-[13px]">
                        {formatCleanIGLink(profileState.profile.link)}
                      </span>
                    </div>
                  )}

                  {profileState.profile.mutualText.trim() !== '' && (
                    <div className="pt-2 flex items-center gap-2 text-[11.5px] min-w-0">
                      <div className="flex -space-x-1.5 shrink-0">
                        <span
                          style={{
                            backgroundColor: '#fecdd3',
                            border: `1px solid ${bgHex}`,
                          }}
                          className="w-4 h-4 rounded-full inline-block"
                        />
                        <span
                          style={{
                            backgroundColor: '#bae6fd',
                            border: `1px solid ${bgHex}`,
                          }}
                          className="w-4 h-4 rounded-full inline-block"
                        />
                      </div>
                      <p className="truncate opacity-80 min-w-0">
                        Followed by{' '}
                        <span className="font-semibold opacity-100">
                          {profileState.profile.mutualText}
                        </span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons Row */}
                <div className="px-3.5 sm:px-4 pt-3.5 pb-2 flex items-center gap-1.5 text-[13px] font-semibold">
                  <div
                    style={
                      profileState.profile.followStatus === 'follow' ||
                      isPrivateProfile
                        ? { backgroundColor: '#0095F6', color: '#ffffff' }
                        : { backgroundColor: secBtnBg, color: secBtnFg }
                    }
                    className="flex-1 h-[32px] rounded-lg flex items-center justify-center gap-1"
                  >
                    {isFollowingProfile ? (
                      <>
                        <span>Following</span>
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </>
                    ) : isRequestedProfile ? (
                      <span>Requested</span>
                    ) : (
                      <span>Follow</span>
                    )}
                  </div>

                  {!isLockedPrivate && (
                    <div
                      style={{ backgroundColor: secBtnBg, color: secBtnFg }}
                      className="flex-1 h-[32px] rounded-lg flex items-center justify-center"
                    >
                      Message
                    </div>
                  )}

                  {!isLockedPrivate && !isFollowingProfile && (
                    <div
                      aria-label="Suggested Users"
                      style={{ backgroundColor: secBtnBg, color: secBtnFg }}
                      className="w-[32px] h-[32px] rounded-lg flex items-center justify-center shrink-0"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
                        />
                        <circle cx="9" cy="7" r="4" />
                        <line x1="19" y1="8" x2="19" y2="14" />
                        <line x1="22" y1="11" x2="16" y2="11" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* STORY HIGHLIGHTS SECTION (Auto-hidden when Private/Requested without mutating settings) */}
              {profileState.highlightsConfig.show && !isLockedPrivate && (
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Edit Story Highlights"
                  onClick={() => onEditSection('highlights')}
                  onKeyDown={(e) => handleKeyActivate(e, 'highlights')}
                  className="relative group cursor-pointer focus:outline-none"
                >
                  <HoverEditOverlay label="Edit Highlights" />

                  <div
                    className={
                      hlCount === 4
                        ? 'px-3 sm:px-5 py-2.5 grid grid-cols-4 gap-2 place-items-center'
                        : hlCount === 3
                        ? 'px-5 sm:px-6 py-2.5 grid grid-cols-3 gap-4 place-items-center'
                        : hlCount === 2
                        ? 'px-8 sm:px-10 py-2.5 flex items-center justify-around'
                        : 'px-4 sm:px-5 py-2.5 flex items-center justify-center'
                    }
                  >
                    {hlItems.map((item) => {
                      const hlRingBg =
                        item.ring === 'close_friends'
                          ? closeFriendsGreenCss
                          : item.ring === 'story'
                          ? storyGradientCss
                          : ringBorderHex;
                      const hlRingPx = item.ring === 'normal' ? 1 : 2;
                      const hlGapPx = 2;
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col items-center gap-1 w-full max-w-[68px] min-w-0"
                        >
                          <div
                            style={{ background: hlRingBg }}
                            className="relative w-14 h-14 sm:w-[64px] sm:h-[64px] rounded-full shrink-0 aspect-square"
                          >
                            <div
                              style={{
                                backgroundColor: bgHex,
                                inset: `${hlRingPx}px`,
                              }}
                              className="absolute rounded-full overflow-hidden"
                            >
                              <div
                                style={{ inset: `${hlGapPx}px` }}
                                className="absolute rounded-full overflow-hidden"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.img}
                                  alt={item.title || 'Highlight'}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover object-center block"
                                />
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] truncate w-full text-center leading-tight">
                            {item.title || 'Highlight'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Profile Tab Selector Bar (Stays interactive inside preview) */}
              <div
                style={{
                  backgroundColor: bgHex,
                  borderTop: `1px solid ${borderHex}`,
                }}
                className="mt-1 grid grid-cols-3 h-11 items-center z-10"
              >
                <button
                  type="button"
                  onClick={() => onSwitchPreviewTab('feeds')}
                  style={{
                    borderBottom:
                      profileState.activePreviewTab === 'feeds'
                        ? `1.5px solid ${fgHex}`
                        : '1.5px solid transparent',
                    color: fgHex,
                    opacity: profileState.activePreviewTab === 'feeds' ? 1 : 0.4,
                  }}
                  className="h-full flex items-center justify-center cursor-pointer"
                  aria-label="Tab Feeds"
                >
                  <svg
                    className="w-[22px] h-[22px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="1" />
                    <line x1="3" y1="9" x2="21" y2="9" />
                    <line x1="3" y1="15" x2="21" y2="15" />
                    <line x1="9" y1="3" x2="9" y2="21" />
                    <line x1="15" y1="3" x2="15" y2="21" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => onSwitchPreviewTab('reels')}
                  style={{
                    borderBottom:
                      profileState.activePreviewTab === 'reels'
                        ? `1.5px solid ${fgHex}`
                        : '1.5px solid transparent',
                    color: fgHex,
                    opacity: profileState.activePreviewTab === 'reels' ? 1 : 0.4,
                  }}
                  className="h-full flex items-center justify-center cursor-pointer"
                  aria-label="Tab Reels"
                >
                  <svg
                    className="w-[22px] h-[22px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="4" />
                    <line x1="3" y1="8" x2="21" y2="8" />
                    <line x1="8" y1="3" x2="10.5" y2="8" />
                    <line x1="14" y1="3" x2="16.5" y2="8" />
                    <polygon points="10 11.5 15 14.5 10 17.5 10 11.5" fill="currentColor" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => onSwitchPreviewTab('tagged')}
                  style={{
                    borderBottom:
                      profileState.activePreviewTab === 'tagged'
                        ? `1.5px solid ${fgHex}`
                        : '1.5px solid transparent',
                    color: fgHex,
                    opacity: profileState.activePreviewTab === 'tagged' ? 1 : 0.4,
                  }}
                  className="h-full flex items-center justify-center cursor-pointer"
                  aria-label="Tab Tagged"
                >
                  <svg
                    className="w-[22px] h-[22px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3l-2 2h4l-2-2z"
                    />
                    <circle cx="12" cy="10" r="3" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 18a5 5 0 0 1 10 0"
                    />
                  </svg>
                </button>
              </div>

              {/* CONTENT GRID SECTION (Hover/Tap -> Konten Feeds/Reels/Tagged) */}
              <div
                role={reorderActive ? undefined : 'button'}
                tabIndex={reorderActive ? undefined : 0}
                aria-label={reorderActive ? 'Atur Urutan Feeds' : activeContentLabel}
                onClick={
                  reorderActive
                    ? undefined
                    : () => onEditSection(profileState.activePreviewTab)
                }
                onKeyDown={
                  reorderActive
                    ? undefined
                    : (e) => handleKeyActivate(e, profileState.activePreviewTab)
                }
                className={`relative min-h-[240px] focus:outline-none ${
                  reorderActive ? '' : 'group cursor-pointer'
                }`}
              >
                {!reorderActive && (
                  <HoverEditOverlay
                    label={
                      isLockedPrivate
                        ? 'Ubah Status Akun Privat'
                        : activeContentLabel
                    }
                  />
                )}

                {/* PRIVATE / REQUESTED LOCK VIEW (Replaces Feeds, Reels & Tagged) */}
                {isLockedPrivate ? (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditSection('profile');
                    }}
                    className="py-14 px-6 flex flex-col items-center justify-center text-center"
                  >
                    <div
                      style={{ border: `1.8px solid ${fgHex}`, opacity: 0.85 }}
                      className="w-[62px] h-[62px] rounded-full flex items-center justify-center mb-3.5"
                    >
                      <svg
                        className="w-7 h-7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        viewBox="0 0 24 24"
                      >
                        <rect x="5" y="11" width="14" height="10" rx="2" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                    </div>
                    <div className="font-bold text-[15px] tracking-tight">
                      This Profile is Private.
                    </div>
                    <div
                      style={{ color: subTextHex }}
                      className="text-[12.5px] leading-snug mt-1 max-w-[230px]"
                    >
                      Follow to see their Photos and Videos.
                    </div>
                  </div>
                ) : null}

                {/* GRID: FEEDS */}
                {!isLockedPrivate && profileState.activePreviewTab === 'feeds' && (
                  <div className="grid grid-cols-3 gap-[1.5px]">
                    {feedItems.length === 0 ? (
                      <div className="col-span-3 py-14 px-6 flex flex-col items-center justify-center text-center">
                        <div
                          style={{ border: `1.8px solid ${fgHex}`, opacity: 0.75 }}
                          className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
                        >
                          <svg
                            className="w-7 h-7"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                            />
                            <circle cx="12" cy="13" r="3" />
                          </svg>
                        </div>
                        <div className="font-bold text-[15px] tracking-tight">No Posts Yet</div>
                        <div style={{ color: subTextHex }} className="text-[12px] mt-1">
                          Tambahkan Feed melalui menu Fake Content.
                        </div>
                      </div>
                    ) : (
                      feedItems.map((item, idx) => {
                        const shouldShowViews =
                          profileState.showFeedViews !== false &&
                          item.showViews !== false &&
                          item.views.trim() !== '';
                        const isDragged = reorderActive && dragIndex === idx;
                        const isDropTarget =
                          reorderActive &&
                          dragIndex !== null &&
                          hoverIndex === idx &&
                          hoverIndex !== dragIndex;
                        const coverSrc = getContentCoverImage(item);
                        const isCarousel =
                          item.feedType === 'carousel' || item.photos.length > 1;

                        return (
                          <div
                            key={item.id}
                            data-reorder-group="preview-feeds"
                            data-reorder-index={idx}
                            onPointerDown={
                              reorderActive ? (e) => startDrag(idx, e) : undefined
                            }
                            onClick={
                              !reorderActive && onSelectContentItem
                                ? (e) => {
                                    e.stopPropagation();
                                    onSelectContentItem(item.id, 'feed');
                                  }
                                : undefined
                            }
                            style={{ backgroundColor: '#e2e8f0' }}
                            className={`relative ${feedAspectClass} overflow-hidden transition-all duration-150 ${
                              reorderActive
                                ? 'touch-none select-none cursor-grab active:cursor-grabbing'
                                : ''
                            } ${
                              isDragged
                                ? 'opacity-50 scale-[0.94] ring-2 ring-[#007AFF] z-20'
                                : isDropTarget
                                ? 'ring-2 ring-[#007AFF] scale-[1.03] z-20'
                                : ''
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={coverSrc}
                              alt={`Feed ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              draggable={false}
                              className="w-full h-full object-cover block pointer-events-none"
                            />
                            {reorderActive && (
                              <div
                                data-export-ignore="true"
                                className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold tabular-nums pointer-events-none"
                              >
                                {idx + 1}
                              </div>
                            )}
                            <div className="absolute top-1.5 right-1.5">
                              {item.pinned ? (
                                <svg
                                  style={{
                                    color: '#ffffff',
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.6))',
                                  }}
                                  className="w-3.5 h-3.5"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                                </svg>
                              ) : isCarousel ? (
                                <svg
                                  style={{
                                    color: '#ffffff',
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.6))',
                                  }}
                                  className="w-3.5 h-3.5"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M19 3H9c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4 16H5V9H3v10c0 1.1.9 2 2 2h10v-2z" />
                                </svg>
                              ) : item.feedType === 'reel' ? (
                                <svg
                                  style={{
                                    color: '#ffffff',
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.6))',
                                  }}
                                  className="w-3.5 h-3.5"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M17 3H7a4 4 0 00-4 4v10a4 4 0 004 4h10a4 4 0 004-4V7a4 4 0 00-4-4zm-7 12.5v-7l6 3.5-6 3.5z" />
                                </svg>
                              ) : null}
                            </div>
                            {shouldShowViews && (
                              <>
                                <div
                                  style={{
                                    background:
                                      'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
                                  }}
                                  className="absolute inset-x-0 bottom-0 h-8 pointer-events-none"
                                />
                                <div
                                  style={{
                                    color: '#ffffff',
                                    textShadow: '0 1px 2px rgba(0,0,0,0.85)',
                                  }}
                                  className="absolute bottom-1.5 left-1.5 flex items-center gap-1 text-[11px] font-semibold"
                                >
                                  <svg
                                    className="w-3.5 h-3.5 shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                                    />
                                    <circle cx="12" cy="12" r="3" />
                                  </svg>
                                  <span>{item.views}</span>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* GRID: REELS */}
                {!isLockedPrivate && profileState.activePreviewTab === 'reels' && (
                  <div className="grid grid-cols-3 gap-[1.5px]">
                    {reelItems.length === 0 ? (
                      <div className="col-span-3 py-14 px-6 flex flex-col items-center justify-center text-center">
                        <div
                          style={{ border: `1.8px solid ${fgHex}`, opacity: 0.75 }}
                          className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
                        >
                          <svg
                            className="w-7 h-7"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            viewBox="0 0 24 24"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="4" />
                            <line x1="3" y1="8" x2="21" y2="8" />
                            <polygon points="10 11.5 15 14.5 10 17.5 10 11.5" fill="currentColor" />
                          </svg>
                        </div>
                        <div className="font-bold text-[15px] tracking-tight">No Reels Yet</div>
                        <div style={{ color: subTextHex }} className="text-[12px] mt-1">
                          Tambahkan Reel melalui menu Fake Content.
                        </div>
                      </div>
                    ) : (
                      reelItems.map((item, idx) => (
                        <div
                          key={item.id}
                          onClick={
                            onSelectContentItem
                              ? (e) => {
                                  e.stopPropagation();
                                  onSelectContentItem(item.id, 'reel');
                                }
                              : undefined
                          }
                          style={{ backgroundColor: '#e2e8f0' }}
                          className="relative aspect-[9/15] overflow-hidden"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getContentCoverImage(item)}
                            alt={`Reel ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover block"
                          />
                          <div
                            style={{
                              background:
                                'linear-gradient(to top, rgba(0,0,0,0.55), transparent)',
                            }}
                            className="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
                          />
                          <div
                            style={{
                              color: '#ffffff',
                              textShadow: '0 1px 2px rgba(0,0,0,0.85)',
                            }}
                            className="absolute bottom-1.5 left-2 flex items-center gap-1 text-[11.5px] font-semibold"
                          >
                            <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                            <span>{item.views || '0'}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* GRID: TAGGED */}
                {!isLockedPrivate && profileState.activePreviewTab === 'tagged' && (
                  <div className="grid grid-cols-3 gap-[1.5px]">
                    {taggedItems.length === 0 ? (
                      <div className="col-span-3 py-14 px-6 flex flex-col items-center justify-center text-center">
                        <div
                          style={{ border: `1.8px solid ${fgHex}`, opacity: 0.75 }}
                          className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
                        >
                          <svg
                            className="w-7 h-7"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"
                            />
                            <circle cx="12" cy="10" r="3" />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M7 18a5 5 0 0 1 10 0"
                            />
                          </svg>
                        </div>
                        <div className="font-bold text-[15px] tracking-tight">
                          Photos and Videos of This User
                        </div>
                        <div style={{ color: subTextHex }} className="text-[12px] mt-1">
                          Tambahkan Tagged melalui menu Fake Content.
                        </div>
                      </div>
                    ) : (
                      taggedItems.map((item, idx) => (
                        <div
                          key={item.id}
                          onClick={
                            onSelectContentItem
                              ? (e) => {
                                  e.stopPropagation();
                                  onSelectContentItem(item.id, 'tagged');
                                }
                              : undefined
                          }
                          style={{ backgroundColor: '#e2e8f0' }}
                          className={`relative ${taggedAspectClass} overflow-hidden`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getContentCoverImage(item)}
                            alt={`Tagged ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover block"
                          />
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. INSTAGRAM BOTTOM NAV BAR + OS SYSTEM BAR */}
          <div
            style={{
              backgroundColor: bgHex,
              color: fgHex,
              borderTop: `1px solid ${borderHex}`,
            }}
            className="shrink-0 z-20"
          >
            <div className="h-11 px-6 flex items-center justify-between">
              <svg
                width="23"
                height="23"
                className="w-[23px] h-[23px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.95"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5.2v-6.2H9.2V21H4a1 1 0 0 1-1-1v-9.8Z"
                />
              </svg>
              <svg
                width="23"
                height="23"
                className="w-[23px] h-[23px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.35"
                strokeLinecap="round"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.2" y2="16.2" />
              </svg>
              <svg
                width="23"
                height="23"
                className="w-[23px] h-[23px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.95"
                strokeLinecap="round"
                viewBox="0 0 24 24"
              >
                <rect x="3" y="3" width="18" height="18" rx="5.2" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <svg
                width="23"
                height="23"
                className="w-[23px] h-[23px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                viewBox="0 0 24 24"
              >
                <rect x="3" y="3" width="18" height="18" rx="4.5" />
                <line x1="3" y1="8.2" x2="21" y2="8.2" />
                <line x1="8.5" y1="3" x2="10.8" y2="8.2" />
                <line x1="14.2" y1="3" x2="16.5" y2="8.2" />
                <polygon points="10.2 11.5 15.2 14.5 10.2 17.5 10.2 11.5" fill="currentColor" />
              </svg>
              <button
                type="button"
                aria-label="Edit Foto Kanan Bawah"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditSection('viewer_avatar');
                }}
                style={{
                  backgroundColor: '#cbd5e1',
                  border: '1.5px solid currentColor',
                }}
                className="w-6 h-6 rounded-full overflow-hidden shrink-0 cursor-pointer hover:ring-2 hover:ring-[#007AFF]/70 transition-shadow focus:outline-none"
                title="Klik untuk ganti foto kanan bawah"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={validViewerAvatar}
                  alt="Nav Profile"
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover block"
                />
              </button>
            </div>

            {profileState.phone.osStyle !== 'none' && (
              <div
                role="button"
                tabIndex={0}
                aria-label="Edit Bar Navigasi Ponsel"
                onClick={() => onEditSection('statusbar')}
                onKeyDown={(e) => handleKeyActivate(e, 'statusbar')}
                className="relative group cursor-pointer focus:outline-none"
              >
                <HoverEditOverlay label="Edit Gaya OS" />
                <PhoneBottomOsBar
                  phone={profileState.phone}
                  bgHex={bgHex}
                  fgHex={fgHex}
                  borderHex={borderHex}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
