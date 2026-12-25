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
  STORY_GRADIENTS,
  STORY_SOLID_COLORS,
  createSolidPlaceholderDataUrl,
  isValidImageSrc,
} from '@/lib/defaults';
import CupertinoSwitch from '@/components/CupertinoSwitch';
import PhoneAppearanceEditor from '@/components/editors/PhoneAppearanceEditor';
import EmbedHtmlEditor from '@/components/editors/EmbedHtmlEditor';

export type StoryEditorTab = 'media' | 'header' | 'appearance' | 'embed';

interface StoryEditorProps {
  profileState: IGProfileState;
  story: StoryItem;
  activeTab: StoryEditorTab;
  isGoogleConnected: boolean;
  onChangeTab: (tab: StoryEditorTab) => void;
  onUpdateStory: (patch: Partial<StoryItem>) => void;
  onUpdateFont: (fontClass: FontClass) => void;
  onUpdateTheme: (theme: ProfileTheme) => void;
  onUpdatePhone: (patch: Partial<PhoneStatusConfig>) => void;
  onTriggerUploadStoryImage: () => void;
  onOpenDrivePickerStoryImage: () => void;
  onOpenEmbedPreview: (html: string) => void;
}

export default function StoryEditor({
  profileState,
  story,
  activeTab,
  isGoogleConnected,
  onChangeTab,
  onUpdateStory,
  onUpdateFont,
  onUpdateTheme,
  onUpdatePhone,
  onTriggerUploadStoryImage,
  onOpenDrivePickerStoryImage,
  onOpenEmbedPreview,
}: StoryEditorProps) {
  const validStoryImg = isValidImageSrc(story.img)
    ? story.img
    : createSolidPlaceholderDataUrl(270, 480, '#1C1C1E');

  const handleAddOverlay = () => {
    const newOv: StoryTextOverlay = {
      id: `txt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text: 'Teks cerita baru',
      style: 'bubble_light',
      color: '#FFFFFF',
      size: 'md',
      align: 'center',
      xPercent: 50,
      yPercent: Math.min(78, 36 + story.textOverlays.length * 14),
    };
    onUpdateStory({ textOverlays: [...story.textOverlays, newOv] });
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
  };

  return (
    <div className="space-y-5">
      {/* Segmented Sub-tabs */}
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
              className={`min-h-[36px] px-2 py-1.5 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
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

      {/* TAB 1: MEDIA & TEKS */}
      {activeTab === 'media' && (
        <div className="space-y-6">
          {/* Background Source */}
          <div className="space-y-3 pb-5 border-b border-black/[0.06]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#1C1C1E]">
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
                className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-[#007AFF] hover:bg-[#0066D6] rounded-full transition-colors"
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
                {story.textOverlays.map((ov, idx) => (
                  <div
                    key={ov.id}
                    className="p-3.5 rounded-2xl bg-[#F2F2F7]/65 border border-black/[0.05] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#636366] tabular-nums">
                        Teks #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveOverlay(ov.id)}
                        className="p-1.5 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-full"
                        aria-label="Hapus teks"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={ov.text}
                      onChange={(e) => handleUpdateOverlay(ov.id, { text: e.target.value })}
                      placeholder="Tulis teks Story..."
                      className="w-full px-3 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <select
                        value={ov.style}
                        onChange={(e) =>
                          handleUpdateOverlay(ov.id, {
                            style: e.target.value as StoryTextStyle,
                          })
                        }
                        className="px-2.5 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E]"
                      >
                        <option value="bubble_light">Bubble Putih</option>
                        <option value="bubble_dark">Bubble Gelap</option>
                        <option value="accent">Bubble Biru</option>
                        <option value="clean">Tanpa Kotak</option>
                      </select>
                      <select
                        value={ov.size}
                        onChange={(e) =>
                          handleUpdateOverlay(ov.id, {
                            size: e.target.value as 'sm' | 'md' | 'lg',
                          })
                        }
                        className="px-2.5 py-2 text-xs bg-white border border-black/[0.08] rounded-xl text-[#1C1C1E]"
                      >
                        <option value="sm">Kecil</option>
                        <option value="md">Sedang</option>
                        <option value="lg">Besar</option>
                      </select>
                      <label className="flex items-center gap-1.5 text-[11px] text-[#636366]">
                        <span>Y</span>
                        <input
                          type="range"
                          min={16}
                          max={84}
                          value={ov.yPercent}
                          onChange={(e) =>
                            handleUpdateOverlay(ov.id, {
                              yPercent: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#007AFF]"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-[11px] text-[#636366]">
                        <span>X</span>
                        <input
                          type="range"
                          min={15}
                          max={85}
                          value={ov.xPercent}
                          onChange={(e) =>
                            handleUpdateOverlay(ov.id, {
                              xPercent: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#007AFF]"
                        />
                      </label>
                    </div>
                  </div>
                ))}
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

            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#F2F2F7]/75 border border-black/[0.05]">
              <span className="text-xs font-semibold text-[#1C1C1E]">
                Tampilkan Bar Navigasi OS Bawah
              </span>
              <CupertinoSwitch
                checked={story.showBottomOsBar}
                onChange={(showBottomOsBar) => onUpdateStory({ showBottomOsBar })}
                ariaLabel="Tampilkan Bar Navigasi OS Bawah"
                accentColor="blue"
              />
            </div>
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
