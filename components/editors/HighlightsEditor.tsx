'use client';

import React from 'react';
import { Upload, RotateCcw, FolderOpen } from 'lucide-react';
import type { HighlightRingMode, IGProfileState } from '@/types/profile';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

interface HighlightsEditorProps {
  profileState: IGProfileState;
  isGoogleConnected: boolean;
  onToggleShow: (show: boolean) => void;
  onChangeCount: (count: number) => void;
  onUpdateItem: (
    idx: number,
    patch: Partial<IGProfileState['highlightsConfig']['items'][number]>
  ) => void;
  onTriggerUpload: (idx: number) => void;
  onOpenDrivePicker: (idx: number) => void;
  onResetItem: (idx: number) => void;
}

export default function HighlightsEditor({
  profileState,
  isGoogleConnected,
  onToggleShow,
  onChangeCount,
  onUpdateItem,
  onTriggerUpload,
  onOpenDrivePicker,
  onResetItem,
}: HighlightsEditorProps) {
  const { show, count, items } = profileState.highlightsConfig;
  const visibleCount = Math.min(4, Math.max(1, count || 4));

  return (
    <div className="pt-6 border-t border-black/[0.08] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CupertinoSwitch
            checked={show}
            onChange={onToggleShow}
            ariaLabel="Tampilkan Story Highlights"
          />
          <span className="text-sm font-semibold text-[#1C1C1E] inline-flex items-center gap-1.5">
            <span>Story Highlights</span>
            <InfoTooltip text="Menampilkan 1 hingga 4 lingkaran sorotan cerita tepat di bawah tombol Follow." />
          </span>
        </div>

        {show && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#636366]">Slot:</span>
            <select
              value={visibleCount}
              onChange={(e) => onChangeCount(parseInt(e.target.value, 10) || 4)}
              className="px-3 py-2 text-xs font-semibold bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] transition-colors"
            >
              <option value={1}>1 Highlight</option>
              <option value={2}>2 Highlights</option>
              <option value={3}>3 Highlights</option>
              <option value={4}>4 Highlights</option>
            </select>
          </div>
        )}
      </div>

      {(profileState.profile.followStatus === 'private' ||
        profileState.profile.followStatus === 'requested') && (
        <div className="px-3.5 py-2.5 rounded-xl bg-[#007AFF]/[0.07] border border-[#007AFF]/15 text-[11.5px] text-[#0055B3] leading-snug">
          Highlights sedang disembunyikan otomatis di pratinjau karena status tombol Follow
          adalah{' '}
          <strong>
            {profileState.profile.followStatus === 'requested'
              ? 'Requested'
              : 'Private'}
          </strong>
          . Pengaturan ini tetap tersimpan dan akan tampil lagi saat status diubah.
        </div>
      )}

      {show && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {items.slice(0, visibleCount).map((item, idx) => {
            const ringBg =
              item.ring === 'close_friends'
                ? 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)'
                : item.ring === 'story'
                ? 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)'
                : '#cbd5e1';
            const ringPx = item.ring === 'normal' ? 1 : 2;
            const gapPx = 2;

            return (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3.5 rounded-2xl border border-black/[0.06] bg-[#F2F2F7]/45"
              >
                <div
                  style={{ background: ringBg }}
                  className="relative w-14 h-14 rounded-full shrink-0 aspect-square"
                >
                  <div
                    style={{ backgroundColor: '#FFFFFF', inset: `${ringPx}px` }}
                    className="absolute rounded-full overflow-hidden"
                  >
                    <div
                      style={{ inset: `${gapPx}px` }}
                      className="absolute rounded-full overflow-hidden bg-white"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.img}
                        alt={item.title || `Highlight ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center block"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => onUpdateItem(idx, { title: e.target.value })}
                    placeholder="Judul Highlight"
                    className="w-full px-3 py-2 text-xs font-medium bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF] transition-colors"
                  />

                  <select
                    value={item.ring}
                    onChange={(e) =>
                      onUpdateItem(idx, { ring: e.target.value as HighlightRingMode })
                    }
                    className="w-full px-2.5 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#3C3C43] focus:outline-none focus:border-[#007AFF] transition-colors"
                  >
                    <option value="normal">Ring Standar</option>
                    <option value="close_friends">Close Friends</option>
                    <option value="story">Story Gradient</option>
                  </select>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTriggerUpload(idx)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-xl transition-colors"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload</span>
                    </button>

                    {isGoogleConnected && (
                      <button
                        type="button"
                        onClick={() => onOpenDrivePicker(idx)}
                        className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-xl transition-colors"
                      >
                        <FolderOpen className="w-3 h-3" />
                        <span>Drive</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onResetItem(idx)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#636366] hover:text-[#1C1C1E] rounded-xl transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Polos</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
