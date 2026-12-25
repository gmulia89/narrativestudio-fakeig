'use client';

import React from 'react';
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
  FolderOpen,
  Music2,
  Star,
  Type,
  Palette,
  UserCheck,
  Eye,
  MessageCircle,
  Code2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  RotateCcw,
  Crosshair,
} from 'lucide-react';
import type {
  FontClass,
  IGProfileState,
  PhoneStatusConfig,
  ProfileTheme,
  StoryBackgroundMode,
  StoryItem,
  StoryStickerType,
  StoryTextOverlay,
  StoryTextStyle,
  StoryViewerMode,
} from '@/types/profile';
import {
  FONT_OPTIONS,
  STORY_GRADIENTS,
  STORY_SOLID_COLORS,
  createSolidPlaceholderDataUrl,
  isValidImageSrc,
} from '@/lib/defaults';
import CupertinoSwitch from '@/components/CupertinoSwitch';
import PhoneAppearanceEditor from '@/components/editors/PhoneAppearanceEditor';
import EmbedHtmlEditor from '@/components/editors/EmbedHtmlEditor';

const TEXT_COLOR_SWATCHES = [
  '#FFFFFF',
  '#1C1C1E',
  '#007AFF',
  '#FF3B30',
  '#FF9500',
  '#34C759',
  '#AF52DE',
  '#FF2D55',
];

const BG_COLOR_SWATCHES = [
  '#000000',
  '#FFFFFF',
  '#007AFF',
  '#FF3B30',
  '#FF9500',
  '#34C759',
  '#5856D6',
  '#EC4899',
];

export type StoryEditorTab = 'media' | 'header' | 'appearance' | 'embed';

interface StoryEditorProps {
  profileState: IGProfileState;
  story: StoryItem;
  activeTab: StoryEditorTab;
  selectedOverlayId?: string | null;
  isGoogleConnected: boolean;
  onChangeTab: (tab: StoryEditorTab) => void;
  onSelectOverlay?: (id: string | null) => void;
  onUpdateStory: (patch: Partial<StoryItem>) => void;
  onUpdateFont: (fontClass: FontClass) => void;
  onUpdateTheme: (theme: ProfileTheme) => void;
  onUpdatePhone: (patch: Partial<PhoneStatusConfig>) => void;
  onTriggerUploadStoryImage: () => void;
  onOpenDrivePickerStoryImage: () => void;
  onOpenEmbedPreview: (html: string) => void;
  hideTabBar?: boolean;
}

export default function StoryEditor({
  profileState,
  story,
  activeTab,
  selectedOverlayId,
  isGoogleConnected,
  onChangeTab,
  onSelectOverlay,
  onUpdateStory,
  onUpdateFont,
  onUpdateTheme,
  onUpdatePhone,
  onTriggerUploadStoryImage,
  onOpenDrivePickerStoryImage,
  onOpenEmbedPreview,
  hideTabBar = false,
}: StoryEditorProps) {
  const validStoryImg = isValidImageSrc(story.img)
    ? story.img
    : createSolidPlaceholderDataUrl(270, 480, '#1C1C1E');

  const handleAddOverlay = () => {
    const newOv: StoryTextOverlay = {
      id: `txt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text: 'Teks cerita baru',
      style: 'bubble_light',
      color: '#1C1C1E',
      bgColor: '#FFFFFF',
      bgOpacity: 95,
      fontClass: '',
      size: 'md',
      fontSizePx: 14,
      align: 'center',
      rotationDeg: 0,
      xPercent: 50,
      yPercent: Math.min(78, 36 + story.textOverlays.length * 14),
    };
    onUpdateStory({ textOverlays: [...story.textOverlays, newOv] });
    onSelectOverlay?.(newOv.id);
  };

  const handleUpdateOverlay = (id: string, patch: Partial<StoryTextOverlay>) => {
    onUpdateStory({
      textOverlays: story.textOverlays.map((ov) =>
        ov.id === id ? { ...ov, ...patch } : ov
      ),
    });
  };

  const handleRemoveOverlay = (id: string) => {
    onUpdateStory({
      textOverlays: story.textOverlays.filter((ov) => ov.id !== id),
    });
    if (selectedOverlayId === id) {
      onSelectOverlay?.(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Segmented Sub-tabs (hidden when unified top underline tab bar is rendered by parent) */}
      {!hideTabBar && (
        <div
          className="grid grid-cols-2 sm:grid-cols-4 bg-[#767680]/[0.12] p-[3px] rounded-[11px] gap-0.5"
          role="tablist"
          aria-label="Tab Editor Story"
        >
          {(
            [
              { id: 'media', label: 'Media & Teks', icon: ImageIcon },
              { id: 'header', label: 'Header & Interaksi', icon: UserCheck },
              { id: 'appearance', label: 'Tampilan & OS', icon: Palette },
              { id: 'embed', label: 'Embed HTML', icon: Code2 },
            ] as {
              id: StoryEditorTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`min-h-[36px] px-2 py-1.5 rounded-[8px] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                    : 'text-[#636366] hover:text-[#1C1C1E]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#007AFF]' : ''}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: MEDIA & TEKS */}
      {activeTab === 'media' && (
        <div className="space-y-6">
          {/* Background Source */}
          <div className="space-y-3 pb-5 border-b border-black/[0.06]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[13px] font-semibold text-[#1C1C1E]">
                Latar Story (9:16)
              </label>
              <div className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px]">
                {(
                  [
                    { id: 'image', label: 'Foto' },
                    { id: 'gradient', label: 'Gradien' },
                    { id: 'solid', label: 'Warna' },
                  ] as { id: StoryBackgroundMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUpdateStory({ backgroundMode: m.id })}
                    className={`min-h-[30px] px-3 py-1 rounded-[8px] text-xs font-semibold transition-all ${
                      story.backgroundMode === m.id
                        ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                        : 'text-[#636366]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {story.backgroundMode === 'image' && (
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={validStoryImg}
                  alt="Cover Story"
                  referrerPolicy="no-referrer"
                  className="w-14 aspect-[9/16] rounded-xl object-cover border border-black/[0.1] bg-black shrink-0"
                />
                <div className="flex-1 space-y-2 min-w-0">
                  <p className="text-xs text-[#3C3C43]">
                    Foto otomatis dipotong rasio <strong>9:16</strong> dan disimpan WebP ke Drive/Stories.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onTriggerUploadStoryImage}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-xl transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Foto 9:16</span>
                    </button>
                    {isGoogleConnected && (
                      <button
                        type="button"
                        onClick={onOpenDrivePickerStoryImage}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#007AFF] bg-[#007AFF]/10 hover:bg-[#007AFF]/15 rounded-xl transition-colors"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Dari Drive</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {story.backgroundMode === 'gradient' && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {STORY_GRADIENTS.map((g) => {
                  const selected = story.backgroundValue === g.css;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onUpdateStory({ backgroundValue: g.css })}
                      style={{ background: g.css }}
                      title={g.label}
                      className={`h-14 rounded-xl transition-all ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-[#007AFF] scale-[0.98]'
                          : 'opacity-90 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            )}

            {story.backgroundMode === 'solid' && (
              <div className="flex flex-wrap items-center gap-2">
                {STORY_SOLID_COLORS.map((hex) => {
                  const selected =
                    story.backgroundValue.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdateStory({ backgroundValue: hex })}
                      style={{ backgroundColor: hex }}
                      aria-label={`Warna ${hex}`}
                      className={`w-9 h-9 rounded-full border border-black/10 transition-transform ${
                        selected ? 'ring-2 ring-offset-2 ring-[#007AFF] scale-95' : ''
                      }`}
                    />
                  );
                })}
                <input
                  type="color"
                  value={
                    story.backgroundValue.startsWith('#')
                      ? story.backgroundValue
                      : '#1C1C1E'
                  }
                  onChange={(e) => onUpdateStory({ backgroundValue: e.target.value })}
                  className="w-9 h-9 rounded-full border border-black/10 cursor-pointer bg-white p-0.5"
                  aria-label="Pilih warna kustom"
                />
              </div>
            )}
          </div>

          {/* Text Overlays */}
          <div className="space-y-3 pb-5 border-b border-black/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1E]">
                <Type className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>Teks di Layar Story ({story.textOverlays.length})</span>
              </div>
              <button
                type="button"
                onClick={handleAddOverlay}
                className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Teks</span>
              </button>
            </div>

            {story.textOverlays.length === 0 ? (
              <p className="text-xs text-[#636366] py-3 px-3.5 rounded-2xl bg-[#F2F2F7]/65 text-center">
                Belum ada teks overlay. Tekan Tambah Teks untuk menulis narasi di atas Story.
              </p>
            ) : (
              <div className="space-y-3">
                <p className="text-[11px] text-[#8E8E93] leading-snug">
                  Tip: Seret langsung teks di layar pratinjau untuk peletakan bebas dengan garis bantu tengah (snap).
                </p>

                {story.textOverlays.map((ov, idx) => {
                  const isSelected = selectedOverlayId === ov.id;
                  const sizePx =
                    typeof ov.fontSizePx === 'number' && ov.fontSizePx > 0
                      ? ov.fontSizePx
                      : ov.size === 'sm'
                      ? 12
                      : ov.size === 'lg'
                      ? 18
                      : 14;
                  const rotationDeg = typeof ov.rotationDeg === 'number' ? ov.rotationDeg : 0;
                  const bgOpacity = typeof ov.bgOpacity === 'number' ? ov.bgOpacity : 85;
                  const bgColor = ov.bgColor || '#000000';
                  const textColor = ov.color || (ov.style === 'bubble_light' ? '#1C1C1E' : '#FFFFFF');

                  const handleStyleChange = (nextStyle: StoryTextStyle) => {
                    const patch: Partial<StoryTextOverlay> = { style: nextStyle };
                    if (nextStyle === 'bubble_light' && textColor.toUpperCase() === '#FFFFFF') {
                      patch.color = '#1C1C1E';
                    } else if (
                      (nextStyle === 'bubble_dark' ||
                        nextStyle === 'accent' ||
                        nextStyle === 'clean') &&
                      textColor.toUpperCase() === '#1C1C1E'
                    ) {
                      patch.color = '#FFFFFF';
                    }
                    if (nextStyle === 'custom') {
                      patch.bgColor = ov.bgColor || '#000000';
                      patch.bgOpacity = typeof ov.bgOpacity === 'number' ? ov.bgOpacity : 85;
                    }
                    handleUpdateOverlay(ov.id, patch);
                  };

                  return (
                    <div
                      key={ov.id}
                      onClick={() => onSelectOverlay?.(ov.id)}
                      className={`p-3.5 rounded-2xl border space-y-3 transition-all ${
                        isSelected
                          ? 'bg-[#007AFF]/[0.05] border-[#007AFF]/50 shadow-[0_1px_6px_rgba(0,122,255,0.08)]'
                          : 'bg-[#F2F2F7]/65 border-black/[0.05]'
                      }`}
                    >
                      {/* Header Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-semibold tabular-nums ${
                            isSelected ? 'text-[#007AFF]' : 'text-[#636366]'
                          }`}
                        >
                          Teks #{idx + 1}
                          {isSelected ? ' · Aktif' : ''}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateOverlay(ov.id, { xPercent: 50, yPercent: 50 });
                            }}
                            title="Pusatkan teks di tengah Story"
                            className="min-h-[28px] inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-black/[0.08] text-[10.5px] font-semibold text-[#3C3C43] hover:text-[#007AFF] hover:border-[#007AFF]/40 cursor-pointer"
                          >
                            <Crosshair className="w-3 h-3" />
                            <span>Pusatkan</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveOverlay(ov.id);
                            }}
                            className="p-1.5 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-full cursor-pointer"
                            aria-label="Hapus teks"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Text Content */}
                      <textarea
                        rows={2}
                        value={ov.text}
                        onChange={(e) => handleUpdateOverlay(ov.id, { text: e.target.value })}
                        placeholder="Tulis teks Story..."
                        className="w-full px-3 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                      />

                      {/* Row 1: Style Latar & Font */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[10.5px] font-semibold text-[#636366] mb-1">
                            Gaya Latar
                          </label>
                          <select
                            value={ov.style}
                            onChange={(e) =>
                              handleStyleChange(e.target.value as StoryTextStyle)
                            }
                            className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                          >
                            <option value="bubble_light">Bubble Putih</option>
                            <option value="bubble_dark">Bubble Gelap</option>
                            <option value="accent">Bubble Biru</option>
                            <option value="custom">Warna Latar Kustom</option>
                            <option value="clean">Tanpa Kotak</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10.5px] font-semibold text-[#636366] mb-1">
                            Font Teks
                          </label>
                          <select
                            value={ov.fontClass || ''}
                            onChange={(e) =>
                              handleUpdateOverlay(ov.id, {
                                fontClass: e.target.value as FontClass | '',
                              })
                            }
                            className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                          >
                            <option value="">Ikuti Font Story</option>
                            {FONT_OPTIONS.map((f) => (
                              <option key={f.value} value={f.value}>
                                {f.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Custom Background Controls */}
                      {ov.style === 'custom' && (
                        <div className="p-2.5 rounded-xl bg-white border border-black/[0.06] space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10.5px] font-semibold text-[#636366]">
                              Warna Latar
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {BG_COLOR_SWATCHES.map((hex) => {
                                const active = bgColor.toLowerCase() === hex.toLowerCase();
                                return (
                                  <button
                                    key={hex}
                                    type="button"
                                    onClick={() => handleUpdateOverlay(ov.id, { bgColor: hex })}
                                    style={{ backgroundColor: hex }}
                                    aria-label={`Latar ${hex}`}
                                    className={`w-5 h-5 rounded-full border border-black/15 cursor-pointer ${
                                      active ? 'ring-2 ring-offset-1 ring-[#007AFF]' : ''
                                    }`}
                                  />
                                );
                              })}
                              <input
                                type="color"
                                value={bgColor.startsWith('#') ? bgColor : '#000000'}
                                onChange={(e) =>
                                  handleUpdateOverlay(ov.id, { bgColor: e.target.value })
                                }
                                aria-label="Warna latar kustom"
                                className="w-6 h-6 rounded-full border border-black/15 cursor-pointer bg-white p-0.5"
                              />
                            </div>
                          </div>
                          <label className="flex items-center gap-2 text-[10.5px] text-[#636366]">
                            <span className="w-16 shrink-0 font-medium">Opasitas</span>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={bgOpacity}
                              onChange={(e) =>
                                handleUpdateOverlay(ov.id, {
                                  bgOpacity: Number(e.target.value),
                                })
                              }
                              className="flex-1 accent-[#007AFF]"
                            />
                            <span className="w-9 text-right font-mono tabular-nums text-[#1C1C1E]">
                              {bgOpacity}%
                            </span>
                          </label>
                        </div>
                      )}

                      {/* Row 2: Warna Teks & Align */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="space-y-1">
                          <span className="block text-[10.5px] font-semibold text-[#636366]">
                            Warna Teks
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {TEXT_COLOR_SWATCHES.map((hex) => {
                              const active = textColor.toLowerCase() === hex.toLowerCase();
                              return (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() => handleUpdateOverlay(ov.id, { color: hex })}
                                  style={{ backgroundColor: hex }}
                                  aria-label={`Warna teks ${hex}`}
                                  className={`w-6 h-6 rounded-full border border-black/15 cursor-pointer ${
                                    active ? 'ring-2 ring-offset-1 ring-[#007AFF]' : ''
                                  }`}
                                />
                              );
                            })}
                            <input
                              type="color"
                              value={textColor.startsWith('#') ? textColor : '#FFFFFF'}
                              onChange={(e) =>
                                handleUpdateOverlay(ov.id, { color: e.target.value })
                              }
                              aria-label="Warna teks kustom"
                              className="w-6 h-6 rounded-full border border-black/15 cursor-pointer bg-white p-0.5"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-[10.5px] font-semibold text-[#636366]">
                            Perataan
                          </span>
                          <div className="flex items-center bg-white border border-black/[0.08] p-[2px] rounded-lg">
                            {(
                              [
                                { id: 'left', icon: AlignLeft, label: 'Rata kiri' },
                                { id: 'center', icon: AlignCenter, label: 'Rata tengah' },
                                { id: 'right', icon: AlignRight, label: 'Rata kanan' },
                              ] as const
                            ).map((a) => {
                              const Icon = a.icon;
                              const active = (ov.align || 'center') === a.id;
                              return (
                                <button
                                  key={a.id}
                                  type="button"
                                  onClick={() => handleUpdateOverlay(ov.id, { align: a.id })}
                                  aria-label={a.label}
                                  title={a.label}
                                  className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#007AFF] text-white'
                                      : 'text-[#636366] hover:text-[#1C1C1E]'
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Row 3: Ukuran Teks & Rotasi */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10.5px]">
                            <span className="font-semibold text-[#636366]">Ukuran</span>
                            <div className="flex items-center gap-1">
                              {[
                                { label: 'S', px: 12 },
                                { label: 'M', px: 16 },
                                { label: 'L', px: 22 },
                                { label: 'XL', px: 28 },
                              ].map((p) => (
                                <button
                                  key={p.label}
                                  type="button"
                                  onClick={() =>
                                    handleUpdateOverlay(ov.id, {
                                      fontSizePx: p.px,
                                      size: p.px <= 13 ? 'sm' : p.px >= 20 ? 'lg' : 'md',
                                    })
                                  }
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                                    sizePx === p.px
                                      ? 'bg-[#007AFF] text-white'
                                      : 'bg-white text-[#636366] border border-black/[0.06]'
                                  }`}
                                >
                                  {p.label}
                                </button>
                              ))}
                              <span className="ml-1 font-mono tabular-nums text-[#1C1C1E]">
                                {sizePx}px
                              </span>
                            </div>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={42}
                            value={sizePx}
                            onChange={(e) => {
                              const nextPx = Number(e.target.value);
                              handleUpdateOverlay(ov.id, {
                                fontSizePx: nextPx,
                                size: nextPx <= 13 ? 'sm' : nextPx >= 20 ? 'lg' : 'md',
                              });
                            }}
                            className="w-full accent-[#007AFF]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10.5px]">
                            <span className="font-semibold text-[#636366]">Rotasi</span>
                            <div className="flex items-center gap-1.5">
                              {rotationDeg !== 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateOverlay(ov.id, { rotationDeg: 0 })
                                  }
                                  title="Reset rotasi 0°"
                                  className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#007AFF] cursor-pointer"
                                >
                                  <RotateCcw className="w-2.5 h-2.5" />
                                  <span>0°</span>
                                </button>
                              )}
                              <span className="font-mono tabular-nums text-[#1C1C1E]">
                                {rotationDeg}°
                              </span>
                            </div>
                          </div>
                          <input
                            type="range"
                            min={-45}
                            max={45}
                            value={rotationDeg}
                            onChange={(e) =>
                              handleUpdateOverlay(ov.id, {
                                rotationDeg: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#007AFF]"
                          />
                        </div>
                      </div>

                      {/* Row 4: Fine-tune Position X / Y */}
                      <div className="grid grid-cols-2 gap-3 pt-1 border-t border-black/[0.05]">
                        <label className="flex items-center gap-1.5 text-[10.5px] text-[#636366]">
                          <span className="font-semibold w-3">X</span>
                          <input
                            type="range"
                            min={6}
                            max={94}
                            step={0.5}
                            value={ov.xPercent}
                            onChange={(e) =>
                              handleUpdateOverlay(ov.id, {
                                xPercent: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#007AFF]"
                          />
                          <span className="font-mono tabular-nums w-8 text-right text-[#1C1C1E]">
                            {Math.round(ov.xPercent)}%
                          </span>
                        </label>
                        <label className="flex items-center gap-1.5 text-[10.5px] text-[#636366]">
                          <span className="font-semibold w-3">Y</span>
                          <input
                            type="range"
                            min={6}
                            max={94}
                            step={0.5}
                            value={ov.yPercent}
                            onChange={(e) =>
                              handleUpdateOverlay(ov.id, {
                                yPercent: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#007AFF]"
                          />
                          <span className="font-mono tabular-nums w-8 text-right text-[#1C1C1E]">
                            {Math.round(ov.yPercent)}%
                          </span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sticker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Stiker Interaktif
              </label>
              <select
                value={story.stickerType}
                onChange={(e) =>
                  onUpdateStory({ stickerType: e.target.value as StoryStickerType })
                }
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
              >
                <option value="none">Tanpa Stiker</option>
                <option value="location">Lokasi</option>
                <option value="mention">Mention (@)</option>
                <option value="hashtag">Hashtag (#)</option>
                <option value="time">Jam / Waktu</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Teks Stiker
              </label>
              <input
                type="text"
                disabled={story.stickerType === 'none'}
                value={story.stickerText}
                onChange={(e) => onUpdateStory({ stickerText: e.target.value })}
                placeholder="BANDUNG, ID"
                className="w-full px-3.5 py-2.5 text-xs bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] disabled:opacity-45 focus:bg-white focus:outline-none focus:border-[#007AFF]"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HEADER & INTERAKSI */}
      {activeTab === 'header' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pb-5 border-b border-black/[0.06]">
            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Label Proyek Story
              </label>
              <input
                type="text"
                value={story.label}
                onChange={(e) => onUpdateStory({ label: e.target.value })}
                placeholder="Story 1 · Braga"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Waktu Unggah
              </label>
              <input
                type="text"
                value={story.timeAgo}
                onChange={(e) => onUpdateStory({ timeAgo: e.target.value })}
                placeholder="2j"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Total Segmen Progress
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={story.progressTotal}
                onChange={(e) =>
                  onUpdateStory({
                    progressTotal: Math.max(1, Math.min(8, Number(e.target.value) || 1)),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                Posisi Segmen Aktif
              </label>
              <input
                type="number"
                min={1}
                max={story.progressTotal}
                value={story.progressIndex}
                onChange={(e) =>
                  onUpdateStory({
                    progressIndex: Math.max(
                      1,
                      Math.min(story.progressTotal, Number(e.target.value) || 1)
                    ),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF]"
              />
            </div>
          </div>

          {/* Close Friends & Music */}
          <div className="space-y-3 pb-5 border-b border-black/[0.06]">
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
              <span className="text-xs font-semibold text-[#1C1C1E] inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#34C759]" />
                Mode Close Friends (Hijau)
              </span>
              <CupertinoSwitch
                checked={story.isCloseFriends}
                onChange={(isCloseFriends) => onUpdateStory({ isCloseFriends })}
                ariaLabel="Mode Close Friends"
                accentColor="green"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#1C1C1E] inline-flex items-center gap-1.5">
                  <Music2 className="w-4 h-4 text-[#007AFF]" />
                  Tampilkan Lagu / Musik
                </span>
                <CupertinoSwitch
                  checked={story.showMusic}
                  onChange={(showMusic) => onUpdateStory({ showMusic })}
                  ariaLabel="Tampilkan Musik di Story"
                  accentColor="blue"
                />
              </div>
              {story.showMusic && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={story.musicTitle}
                    onChange={(e) => onUpdateStory({ musicTitle: e.target.value })}
                    placeholder="Judul lagu"
                    className="px-3 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E]"
                  />
                  <input
                    type="text"
                    value={story.musicArtist}
                    onChange={(e) => onUpdateStory({ musicArtist: e.target.value })}
                    placeholder="Nama artis"
                    className="px-3 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar Mode: Viewer vs Owner */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#1C1C1E]">
                Tampilan Bilah Bawah
              </label>
              <div className="flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[11px]">
                {(
                  [
                    { id: 'viewer', label: 'Penonton (Reply)', icon: MessageCircle },
                    { id: 'owner', label: 'Pemilik (Views)', icon: Eye },
                  ] as {
                    id: StoryViewerMode;
                    label: string;
                    icon: React.ComponentType<{ className?: string }>;
                  }[]
                ).map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateStory({ viewerMode: m.id })}
                      className={`min-h-[32px] px-3 py-1 rounded-[8px] text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                        story.viewerMode === m.id
                          ? 'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                          : 'text-[#636366]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {story.viewerMode === 'owner' ? (
              <div>
                <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                  Jumlah Tayangan (Views)
                </label>
                <input
                  type="text"
                  value={story.viewsCount}
                  onChange={(e) => onUpdateStory({ viewsCount: e.target.value })}
                  placeholder="248"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] tabular-nums focus:bg-white focus:outline-none focus:border-[#007AFF]"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3C3C43] mb-1.5">
                    Teks Kolom Balasan
                  </label>
                  <input
                    type="text"
                    value={story.replyPlaceholder}
                    onChange={(e) => onUpdateStory({ replyPlaceholder: e.target.value })}
                    placeholder="Kirim pesan..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F2F2F7]/75 border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF]"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
                  <span className="text-xs font-semibold text-[#1C1C1E]">
                    Tanda Sudah Disukai (Love Merah)
                  </span>
                  <CupertinoSwitch
                    checked={story.isLiked}
                    onChange={(isLiked) => onUpdateStory({ isLiked })}
                    ariaLabel="Story Disukai"
                    accentColor="rose"
                  />
                </div>
              </div>
            )}

            {profileState.phone.osStyle === 'none' ? (
              <div className="px-3.5 py-2.5 rounded-2xl bg-[#007AFF]/[0.07] border border-[#007AFF]/15 text-[12.5px] text-[#0055B3] leading-snug">
                Mode <strong>Tanpa Status Bar</strong> aktif pada tab Tampilan &amp; OS — Bar Navigasi OS Bawah ikut disembunyikan otomatis.
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
                <span className="text-[13px] font-semibold text-[#1C1C1E]">
                  Tampilkan Bar Navigasi OS Bawah
                </span>
                <CupertinoSwitch
                  checked={story.showBottomOsBar}
                  onChange={(showBottomOsBar) => onUpdateStory({ showBottomOsBar })}
                  ariaLabel="Tampilkan Bar Navigasi OS Bawah"
                  accentColor="blue"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TAMPILAN & OS */}
      {activeTab === 'appearance' && (
        <PhoneAppearanceEditor
          profileState={profileState}
          onUpdateFont={onUpdateFont}
          onUpdateTheme={onUpdateTheme}
          onUpdatePhone={onUpdatePhone}
        />
      )}

      {/* TAB 4: EMBED HTML */}
      {activeTab === 'embed' && (
        <EmbedHtmlEditor
          studioMode="story"
          profileState={profileState}
          activeStory={story}
          onOpenPreview={onOpenEmbedPreview}
        />
      )}
    </div>
  );
}
