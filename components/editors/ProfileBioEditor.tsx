'use client';

import React from 'react';
import { Upload, RotateCcw, BadgeCheck, FolderOpen, Users } from 'lucide-react';
import type {
  FollowStatus,
  IGProfileState,
  StoryRingMode,
} from '@/types/profile';
import {
  PLAIN_COLORS,
  VIEWER_GRADIENT_PRESETS,
  createGradientPlaceholderDataUrl,
  createSolidPlaceholderDataUrl,
  getContentsByKind,
  isValidImageSrc,
} from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

interface ProfileBioEditorProps {
  profileState: IGProfileState;
  allProfiles: IGProfileState[];
  isGoogleConnected: boolean;
  viewerSectionRef?: React.RefObject<HTMLDivElement | null>;
  onUpdateProfile: (patch: Partial<IGProfileState['profile']>) => void;
  onToggleAutoSyncPosts: (checked: boolean) => void;
  onTriggerAvatarUpload: () => void;
  onOpenAvatarDrivePicker: () => void;
  onResetAvatar: () => void;
  onTriggerViewerAvatarUpload?: () => void;
  onOpenViewerAvatarDrivePicker?: () => void;
  onSelectViewerProfile: (sourceProfile: IGProfileState) => void;
  onResetViewerAvatar: () => void;
}

const VIEWER_SOLID_COLORS = [
  '#CBD5E1',
  '#94A3B8',
  '#475569',
  '#1C1C1E',
  '#007AFF',
  '#6366F1',
  '#EC4899',
  '#F97316',
  '#10B981',
  ...PLAIN_COLORS.slice(5, 8),
];

export default function ProfileBioEditor({
  profileState,
  allProfiles,
  isGoogleConnected,
  viewerSectionRef,
  onUpdateProfile,
  onToggleAutoSyncPosts,
  onTriggerAvatarUpload,
  onOpenAvatarDrivePicker,
  onResetAvatar,
  onSelectViewerProfile,
  onResetViewerAvatar,
}: ProfileBioEditorProps) {
  const { profile } = profileState;
  const validAvatar = isValidImageSrc(profile.avatar)
    ? profile.avatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');
  const validViewerAvatar = isValidImageSrc(profile.viewerAvatar)
    ? profile.viewerAvatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');

  const selectedViewerSource = profile.viewerProfileId
    ? allProfiles.find((item) => item.id === profile.viewerProfileId)
    : undefined;

  const ringBg =
    profile.storyRing === 'story'
      ? 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)'
      : profile.storyRing === 'close_friends'
      ? 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)'
      : '#cbd5e1';
  const ringPx = profile.storyRing === 'none' ? 2 : 3;
  const gapPx = profile.storyRing === 'none' ? 0 : 2;

  return (
    <div className="space-y-6">
      {/* Avatar & Core Identity */}
      <div className="flex flex-col sm:flex-row gap-5 items-start pb-6 border-b border-black/[0.06]">
        <div className="flex sm:flex-col items-center gap-3 sm:gap-2 w-full sm:w-36 shrink-0">
          <div
            style={{ background: ringBg }}
            className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full shrink-0 aspect-square"
          >
            <div
              style={{
                backgroundColor: gapPx > 0 ? '#FFFFFF' : 'transparent',
                inset: `${ringPx}px`,
              }}
              className="absolute rounded-full overflow-hidden"
            >
              <div
                style={{ inset: `${gapPx}px` }}
                className="absolute rounded-full overflow-hidden bg-[#F2F2F7]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={validAvatar}
                  alt="Foto Profil"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center block"
                />
              </div>
            </div>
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
            <label className="flex items-center gap-1 text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
            <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
            <label className="flex items-center gap-1 text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
            <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
              <span className="text-[13px] font-semibold text-[#1C1C1E] inline-flex items-center gap-1.5">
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

      {/* Bottom-Right Viewer Account Avatar */}
      <div
        ref={viewerSectionRef}
        className="scroll-mt-20 p-4 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05] space-y-4"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-xs bg-[#CBD5E1] shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={validViewerAvatar}
              alt="Foto Kanan Bawah"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[13px] font-semibold text-[#1C1C1E]">
              <span>Foto Kanan Bawah (Pemilik Akun)</span>
              <InfoTooltip text="Foto profil kecil di pojok kanan bawah bilah navigasi Instagram. Pilih dari Database Profile atau gunakan warna solid / gradien polos." />
            </div>
            <p className="text-xs text-[#636366] truncate mt-0.5">
              {selectedViewerSource
                ? `Menggunakan profil @${selectedViewerSource.profile.username || 'tanpa_nama'}`
                : 'Mode polos · Warna solid atau preset gradien'}
            </p>
          </div>
          <button
            type="button"
            onClick={onResetViewerAvatar}
            className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#636366] hover:text-[#1C1C1E] rounded-lg transition-colors shrink-0 cursor-pointer"
            title="Kembalikan ke abu-abu polos default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Dropdown Database Profile */}
        <div className="space-y-1.5">
          <label
            htmlFor="viewer-profile-select"
            className="flex items-center gap-1.5 text-[13px] font-semibold text-[#3C3C43]"
          >
            <Users className="w-3.5 h-3.5 text-[#007AFF]" />
            <span>Sumber dari Database Profile</span>
          </label>
          <select
            id="viewer-profile-select"
            value={selectedViewerSource ? selectedViewerSource.id : '__plain__'}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '__plain__') {
                onResetViewerAvatar();
                return;
              }
              const target = allProfiles.find((item) => item.id === val);
              if (target) {
                onSelectViewerProfile(target);
              }
            }}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] font-medium focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors cursor-pointer"
          >
            <option value="__plain__">Polos (Warna Solid / Preset Gradien)</option>
            {allProfiles.map((bankProf) => {
              const handleLabel = bankProf.profile.username
                ? `@${bankProf.profile.username}`
                : bankProf.profile.displayName || 'Profile';
              const display =
                bankProf.profile.displayName && bankProf.profile.username
                  ? `${handleLabel} — ${bankProf.profile.displayName}`
                  : handleLabel;
              return (
                <option key={bankProf.id} value={bankProf.id}>
                  {display}
                </option>
              );
            })}
          </select>
        </div>

        {/* Polos: Warna Solid & Preset Gradien */}
        <div className="pt-3 border-t border-black/[0.06] space-y-3">
          <div className="space-y-2">
            <span className="block text-[12.5px] font-semibold text-[#3C3C43]">
              Polos — Warna Solid
            </span>
            <div className="flex flex-wrap gap-2">
              {VIEWER_SOLID_COLORS.map((hex) => {
                const encoded = createSolidPlaceholderDataUrl(240, 240, hex);
                const active = !selectedViewerSource && profile.viewerAvatar === encoded;
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      onUpdateProfile({
                        viewerAvatar: encoded,
                        viewerProfileId: undefined,
                        viewerAvatarDriveFileId: undefined,
                      })
                    }
                    className={`w-7 h-7 rounded-full border transition-transform cursor-pointer hover:scale-105 ${
                      active
                        ? 'ring-2 ring-offset-2 ring-[#007AFF] border-white scale-105'
                        : 'border-black/[0.12]'
                    }`}
                    style={{ backgroundColor: hex }}
                    title={`Warna solid ${hex}`}
                    aria-label={`Pilih warna solid ${hex}`}
                  />
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[12.5px] font-semibold text-[#3C3C43]">
              Polos — Preset Gradien
            </span>
            <div className="flex flex-wrap gap-2">
              {VIEWER_GRADIENT_PRESETS.map((preset) => {
                const encoded = createGradientPlaceholderDataUrl(
                  240,
                  240,
                  preset.start,
                  preset.end
                );
                const active = !selectedViewerSource && profile.viewerAvatar === encoded;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onUpdateProfile({
                        viewerAvatar: encoded,
                        viewerProfileId: undefined,
                        viewerAvatarDriveFileId: undefined,
                      })
                    }
                    className={`h-8 px-2.5 rounded-full inline-flex items-center gap-1.5 text-xs font-medium bg-white border transition-all cursor-pointer ${
                      active
                        ? 'border-[#007AFF] text-[#007AFF] ring-2 ring-[#007AFF]/20'
                        : 'border-black/[0.08] text-[#3C3C43] hover:bg-[#E5E5EA]/60'
                    }`}
                    title={`Preset gradien ${preset.label}`}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/[0.08]"
                      style={{ backgroundImage: preset.css }}
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Follower Stats & Follow Status */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pb-6 border-b border-black/[0.06]">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="flex items-center gap-1 text-[13px] font-semibold text-[#3C3C43]">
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
                ? String(getContentsByKind(profileState, 'feed').length)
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
          <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
          <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
          <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
            <option value="private">Private (Akun Privat)</option>
          </select>
        </div>

        {(profile.followStatus === 'private' ||
          profile.followStatus === 'requested') && (
          <div className="col-span-2 sm:col-span-4 px-3.5 py-2.5 rounded-xl bg-[#007AFF]/[0.07] border border-[#007AFF]/15 text-[11.5px] text-[#0055B3] leading-snug">
            Mode{' '}
            <strong>
              {profile.followStatus === 'requested' ? 'Requested' : 'Private'}
            </strong>{' '}
            aktif: tombol profil hanya menampilkan{' '}
            <strong>
              {profile.followStatus === 'requested' ? 'Requested' : 'Follow'}
            </strong>
            , <strong>Highlights</strong> disembunyikan otomatis (tanpa menghapus
            pengaturannya), dan tab Feeds, Reels, serta Tagged terkunci.
          </div>
        )}
      </div>

      {/* Bio, Link & Mutual Followers */}
      <div className="space-y-3.5">
        <div>
          <label className="flex items-center gap-1 text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
            <label className="block text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
            <label className="flex items-center gap-1 text-[13px] font-semibold text-[#3C3C43] mb-1.5">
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
