'use client';

import React from 'react';
import {
  Plus,
  Copy,
  Trash2,
  Sun,
  Moon,
  RotateCcw,
  Camera,
  Image as ImageIcon,
  Users,
} from 'lucide-react';
import type { IGProfileState, ProfileTheme } from '@/types/profile';
import type { ExportImageFormat } from '@/lib/render-export';

interface WorkspaceToolbarProps {
  profiles: IGProfileState[];
  activeProfileId: string;
  profileTheme: ProfileTheme;
  isRendering: ExportImageFormat | null;
  saveStatusText: string;
  onSelectProfile: (id: string) => void;
  onCreateNewProfile: () => void;
  onDuplicateProfile: () => void;
  onRequestDeleteProfile: () => void;
  onChangeTheme: (theme: ProfileTheme) => void;
  onRequestReset: () => void;
  onExportImage: (format: ExportImageFormat) => void;
}

export default function WorkspaceToolbar({
  profiles,
  activeProfileId,
  profileTheme,
  isRendering,
  saveStatusText,
  onSelectProfile,
  onCreateNewProfile,
  onDuplicateProfile,
  onRequestDeleteProfile,
  onChangeTheme,
  onRequestReset,
  onExportImage,
}: WorkspaceToolbarProps) {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Multi-Profile Switcher */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0 lg:flex-initial">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 min-h-[40px] flex-1 min-w-0 sm:flex-initial">
            <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              aria-label="Pilih Profil Aktif"
              value={activeProfileId}
              onChange={(e) => {
                if (e.target.value === '__ADD_NEW__') {
                  onCreateNewProfile();
                } else {
                  onSelectProfile(e.target.value);
                }
              }}
              className="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none pr-1 w-full sm:max-w-[210px] truncate cursor-pointer"
            >
              {profiles.map((p, idx) => {
                const handle = p.profile.username ? `@${p.profile.username}` : `@profil_${idx + 1}`;
                const disp = p.profile.displayName ? ` (${p.profile.displayName})` : '';
                return (
                  <option key={p.id} value={p.id}>
                    {idx + 1}. {handle}
                    {disp}
                  </option>
                );
              })}
              <option value="__ADD_NEW__">+ Buat Profil Baru...</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onCreateNewProfile}
            className="min-h-[40px] inline-flex items-center gap-1 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            title="Buat lembar kerja profil baru"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Baru</span>
          </button>

          <button
            type="button"
            onClick={onDuplicateProfile}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 bg-white border border-slate-200 sm:border-transparent hover:bg-slate-100 rounded-xl transition-colors shrink-0"
            title="Duplikat profil aktif"
            aria-label="Duplikat profil aktif"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          {profiles.length > 1 && (
            <button
              type="button"
              onClick={onRequestDeleteProfile}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-rose-600 hover:bg-rose-50 bg-white border border-slate-200 sm:border-transparent rounded-xl transition-colors shrink-0"
              title="Hapus profil aktif"
              aria-label="Hapus profil aktif"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <span className="hidden xl:inline-flex items-center text-xs text-slate-500 pl-2 border-l border-slate-200">
            {saveStatusText}
          </span>
        </div>

        {/* Right: Desktop Controls (Mobile quick actions live in Export Sheet to keep mobile clean) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <div
            className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200"
            role="group"
            aria-label="Tema Layar Ponsel"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                profileTheme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>IG Light</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                profileTheme === 'dark'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
              <span>IG Dark</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-1.5 pl-1">
            <button
              type="button"
              disabled={isRendering !== null}
              onClick={() => onExportImage('png')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isRendering === 'png' ? 'Merender...' : 'Export PNG'}</span>
            </button>
            <button
              type="button"
              disabled={isRendering !== null}
              onClick={() => onExportImage('jpg')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5 text-slate-700" />
              <span>{isRendering === 'jpg' ? 'Merender...' : 'Export JPG'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
