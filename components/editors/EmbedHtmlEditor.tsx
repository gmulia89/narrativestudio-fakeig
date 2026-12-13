'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Download, Eye, Check } from 'lucide-react';
import type { IGProfileState, PreviewTab } from '@/types/profile';
import { buildStandaloneHtmlString, type EmbedBuildOptions } from '@/lib/embed-builder';
import InfoTooltip from '@/components/InfoTooltip';

interface EmbedHtmlEditorProps {
  profileState: IGProfileState;
  onOpenPreview: (htmlCode: string) => void;
}

export default function EmbedHtmlEditor({
  profileState,
  onOpenPreview,
}: EmbedHtmlEditorProps) {
  const [options, setOptions] = useState<EmbedBuildOptions>({
    frameStyle: 'phone',
    heightMode: '720',
    defaultTab: 'feeds',
  });
  const [copied, setCopied] = useState(false);

  const embedCode = useMemo(
    () => buildStandaloneHtmlString(profileState, options),
    [profileState, options]
  );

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
    const fileName = `ig_embed_${cleanHandle}.html`;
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

  return (
    <div className="space-y-5">
      {/* Options Header */}
      <div className="space-y-3.5 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Widget Embed Google Sites / Blog
            </h3>
            <InfoTooltip text="Cara pasang: 1) Salin kode HTML → 2) Di Google Sites pilih Insert > Embed → 3) Pilih tab Embed code & tempel → 4) Klik Next lalu Insert." />
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            ~{codeSizeKb.toLocaleString('id-ID')} KB
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
              className="w-full px-3 py-2.5 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="phone">Bingkai Ponsel Lengkap</option>
              <option value="card">Kartu Bersih (Tanpa Bezel)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
              className="w-full px-3 py-2.5 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="auto">Otomatis</option>
              <option value="720">720px (Scroll)</option>
              <option value="790">790px (Penuh)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
              className="w-full px-3 py-2.5 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="feeds">Tab Feeds</option>
              <option value="reels">Tab Reels</option>
              <option value="tagged">Tab Tagged</option>
            </select>
          </div>
        </div>
      </div>

      {/* Actions & Code Output */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Disalin' : 'Copy HTML'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .HTML</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenPreview(embedCode)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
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
          className="w-full p-3.5 font-mono text-[11px] bg-slate-900 text-slate-200 rounded-xl border border-slate-800 leading-relaxed focus:outline-none"
        />
      </div>
    </div>
  );
}
