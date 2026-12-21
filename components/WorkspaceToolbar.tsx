'use client';

import React from 'react';
import {
  Plus,
  Sun,
  Moon,
  RotateCcw,
  Camera,
  Image as ImageIcon,
  ChevronDown,
  BookmarkCheck,
} from 'lucide-react';
import type { IGProfileState, ProfileTheme } from '@/types/profile';
import type { ExportImageFormat } from '@/lib/render-export';
import { createSolidPlaceholderDataUrl, isValidImageSrc } from '@/lib/defaults';

interface WorkspaceToolbarProps {
  profiles: IGProfileState[];
  activeProfile: IGProfileState;
  profileTheme: ProfileTheme;
  isRendering: ExportImageFormat | null;
  saveStatusText: string;
  onOpenProfileBank: () => void;
  onCreateNewProfile: () => void;
  onOpenSaveTab: () => void;
  onChangeTheme: (theme: ProfileTheme) => void;
  onRequestReset: () => void;
  onExportImage: (format: ExportImageFormat) => void;
}

export default function WorkspaceToolbar({
  profiles,
  activeProfile,
  profileTheme,
  isRendering,
  saveStatusText,
  onOpenProfileBank,
  onCreateNewProfile,
  onOpenSaveTab,
  onChangeTheme,
  onRequestReset,
  onExportImage,
}: WorkspaceToolbarProps) {
  const avatarSrc = isValidImageSrc(activeProfile.profile.avatar)
    ? activeProfile.profile.avatar
    : createSolidPlaceholderDataUrl(96, 96, '#CBD5E1');
  const handle = activeProfile.profile.username
    ? `@${activeProfile.profile.username}`
    : '@profil';

  return (
    <div className="bg-white/95 border-b border-black/[0.06]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Clean Shared Profile Bank Pill + Quick Actions */}
        <div className="flex items-center gap-2 flex-1 min-w-0 lg:flex-initial">
          <button
            type="button"
            onClick={onOpenProfileBank}
            className="min-h-[42px] flex items-center gap-2.5 pl-1.5 pr-3 py-1 bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-2xl transition-colors min-w-0 max-w-full sm:max-w-[280px] cursor-pointer"
            title="Buka Bank Profil Bersama"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarSrc}
              alt={handle}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-black/10 shrink-0 bg-white"
            />
            <div className="min-w-0 text-left flex-1">
              <div className="text-xs font-semibold text-[#1C1C1E] truncate leading-tight">
                {handle}
              </div>
              <div className="text-[10px] text-[#636366] truncate leading-tight tabular-nums">
                {profiles.length} profil tersimpan
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#8E8E93] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onCreateNewProfile}
            className="min-h-[40px] inline-flex items-center gap-1 px-3 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors whitespace-nowrap shrink-0"
            title="Buat profil karakter baru"
          >
            <Plus className="w-3.5 h-3.5 text-[#007AFF]" />
            <span className="hidden sm:inline">Baru</span>
          </button>

          <button
            type="button"
            onClick={onOpenSaveTab}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors whitespace-nowrap shrink-0"
            title="Simpan atau cadangkan ke JSON & Google Drive"
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-[#007AFF]" />
            <span className="hidden sm:inline">Simpan</span>
          </button>

          <span className="hidden xl:inline-flex items-center text-xs text-[#8E8E93] pl-2 border-l border-black/[0.08]">
            {saveStatusText}
          </span>
        </div>

        {/* Right: Desktop Controls */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <div
            className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px]"
            role="group"
            aria-label="Tema Layar Ponsel"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                profileTheme === 'light'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[#FF9500]" />
              <span>IG Light</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                profileTheme === 'dark'
                  ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                  : 'text-[#636366] hover:text-[#1C1C1E]'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-[#5856D6]" />
              <span>IG Dark</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onRequestReset}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#636366] hover:text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-1.5 pl-1">
            <button
              type="button"
              disabled={isRendering !== null}
              onClick={() => onExportImage('png')}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-55 rounded-full transition-colors whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(0,122,255,0.28)]"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isRendering === 'png' ? 'Merender...' : 'Export PNG'}</span>
            </button>
            <button
              type="button"
              disabled={isRendering !== null}
              onClick={() => onExportImage('jpg')}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] disabled:opacity-55 rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#3C3C43]" />
              <span>{isRendering === 'jpg' ? 'Merender...' : 'Export JPG'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
