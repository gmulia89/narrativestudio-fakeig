'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Download, Eye, Check } from 'lucide-react';
import type {
  ContentItem,
  IGProfileState,
  PreviewTab,
  StoryItem,
  StudioMode,
} from '@/types/profile';
import {
  buildStandaloneHtmlString,
  buildStandalonePostHtmlString,
  buildStandaloneStoryHtmlString,
  type EmbedBuildOptions,
} from '@/lib/embed-builder';
import InfoTooltip from '@/components/InfoTooltip';

interface EmbedHtmlEditorProps {
  studioMode: StudioMode;
  profileState: IGProfileState;
  activeContent?: ContentItem;
  activeStory?: StoryItem;
  onOpenPreview: (htmlCode: string) => void;
}

export default function EmbedHtmlEditor({
  studioMode,
  profileState,
  activeContent,
  activeStory,
  onOpenPreview,
}: EmbedHtmlEditorProps) {
  const [options, setOptions] = useState<EmbedBuildOptions>({
    frameStyle: 'phone',
    heightMode: '720',
    defaultTab: 'feeds',
  });
  const [copied, setCopied] = useState(false);

  const embedCode = useMemo(() => {
    if (studioMode === 'content' && activeContent) {
      return buildStandalonePostHtmlString(profileState, activeContent, {
        frameStyle: options.frameStyle,
      });
    }
    if (studioMode === 'story' && activeStory) {
      return buildStandaloneStoryHtmlString(profileState, activeStory, {
        frameStyle: options.frameStyle,
      });
    }
    return buildStandaloneHtmlString(profileState, options);
  }, [studioMode, profileState, activeContent, activeStory, options]);

  const codeSizeKb = useMemo(
    () => Math.round(new Blob([embedCode]).size / 1024),
    [embedCode]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadHtml = () => {
    const cleanHandle = (profileState.profile.username || 'narrative')
      .replace(/[^a-z0-9]/gi, '_')
      .toLowerCase();
    const prefix =
      studioMode === 'content'
        ? 'ig_content_embed'
        : studioMode === 'story'
        ? 'ig_story_embed'
        : 'ig_profile_embed';
    const fileName = `${prefix}_${cleanHandle}.html`;
    const blob = new Blob([embedCode], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const isProfileEmbed = studioMode === 'profile_view' || studioMode === 'profiles';

  return (
    <div className="space-y-5">
      <div className="space-y-3.5 pb-4 border-b border-black/[0.06]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-[#1C1C1E]">
              Widget Embed Google Sites / Blog
            </h3>
            <InfoTooltip text="Cara pasang: 1) Salin kode HTML → 2) Di Google Sites pilih Insert > Embed → 3) Pilih tab Embed code & tempel → 4) Klik Next lalu Insert." />
          </div>
          <span className="font-mono text-xs text-[#8E8E93] tabular-nums">
            ~{codeSizeKb.toLocaleString('id-ID')} KB
          </span>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 ${
            isProfileEmbed ? 'sm:grid-cols-3' : 'sm:grid-cols-1'
          }`}
        >
          <div>
            <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
              Gaya Bingkai
            </label>
            <select
              value={options.frameStyle}
              onChange={(e) =>
                setOptions((prev) => ({
                  ...prev,
                  frameStyle: e.target.value as 'phone' | 'card',
                }))
              }
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] transition-colors"
            >
              <option value="phone">Bingkai Ponsel Lengkap</option>
              <option value="card">Kartu Bersih (Tanpa Bezel)</option>
            </select>
          </div>

          {isProfileEmbed && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                  Tinggi Widget
                </label>
                <select
                  value={options.heightMode}
                  onChange={(e) =>
                    setOptions((prev) => ({
                      ...prev,
                      heightMode: e.target.value as 'auto' | '720' | '790',
                    }))
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] transition-colors"
                >
                  <option value="auto">Otomatis</option>
                  <option value="720">720px (Scroll)</option>
                  <option value="790">790px (Penuh)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                  Tab Awal
                </label>
                <select
                  value={options.defaultTab}
                  onChange={(e) =>
                    setOptions((prev) => ({
                      ...prev,
                      defaultTab: e.target.value as PreviewTab,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] transition-colors"
                >
                  <option value="feeds">Tab Feeds</option>
                  <option value="reels">Tab Reels</option>
                  <option value="tagged">Tab Tagged</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Disalin' : 'Copy HTML'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] bg-[#F2F2F7] hover:bg-[#E5E5EA] rounded-full transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .HTML</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenPreview(embedCode)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-full transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Uji Interaktif</span>
          </button>
        </div>

        <textarea
          readOnly
          rows={8}
          value={embedCode}
          onClick={(e) => e.currentTarget.select()}
          className="w-full p-3.5 font-mono text-[11px] bg-[#1C1C1E] text-[#F2F2F7] rounded-2xl border border-black/15 leading-relaxed focus:outline-none"
        />
      </div>
    </div>
  );
}
