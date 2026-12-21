'use client';

import React from 'react';
import { Upload, RotateCcw, BadgeCheck, FolderOpen, Music } from 'lucide-react';
import type { IGPostState, IGProfileState, StoryRingMode } from '@/types/profile';
import { createSolidPlaceholderDataUrl, isValidImageSrc } from '@/lib/defaults';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

interface PostIdentityEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onUpdateProfile: (patch: Partial<IGProfileState['profile']>) => void;
  onUpdatePost: (patch: Partial<IGPostState>) => void;
  onTriggerAvatarUpload: () => void;
  onOpenAvatarDrivePicker: () => void;
  onResetAvatar: () => void;
}

export default function PostIdentityEditor({
  profileState,
  isGoogleConnected,
  onUpdateProfile,
  onUpdatePost,
  onTriggerAvatarUpload,
  onOpenAvatarDrivePicker,
  onResetAvatar,
}: PostIdentityEditorProps) {
  const { profile, post } = profileState;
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
      {/* Shared Identity Section (Synced with Fake Profile) */}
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
              <InfoTooltip text="Terhubung langsung dengan Fake Profile untuk karakter yang sama di Bank Profil." />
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

          <div className="flex items-end">
            <div className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#F2F2F7]/75 border border-black/[0.05] min-h-[42px]">
              <span className="text-xs font-semibold text-[#1C1C1E] inline-flex items-center gap-1.5">
                Centang Biru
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

      {/* Sub-baris Audio / Lagu Header Post */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-[#007AFF] shrink-0" />
            <h3 className="text-sm font-semibold text-[#1C1C1E]">
              Sub-baris Audio / Lagu
            </h3>
            <InfoTooltip text="Muncul tepat di bawah nama akun pada bagian header postingan (opsional)." />
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-[#3C3C43]">Tampilkan</span>
            <CupertinoSwitch
              checked={post.showAudio}
              onChange={(checked) => onUpdatePost({ showAudio: checked })}
              ariaLabel="Tampilkan sub-baris audio"
            />
          </div>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-3 gap-3.5 transition-opacity ${
            post.showAudio ? 'opacity-100' : 'opacity-45 pointer-events-none'
          }`}
        >
          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-[#3C3C43] mb-1.5">
              <span>Ikon Audio</span>
              <InfoTooltip text="Isi emoji seperti 🎵, 🎧, ✨, atau simbol lokasi 📍." />
            </label>
            <input
              type="text"
              value={post.audioIcon}
              onChange={(e) => onUpdatePost({ audioIcon: e.target.value })}
              placeholder="🎵"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] text-center focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Judul Audio / Lokasi
            </label>
            <input
              type="text"
              value={post.audioText}
              onChange={(e) => onUpdatePost({ audioText: e.target.value })}
              placeholder="Hindia • Evaluasi (Original Audio)"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
