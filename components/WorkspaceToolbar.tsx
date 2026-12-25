'use client';

import React from 'react';
import {
  Sun,
  Moon,
  RotateCcw,
  Camera,
  Image as ImageIcon,
  BookmarkCheck,
  Users,
} from 'lucide-react';
import type { IGProfileState, ProfileTheme, StudioMode } from '@/types/profile';
import type { ExportImageFormat } from '@/lib/render-export';
import { createSolidPlaceholderDataUrl, isValidImageSrc } from '@/lib/defaults';

interface WorkspaceToolbarProps {
  studioMode: StudioMode;
  profilesCount: number;
  activeProfile: IGProfileState;
  contextLabel: string;
  profileTheme: ProfileTheme;
  isRendering: ExportImageFormat | null;
  saveStatusText: string;
  canExportImage: boolean;
  onOpenProfileBank: () => void;
  onOpenSaveModal: () => void;
  onChangeTheme: (theme: ProfileTheme) => void;
  onRequestReset: () => void;
  onExportImage: (format: ExportImageFormat) => void;
}

const MODE_LABELS: Record<StudioMode, string> = {
  profiles: 'Profil',
  profile_view: 'Fake Profile',
  content: 'Fake Content',
  story: 'Fake Story',
};

export default function WorkspaceToolbar({
  studioMode,
  profilesCount,
  activeProfile,
  contextLabel,
  profileTheme,
  isRendering,
  saveStatusText,
  canExportImage,
  onOpenProfileBank,
  onOpenSaveModal,
  onChangeTheme,
  onRequestReset,
  onExportImage,
}: WorkspaceToolbarProps) {
  const avatarSrc = isValidImageSrc(activeProfile.profile.avatar)
    ? activeProfile.profile.avatar
    : createSolidPlaceholderDataUrl(80, 80, '#CBD5E1');
  const handle = activeProfile.profile.username
    ? `@${activeProfile.profile.username}`
    : '@profil';

  return (
    <div className="bg-white/90 border-b border-black/[0.06]">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* Left: Breadcrumb Context & Save Status */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0 lg:flex-initial">
          <button
            type="button"
            onClick={onOpenProfileBank}
            className="min-h-[36px] inline-flex items-center gap-2 pl-1 pr-2.5 py-0.5 bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors min-w-0 cursor-pointer"
            title="Kelola Bank Profil"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarSrc}
              alt={handle}
              referrerPolicy="no-referrer"
              className="w-6 h-6 rounded-full object-cover border border-black/10 shrink-0 bg-white"
            />
            <span className="text-xs font-semibold text-[#1C1C1E] truncate max-w-[140px]">
              {handle}
            </span>
            <span className="hidden sm:inline text-[11px] text-[#8E8E93] tabular-nums shrink-0">
              ({profilesCount})
            </span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#8E8E93] min-w-0">
            <span>/</span>
            <span className="font-semibold text-[#3C3C43] whitespace-nowrap">
              {MODE_LABELS[studioMode]}
            </span>
            {contextLabel && (
              <>
                <span>/</span>
                <span className="text-[#636366] truncate max-w-[200px]">
                  {contextLabel}
                </span>
              </>
            )}
          </div>

          <span className="hidden xl:inline-flex items-center text-[11px] text-[#8E8E93] pl-2.5 border-l border-black/[0.08] whitespace-nowrap">
            {saveStatusText}
          </span>
        </div>

        {/* Right: Quick Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenProfileBank}
            className="lg:hidden min-h-[36px] w-9 inline-flex items-center justify-center rounded-full bg-[#F2F2F7] text-[#3C3C43] hover:bg-[#E5E5EA] cursor-pointer"
            aria-label="Bank Profil"
          >
            <Users className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSaveModal}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Simpan atau cadangkan ke JSON & Google Drive"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Backup</span>
          </button>

          {/* Desktop Theme + Reset + Export */}
          <div className="hidden lg:flex items-center gap-1.5 pl-1.5 border-l border-black/[0.08]">
            {studioMode !== 'story' && (
              <div
                className="flex items-center bg-[#767680]/[0.12] p-[2.5px] rounded-[10px]"
                role="group"
                aria-label="Tema Layar Ponsel"
              >
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  className={`px-2 py-1 rounded-[7.5px] text-[11px] font-semibold transition-all flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    profileTheme === 'light'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  <Sun className="w-3 h-3 text-[#FF9500]" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  className={`px-2 py-1 rounded-[7.5px] text-[11px] font-semibold transition-all flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    profileTheme === 'dark'
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  <Moon className="w-3 h-3 text-[#5856D6]" />
                  <span>Dark</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onRequestReset}
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-medium text-[#636366] hover:text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Reset profil aktif ke bawaan"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>

            {canExportImage && (
              <>
                <button
                  type="button"
                  disabled={isRendering !== null}
                  onClick={() => onExportImage('png')}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-55 rounded-full transition-colors whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(0,122,255,0.28)] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{isRendering === 'png' ? 'Merender...' : 'PNG'}</span>
                </button>
                <button
                  type="button"
                  disabled={isRendering !== null}
                  onClick={() => onExportImage('jpg')}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] disabled:opacity-55 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#3C3C43]" />
                  <span>{isRendering === 'jpg' ? 'Merender...' : 'JPG'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
