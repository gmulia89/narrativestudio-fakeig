'use client';

import React from 'react';
import { Upload, RotateCcw, BadgeCheck, FolderOpen } from 'lucide-react';
import type {
  FollowStatus,
  IGProfileState,
  StoryRingMode,
} from '@/types/profile';
import { createSolidPlaceholderDataUrl, isValidImageSrc } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

interface ProfileBioEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onUpdateProfile: (patch: Partial<IGProfileState['profile']>) => void;
  onToggleAutoSyncPosts: (checked: boolean) => void;
  onTriggerAvatarUpload: () => void;
  onOpenAvatarDrivePicker: () => void;
  onResetAvatar: () => void;
}

export default function ProfileBioEditor({
  profileState,
  isGoogleConnected,
  onUpdateProfile,
  onToggleAutoSyncPosts,
  onTriggerAvatarUpload,
  onOpenAvatarDrivePicker,
  onResetAvatar,
}: ProfileBioEditorProps) {
  const { profile } = profileState;
  const validAvatar = isValidImageSrc(profile.avatar)
    ? profile.avatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');

  const ringStyle: React.CSSProperties =
    profile.storyRing === 'story'
      ? {
          background:
            'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
          padding: '3px',
        }
      : profile.storyRing === 'close_friends'
      ? {
          background: 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)',
          padding: '3px',
        }
      : { background: '#cbd5e1', padding: '2px' };

  return (
    <div className="space-y-6">
      {/* Avatar & Core Identity */}
      <div className="flex flex-col sm:flex-row gap-5 items-start pb-6 border-b border-black/[0.06]">
        <div className="flex sm:flex-col items-center gap-3 sm:gap-2 w-full sm:w-36 shrink-0">
          <div
            style={ringStyle}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={validAvatar}
              alt="Foto Profil"
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover bg-[#F2F2F7] border-2 border-white"
            />
          </div>

          <div className="flex-1 sm:w-full space-y-1.5">
            <button
              type="button"
              onClick={onTriggerAvatarUpload}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-xl transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Foto</span>
            </button>

            {isGoogleConnected && (
              <button
                type="button"
                onClick={onOpenAvatarDrivePicker}
                className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-xl transition-colors"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Dari Drive</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetAvatar}
              className="w-full min-h-[34px] inline-flex items-center justify-center gap-1 px-2 py-1 text-xs font-medium text-[#636366] hover:text-[#1C1C1E] rounded-lg transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Polos</span>
            </button>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43] mb-1.5">
              <span>Username</span>
              <InfoTooltip text="Tampil di bar bagian paling atas layar Instagram dan menandai akun." />
            </label>
            <input
              type="text"
              value={profile.username}
              onChange={(e) => onUpdateProfile({ username: e.target.value })}
              placeholder="memoryofwind"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Nama Tampilan
            </label>
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => onUpdateProfile({ displayName: e.target.value })}
              placeholder="Narrative"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43] mb-1.5">
              <span>Kategori Akun</span>
              <InfoTooltip text="Label abu-abu di bawah nama (mis. Author, Photographer). Kosongkan jika tidak perlu." />
            </label>
            <input
              type="text"
              value={profile.category}
              onChange={(e) => onUpdateProfile({ category: e.target.value })}
              placeholder="Author / Writer"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Lingkaran Story
            </label>
            <select
              value={profile.storyRing}
              onChange={(e) =>
                onUpdateProfile({ storyRing: e.target.value as StoryRingMode })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] font-medium focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            >
              <option value="story">Ada Story (Gradient IG)</option>
              <option value="close_friends">Close Friends (Hijau)</option>
              <option value="none">Tanpa Ring (Polos)</option>
            </select>
          </div>

          <div className="sm:col-span-2 pt-0.5">
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
              <span className="text-xs font-semibold text-[#1C1C1E] inline-flex items-center gap-1.5">
                Centang Biru (Verified)
                <BadgeCheck className="w-4 h-4 text-[#0095F6]" />
              </span>
              <CupertinoSwitch
                checked={profile.verified}
                onChange={(checked) => onUpdateProfile({ verified: checked })}
                ariaLabel="Centang Biru"
                accentColor="blue"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Follower Stats & Follow Status */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pb-6 border-b border-black/[0.06]">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43]">
              <span>Posts</span>
              <InfoTooltip text="Aktifkan Auto agar jumlah posts otomatis mengikuti jumlah Feed." />
            </label>
            <button
              type="button"
              onClick={() => onToggleAutoSyncPosts(!profileState.autoSyncPosts)}
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                profileState.autoSyncPosts
                  ? 'bg-[#007AFF] text-white'
                  : 'bg-[#F2F2F7] text-[#636366] hover:bg-[#E5E5EA]'
              }`}
            >
              Auto
            </button>
          </div>
          <input
            type="text"
            value={
              profileState.autoSyncPosts
                ? String(profileState.feeds.length)
                : profile.postsCount
            }
            onChange={(e) => {
              if (profileState.autoSyncPosts) {
                onToggleAutoSyncPosts(false);
              }
              onUpdateProfile({ postsCount: e.target.value });
            }}
            placeholder="3"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
            Followers
          </label>
          <input
            type="text"
            value={profile.followersCount}
            onChange={(e) => onUpdateProfile({ followersCount: e.target.value })}
            placeholder="48.5K"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
            Following
          </label>
          <input
            type="text"
            value={profile.followingCount}
            onChange={(e) => onUpdateProfile({ followingCount: e.target.value })}
            placeholder="124"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
            Tombol Follow
          </label>
          <select
            value={profile.followStatus}
            onChange={(e) =>
              onUpdateProfile({ followStatus: e.target.value as FollowStatus })
            }
            className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
          >
            <option value="follow">Follow (Biru)</option>
            <option value="following">Following</option>
            <option value="requested">Requested</option>
          </select>
        </div>
      </div>

      {/* Bio, Link & Mutual Followers */}
      <div className="space-y-3.5">
        <div>
          <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43] mb-1.5">
            <span>Bio Instagram</span>
            <InfoTooltip text="Mendukung baris baru (Enter), #hashtag, dan @mention otomatis berwarna biru khas IG." />
          </label>
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => onUpdateProfile({ bio: e.target.value })}
            placeholder="Author of Titik Tanpa Kembali, Dilatasi Rasa."
            className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] leading-relaxed focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Tautan Bio (URL)
            </label>
            <input
              type="text"
              value={profile.link}
              onChange={(e) => onUpdateProfile({ link: e.target.value })}
              placeholder="https://www.wattpad.com/user/memoryofwind"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43] mb-1.5">
              <span>Diikuti Oleh</span>
              <InfoTooltip text="Teks 'Followed by ...' di bawah link bio. Kosongkan jika tidak ingin ditampilkan." />
            </label>
            <input
              type="text"
              value={profile.mutualText}
              onChange={(e) => onUpdateProfile({ mutualText: e.target.value })}
              placeholder="senja.aksara, ruangbaca.id and 14 others"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
