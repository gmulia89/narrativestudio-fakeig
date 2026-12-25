'use client';

import React from 'react';
import { List, SlidersHorizontal, Smartphone, Download } from 'lucide-react';
import type { MobileViewMode } from '@/types/profile';

export type { MobileViewMode };

interface MobileBottomBarProps {
  mobileView: MobileViewMode;
  listLabel?: string;
  onChangeView: (view: MobileViewMode) => void;
  onOpenExportSheet: () => void;
}

export default function MobileBottomBar({
  mobileView,
  listLabel = 'Daftar',
  onChangeView,
  onOpenExportSheet,
}: MobileBottomBarProps) {
  return (
    <nav
      aria-label="Navigasi Mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/88 backdrop-blur-xl border-t border-black/[0.08] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-14 grid grid-cols-4 items-center px-1.5">
        <button
          type="button"
          onClick={() => onChangeView('list')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            mobileView === 'list'
              ? 'text-[#007AFF] font-semibold'
              : 'text-[#8E8E93] hover:text-[#1C1C1E]'
          }`}
        >
          <List
            className={`w-5 h-5 ${
              mobileView === 'list' ? 'text-[#007AFF]' : 'text-[#8E8E93]'
            }`}
          />
          <span className="text-[11px] leading-none">{listLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('edit')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            mobileView === 'edit'
              ? 'text-[#007AFF] font-semibold'
              : 'text-[#8E8E93] hover:text-[#1C1C1E]'
          }`}
        >
          <SlidersHorizontal
            className={`w-5 h-5 ${
              mobileView === 'edit' ? 'text-[#007AFF]' : 'text-[#8E8E93]'
            }`}
          />
          <span className="text-[11px] leading-none">Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('preview')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            mobileView === 'preview'
              ? 'text-[#007AFF] font-semibold'
              : 'text-[#8E8E93] hover:text-[#1C1C1E]'
          }`}
        >
          <Smartphone
            className={`w-5 h-5 ${
              mobileView === 'preview' ? 'text-[#007AFF]' : 'text-[#8E8E93]'
            }`}
          />
          <span className="text-[11px] leading-none">Preview</span>
        </button>

        <button
          type="button"
          onClick={onOpenExportSheet}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[#1C1C1E] hover:text-[#007AFF] font-medium transition-colors cursor-pointer"
        >
          <Download className="w-5 h-5 text-[#007AFF]" />
          <span className="text-[11px] leading-none">Export</span>
        </button>
      </div>
    </nav>
  );
}
