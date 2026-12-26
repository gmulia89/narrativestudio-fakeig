'use client';

import React from 'react';
import {
  Sun,
  Moon,
  Camera,
  Users,
} from 'lucide-react';
import type { IGProfileState, ProfileTheme, StudioMode } from '@/types/profile';
import { createSolidPlaceholderDataUrl, isValidImageSrc } from '@/lib/defaults';

interface WorkspaceToolbarProps {
  studioMode: StudioMode;
  activeProjectName: string;
  activeProjectColor?: string;
  projectsCount: number;
  profilesCount: number;
  activeProfile: IGProfileState;
  profileTheme: ProfileTheme;
  isRendering: boolean;
  canExportImage: boolean;
  onOpenWorkspacePage: () => void;
  onOpenProfileBank: () => void;
  onChangeTheme: (theme: ProfileTheme) => void;
  onExportJpg: () => void;
}

const MODE_LABELS: Record<StudioMode, string> = {
  workspace: 'Workspace',
  profiles: 'Profile',
  profile_view: 'Fake Profile',
  content: 'Fake Content',
  comment: 'Fake Comment',
  story: 'Fake Story',
};

export default function WorkspaceToolbar({
  studioMode,
  activeProjectName,
  activeProjectColor = '#007AFF',
  projectsCount,
  profilesCount,
  activeProfile,
  profileTheme,
  isRendering,
  canExportImage,
  onOpenWorkspacePage,
  onOpenProfileBank,
  onChangeTheme,
  onExportJpg,
}: WorkspaceToolbarProps) {
  const avatarSrc = isValidImageSrc(activeProfile.profile.avatar)
    ? activeProfile.profile.avatar
    : createSolidPlaceholderDataUrl(80, 80, '#CBD5E1');
  const handle = activeProfile.profile.username
    ? `@${activeProfile.profile.username}`
    : '@profile';
  const isWorkspacePage = studioMode === 'workspace';

  return (
    <div className="bg-white/90 border-b border-black/[0.06]">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 xl:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Breadcrumbs: Workspace (clickable) / Active Menu / Active Profile */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 flex-1 min-w-0 lg:flex-initial text-[13px]"
        >
          <button
            type="button"
            onClick={onOpenWorkspacePage}
            aria-current={isWorkspacePage ? 'page' : undefined}
            className={`min-h-[36px] inline-flex items-center gap-2 px-3 py-1 rounded-full border transition-colors min-w-0 max-w-[200px] sm:max-w-[260px] shrink-0 cursor-pointer ${
              isWorkspacePage
                ? 'bg-[#007AFF]/[0.12] border-[#007AFF]/35 text-[#0062CC]'
                : 'bg-[#F2F2F7] hover:bg-[#E5E5EA] border-black/[0.06] text-[#1C1C1E]'
            }`}
            title="Buka halaman Workspace"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeProjectColor }}
              aria-hidden="true"
            />
            <span className="font-semibold truncate">{activeProjectName}</span>
            <span className="hidden sm:inline text-xs font-medium text-[#636366] tabular-nums shrink-0">
              ({projectsCount})
            </span>
          </button>

          <span className="text-[#C7C7CC] select-none shrink-0">/</span>

          <span className="font-semibold text-[#3C3C43] whitespace-nowrap shrink-0">
            {MODE_LABELS[studioMode]}
          </span>

          {!isWorkspacePage && (
            <>
              <span className="hidden sm:inline text-[#C7C7CC] select-none shrink-0">
                /
              </span>

              <button
                type="button"
                onClick={onOpenProfileBank}
                className="hidden sm:inline-flex min-h-[36px] items-center gap-2 pl-1 pr-3 py-0.5 bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors min-w-0 cursor-pointer"
                title="Kelola Database Profile"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarSrc}
                  alt={handle}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover border border-black/10 shrink-0 bg-white"
                />
                <span className="font-semibold text-[#1C1C1E] truncate max-w-[150px] xl:max-w-[200px]">
                  {handle}
                </span>
                <span className="text-xs text-[#636366] tabular-nums shrink-0">
                  ({profilesCount})
                </span>
              </button>
            </>
          )}
        </nav>

        {/* Right: Quick Controls */}
        {!isWorkspacePage && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenProfileBank}
              className="lg:hidden min-h-[38px] w-10 inline-flex items-center justify-center rounded-full bg-[#F2F2F7] text-[#3C3C43] hover:bg-[#E5E5EA] cursor-pointer"
              aria-label="Database Profile"
              title="Database Profile"
            >
              <Users className="w-4 h-4" />
            </button>

            {/* Desktop Theme + Simpan ke JPG */}
            <div className="hidden lg:flex items-center gap-2">
              {studioMode !== 'story' && (
                <div
                  className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[10px]"
                  role="group"
                  aria-label="Tema Layar Ponsel"
                >
                  <button
                    type="button"
                    onClick={() => onChangeTheme('light')}
                    className={`px-2.5 py-1 rounded-[7.5px] text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      profileTheme === 'light'
                        ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
                        : 'text-[#636366] hover:text-[#1C1C1E]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 text-[#FF9500]" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTheme('dark')}
                    className={`px-2.5 py-1 rounded-[7.5px] text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      profileTheme === 'dark'
                        ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
                        : 'text-[#636366] hover:text-[#1C1C1E]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5 text-[#5856D6]" />
                    <span>Dark</span>
                  </button>
                </div>
              )}

              {canExportImage && (
                <button
                  type="button"
                  disabled={isRendering}
                  onClick={onExportJpg}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1 text-[13px] font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-55 rounded-full transition-colors whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(0,122,255,0.28)] cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isRendering ? 'Menyimpan...' : 'Simpan ke JPG'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
