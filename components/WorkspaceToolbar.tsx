'use client';

import React from 'react';
import {
  Sun,
  Moon,
  RotateCcw,
  Camera,
  Users,
  FolderKanban,
  ChevronDown,
} from 'lucide-react';
import type { IGProfileState, ProfileTheme, StudioMode } from '@/types/profile';
import { createSolidPlaceholderDataUrl, isValidImageSrc } from '@/lib/defaults';

interface WorkspaceToolbarProps {
  studioMode: StudioMode;
  activeProjectName: string;
  projectsCount: number;
  profilesCount: number;
  activeProfile: IGProfileState;
  contextLabel: string;
  profileTheme: ProfileTheme;
  isRendering: boolean;
  saveStatusText: string;
  canExportImage: boolean;
  onOpenProjectManager: () => void;
  onOpenProfileBank: () => void;
  onChangeTheme: (theme: ProfileTheme) => void;
  onRequestReset: () => void;
  onExportJpg: () => void;
}

const MODE_LABELS: Record<StudioMode, string> = {
  profiles: 'Profile',
  profile_view: 'Fake Profile',
  content: 'Fake Content',
  story: 'Fake Story',
};

export default function WorkspaceToolbar({
  studioMode,
  activeProjectName,
  projectsCount,
  profilesCount,
  activeProfile,
  contextLabel,
  profileTheme,
  isRendering,
  saveStatusText,
  canExportImage,
  onOpenProjectManager,
  onOpenProfileBank,
  onChangeTheme,
  onRequestReset,
  onExportJpg,
}: WorkspaceToolbarProps) {
  const avatarSrc = isValidImageSrc(activeProfile.profile.avatar)
    ? activeProfile.profile.avatar
    : createSolidPlaceholderDataUrl(80, 80, '#CBD5E1');
  const handle = activeProfile.profile.username
    ? `@${activeProfile.profile.username}`
    : '@profile';

  return (
    <div className="bg-white/90 border-b border-black/[0.06]">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* Left: Proyek Switcher -> Profile Switcher -> Breadcrumb Context & Save Status */}
        <div className="flex items-center gap-2 flex-1 min-w-0 lg:flex-initial">
          <button
            type="button"
            onClick={onOpenProjectManager}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 bg-[#007AFF]/[0.09] hover:bg-[#007AFF]/[0.15] border border-[#007AFF]/20 rounded-full transition-colors min-w-0 max-w-[175px] sm:max-w-[230px] shrink-0 cursor-pointer"
            title="Kelola Proyek (Workspace)"
          >
            <FolderKanban className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
            <span className="text-xs font-semibold text-[#0062CC] truncate">
              {activeProjectName}
            </span>
            <span className="hidden sm:inline text-[10.5px] font-medium text-[#007AFF]/80 tabular-nums shrink-0">
              ({projectsCount})
            </span>
            <ChevronDown className="w-3 h-3 text-[#007AFF]/80 shrink-0" />
          </button>

          <span className="text-[#C7C7CC] text-xs select-none shrink-0">/</span>

          <button
            type="button"
            onClick={onOpenProfileBank}
            className="min-h-[36px] inline-flex items-center gap-2 pl-1 pr-2.5 py-0.5 bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors min-w-0 cursor-pointer"
            title="Kelola Bank Profile"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarSrc}
              alt={handle}
              referrerPolicy="no-referrer"
              className="w-6 h-6 rounded-full object-cover border border-black/10 shrink-0 bg-white"
            />
            <span className="text-xs font-semibold text-[#1C1C1E] truncate max-w-[120px] sm:max-w-[140px]">
              {handle}
            </span>
            <span className="hidden sm:inline text-[11px] text-[#8E8E93] tabular-nums shrink-0">
              ({profilesCount})
            </span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-[#8E8E93] min-w-0">
            <span>/</span>
            <span className="font-semibold text-[#3C3C43] whitespace-nowrap">
              {MODE_LABELS[studioMode]}
            </span>
            {contextLabel && (
              <>
                <span>/</span>
                <span className="text-[#636366] truncate max-w-[180px]">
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
            aria-label="Bank Profile"
          >
            <Users className="w-4 h-4" />
          </button>

          {/* Desktop Theme + Reset + JPG Export */}
          <div className="hidden lg:flex items-center gap-1.5">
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
              title="Reset studio ke bawaan"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>

            {canExportImage && (
              <button
                type="button"
                disabled={isRendering}
                onClick={onExportJpg}
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-55 rounded-full transition-colors whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(0,122,255,0.28)] cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{isRendering ? 'Merender...' : 'Render JPG'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
