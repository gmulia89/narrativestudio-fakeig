'use client';

import React from 'react';
import {
  BadgeCheck,
  Smartphone,
  LayoutGrid,
  Sparkles,
  ArrowUpRight,
  ExternalLink,
} from 'lucide-react';
import type { IGProfileState, StudioMode } from '@/types/profile';
import {
  createSolidPlaceholderDataUrl,
  formatCleanIGLink,
  getContentsByKind,
  isValidImageSrc,
} from '@/lib/defaults';

interface ProfileOverviewCardProps {
  profileState: IGProfileState;
  onJumpToMode: (mode: StudioMode) => void;
}

export default function ProfileOverviewCard({
  profileState,
  onJumpToMode,
}: ProfileOverviewCardProps) {
  const { profile } = profileState;
  const avatarSrc = isValidImageSrc(profile.avatar)
    ? profile.avatar
    : createSolidPlaceholderDataUrl(200, 200, '#CBD5E1');
  const viewerAvatarSrc = isValidImageSrc(profile.viewerAvatar)
    ? profile.viewerAvatar
    : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1');

  const feedCount = getContentsByKind(profileState, 'feed').length;
  const reelCount = getContentsByKind(profileState, 'reel').length;
  const taggedCount = getContentsByKind(profileState, 'tagged').length;
  const storyCount = profileState.stories.length;

  return (
    <div className="w-full max-w-[375px] mx-auto space-y-3.5">
      {/* Subtle Utility Strip */}
      <div className="flex items-center justify-between bg-white/95 px-3.5 py-2 rounded-2xl border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-xs">
        <span className="text-[#3C3C43] font-medium">Ringkasan Identitas</span>
        <span className="font-mono text-[11px] text-[#8E8E93] tabular-nums">
          {profileState.contents.length} konten · {storyCount} story
        </span>
      </div>

      {/* Clean Identity Overview Card */}
      <div className="bg-white rounded-[26px] border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-5 space-y-5">
        <div className="flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarSrc}
            alt={profile.displayName || profile.username}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover border border-black/10 shrink-0 bg-[#E2E8F0]"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <h3 className="text-base font-bold text-[#1C1C1E] truncate">
                @{profile.username || 'username'}
              </h3>
              {profile.verified && (
                <BadgeCheck className="w-4 h-4 text-[#0095F6] shrink-0" />
              )}
            </div>
            <p className="text-xs font-medium text-[#3C3C43] truncate mt-0.5">
              {profile.displayName || 'Tanpa nama tampilan'}
            </p>
            {profile.category && (
              <p className="text-[11px] text-[#8E8E93] truncate mt-0.5">
                {profile.category}
              </p>
            )}
          </div>
        </div>

        {/* Bio Snippet */}
        {profile.bio.trim() && (
          <p className="text-xs text-[#3C3C43] leading-relaxed whitespace-pre-line line-clamp-4">
            {profile.bio}
          </p>
        )}

        {profile.link.trim() && (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007AFF] max-w-full">
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{formatCleanIGLink(profile.link)}</span>
          </div>
        )}

        {/* Audience & Auto-synced Stats */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-black/[0.06] text-center">
          <div>
            <div className="text-sm font-bold text-[#1C1C1E] tabular-nums">
              {profileState.autoSyncPosts ? feedCount : profile.postsCount || '0'}
            </div>
            <div className="text-[11px] text-[#8E8E93]">
              Posts{profileState.autoSyncPosts ? ' (auto)' : ''}
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-[#1C1C1E] tabular-nums">
              {profile.followersCount || '0'}
            </div>
            <div className="text-[11px] text-[#8E8E93]">Followers</div>
          </div>
          <div>
            <div className="text-sm font-bold text-[#1C1C1E] tabular-nums">
              {profile.followingCount || '0'}
            </div>
            <div className="text-[11px] text-[#8E8E93]">Following</div>
          </div>
        </div>

        {/* Content Breakdown */}
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="bg-[#F2F2F7]/80 rounded-xl py-2 px-1">
            <div className="text-xs font-bold text-[#1C1C1E] tabular-nums">
              {feedCount}
            </div>
            <div className="text-[10px] text-[#636366]">Feed</div>
          </div>
          <div className="bg-[#F2F2F7]/80 rounded-xl py-2 px-1">
            <div className="text-xs font-bold text-[#1C1C1E] tabular-nums">
              {reelCount}
            </div>
            <div className="text-[10px] text-[#636366]">Reel</div>
          </div>
          <div className="bg-[#F2F2F7]/80 rounded-xl py-2 px-1">
            <div className="text-xs font-bold text-[#1C1C1E] tabular-nums">
              {taggedCount}
            </div>
            <div className="text-[10px] text-[#636366]">Tagged</div>
          </div>
          <div className="bg-[#F2F2F7]/80 rounded-xl py-2 px-1">
            <div className="text-xs font-bold text-[#1C1C1E] tabular-nums">
              {storyCount}
            </div>
            <div className="text-[10px] text-[#636366]">Story</div>
          </div>
        </div>

        {/* Viewer Avatar Preview */}
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl bg-[#F2F2F7]/65">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#1C1C1E]">
              Avatar Kanan Bawah (Viewer)
            </div>
            <div className="text-[10.5px] text-[#636366] truncate">
              Tampil pada pojok kanan bawah bilah IG
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={viewerAvatarSrc}
            alt="Viewer Avatar"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-black/10 shrink-0 bg-[#CBD5E1]"
          />
        </div>

        {/* Quick Jump Actions */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => onJumpToMode('profile_view')}
            className="w-full min-h-[42px] px-4 py-2 rounded-2xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              Buka Fake Profile
            </span>
            <ArrowUpRight className="w-4 h-4 opacity-80" />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onJumpToMode('content')}
              className="min-h-[40px] px-3 py-2 rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#1C1C1E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#007AFF]" />
              <span>Fake Content</span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToMode('story')}
              className="min-h-[40px] px-3 py-2 rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#1C1C1E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#5856D6]" />
              <span>Fake Story</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
