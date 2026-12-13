'use client';

import React from 'react';
import { SlidersHorizontal, Smartphone, Download } from 'lucide-react';

export type MobileViewMode = 'edit' | 'preview';

interface MobileBottomBarProps {
  mobileView: MobileViewMode;
  onChangeView: (view: MobileViewMode) => void;
  onOpenExportSheet: () => void;
}

export default function MobileBottomBar({
  mobileView,
  onChangeView,
  onOpenExportSheet,
}: MobileBottomBarProps) {
  return (
    <nav
      aria-label="Navigasi Mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-16 grid grid-cols-3 items-center px-2">
        <button
          type="button"
          onClick={() => onChangeView('edit')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
            mobileView === 'edit'
              ? 'text-slate-900 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <SlidersHorizontal
            className={`w-5 h-5 ${
              mobileView === 'edit' ? 'text-blue-600' : 'text-slate-400'
            }`}
          />
          <span className="text-[11px] leading-none">Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('preview')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
            mobileView === 'preview'
              ? 'text-slate-900 font-semibold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Smartphone
            className={`w-5 h-5 ${
              mobileView === 'preview' ? 'text-blue-600' : 'text-slate-400'
            }`}
          />
          <span className="text-[11px] leading-none">Preview</span>
        </button>

        <button
          type="button"
          onClick={onOpenExportSheet}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-slate-700 hover:text-slate-900 font-medium transition-colors"
        >
          <Download className="w-5 h-5 text-slate-700" />
          <span className="text-[11px] leading-none">Export</span>
        </button>
      </div>
    </nav>
  );
}
