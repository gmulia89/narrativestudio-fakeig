'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Copy,
  Trash2,
  BadgeCheck,
  GripVertical,
  Star,
  LayoutGrid,
  Film,
  UserSquare2,
  Layers,
  Clock,
  Users,
  X,
} from 'lucide-react';
import type {
  ContentKind,
  IGProfileState,
  StudioMode,
} from '@/types/profile';
import {
  MAX_MEDIA_ITEMS,
  MAX_STORY_ITEMS,
  createSolidPlaceholderDataUrl,
  getContentCoverImage,
  getContentsByKind,
  isValidImageSrc,
} from '@/lib/defaults';
import { usePointerReorder } from '@/lib/usePointerReorder';

export type ContentFilterKind = 'all' | ContentKind;

interface StudioSidebarProps {
  studioMode: StudioMode;
  profiles: IGProfileState[];
  activeProfile: IGProfileState;
  activeContentId: string;
  activeStoryId: string;
  contentFilter: ContentFilterKind;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: () => void;
  onDuplicateProfile: (profileId: string) => void;
  onRequestDeleteProfile: (profileId: string) => void;
  onChangeContentFilter: (filter: ContentFilterKind) => void;
  onSelectContent: (contentId: string) => void;
  onCreateContent: (kind: ContentKind) => void;
  onDuplicateContent: (contentId: string) => void;
  onDeleteContent: (contentId: string) => void;
  onReorderFeeds: (fromIndex: number, toIndex: number) => void;
  onSelectStory: (storyId: string) => void;
  onCreateStory: () => void;
  onDuplicateStory: (storyId: string) => void;
  onDeleteStory: (storyId: string) => void;
  onAfterSelectMobile?: () => void;
}

export default function StudioSidebar({
  studioMode,
  profiles,
  activeProfile,
  activeContentId,
  activeStoryId,
  contentFilter,
  onSelectProfile,
  onCreateProfile,
  onDuplicateProfile,
  onRequestDeleteProfile,
  onChangeContentFilter,
  onSelectContent,
  onCreateContent,
  onDuplicateContent,
  onDeleteContent,
  onReorderFeeds,
  onSelectStory,
  onCreateStory,
  onDuplicateStory,
  onDeleteStory,
  onAfterSelectMobile,
}: StudioSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const filteredProfiles = useMemo(() => {
    if (!q) return profiles;
    return profiles.filter((p) => {
      const handle = (p.profile.username || '').toLowerCase();
      const name = (p.profile.displayName || '').toLowerCase();
      return handle.includes(q) || name.includes(q);
    });
  }, [profiles, q]);

  const feedCount = useMemo(
    () => getContentsByKind(activeProfile, 'feed').length,
    [activeProfile]
  );
  const reelCount = useMemo(
    () => getContentsByKind(activeProfile, 'reel').length,
    [activeProfile]
  );
  const taggedCount = useMemo(
    () => getContentsByKind(activeProfile, 'tagged').length,
    [activeProfile]
  );

  const filteredContents = useMemo(() => {
    return activeProfile.contents.filter((c) => {
      if (contentFilter !== 'all' && c.kind !== contentFilter) return false;
      if (!q) return true;
      return (
        c.caption.toLowerCase().includes(q) ||
        c.kind.toLowerCase().includes(q) ||
        (c.postDateText || '').toLowerCase().includes(q)
      );
    });
  }, [activeProfile.contents, contentFilter, q]);

  const canReorderSidebarFeeds =
    studioMode === 'content' &&
    contentFilter === 'feed' &&
    !q &&
    filteredContents.length > 1;

  const { dragIndex, hoverIndex, startDrag } = usePointerReorder({
    groupId: 'sidebar-feeds',
    enabled: canReorderSidebarFeeds,
    onReorder: onReorderFeeds,
  });

  const filteredStories = useMemo(() => {
    if (!q) return activeProfile.stories;
    return activeProfile.stories.filter((s) => {
      const overlayText = s.textOverlays.map((o) => o.text).join(' ').toLowerCase();
      return (
        s.label.toLowerCase().includes(q) ||
        s.musicTitle.toLowerCase().includes(q) ||
        overlayText.includes(q)
      );
    });
  }, [activeProfile.stories, q]);

  const isProfileListMode =
    studioMode === 'profiles' || studioMode === 'profile_view';
  const isContentListMode =
    studioMode === 'content' || studioMode === 'comment';

  const headerTitle = isProfileListMode
    ? 'Daftar Profile'
    : isContentListMode
    ? 'Daftar Konten'
    : 'Daftar Story';

  const headerCount = isProfileListMode
    ? `${profiles.length}`
    : isContentListMode
    ? `${activeProfile.contents.length}`
    : `${activeProfile.stories.length}`;

  const handleNewClick = () => {
    if (isProfileListMode) {
      onCreateProfile();
    } else if (isContentListMode) {
      const targetKind: ContentKind =
        contentFilter === 'all' ? 'feed' : contentFilter;
      onCreateContent(targetKind);
    } else {
      onCreateStory();
    }
  };

  const canAddContent =
    contentFilter === 'all'
      ? feedCount < MAX_MEDIA_ITEMS ||
        reelCount < MAX_MEDIA_ITEMS ||
        taggedCount < MAX_MEDIA_ITEMS
      : getContentsByKind(activeProfile, contentFilter).length < MAX_MEDIA_ITEMS;

  const canAddStory = activeProfile.stories.length < MAX_STORY_ITEMS;

  return (
    <aside
      aria-label={headerTitle}
      className="bg-white/95 rounded-[24px] border border-black/[0.06] shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex flex-col overflow-hidden lg:sticky lg:top-[116px] lg:max-h-[calc(100dvh-136px)]"
    >
      {/* Top Header */}
      <div className="px-4 pt-4 pb-3 border-b border-black/[0.06] space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm font-semibold text-[#1C1C1E] truncate">
              {headerTitle}
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-[#F2F2F7] text-[11px] font-semibold text-[#636366] tabular-nums shrink-0">
              {headerCount}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNewClick}
            disabled={
              (isContentListMode && !canAddContent) ||
              (studioMode === 'story' && !canAddStory)
            }
            className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#007AFF] hover:bg-[#0066D6] disabled:opacity-45 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Baru</span>
          </button>
        </div>

        {/* Contact Switcher (for Content, Comment & Story modes) */}
        {(isContentListMode || studioMode === 'story') && (
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-[#8E8E93] shrink-0" />
            <select
              aria-label="Pilih Profile / Kontak"
              value={activeProfile.id}
              onChange={(e) => {
                onSelectProfile(e.target.value);
                setSearchQuery('');
              }}
              className="flex-1 min-w-0 px-2.5 py-2 text-xs font-semibold bg-[#F2F2F7]/80 border border-black/[0.06] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] cursor-pointer"
            >
              {profiles.map((p, idx) => (
                <option key={p.id} value={p.id}>
                  @{p.profile.username || `profile_${idx + 1}`} —{' '}
                  {p.profile.displayName || `Karakter ${idx + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isProfileListMode
                ? 'Cari profile...'
                : isContentListMode
                ? 'Cari caption atau tanggal...'
                : 'Cari judul atau musik...'
            }
            className="w-full pl-8 pr-7 py-2 text-xs bg-[#F2F2F7]/85 rounded-xl text-[#1C1C1E] placeholder:text-[#8E8E93] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]/25 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-[#8E8E93] hover:text-[#1C1C1E] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Content Kind Filter Pills */}
        {isContentListMode && (
          <div className="grid grid-cols-4 gap-1 bg-[#767680]/[0.12] p-[3px] rounded-[10px]">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'feed', label: 'Feed' },
                { id: 'reel', label: 'Reel' },
                { id: 'tagged', label: 'Tag' },
              ] as { id: ContentFilterKind; label: string }[]
            ).map((f) => {
              const active = contentFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChangeContentFilter(f.id)}
                  className={`min-h-[30px] rounded-[7.5px] text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-[#636366] hover:text-[#1C1C1E]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        )}

        {canReorderSidebarFeeds && (
          <p className="text-[10.5px] text-[#8E8E93] leading-snug">
            Seret pegangan di kiri kartu untuk menukar urutan Feed di profil.
          </p>
        )}
      </div>

      {/* Scrollable List Body */}
      <div className="p-2.5 overflow-y-auto flex-1 space-y-1.5 min-h-[180px]">
        {/* PROFILES LIST */}
        {isProfileListMode &&
          (filteredProfiles.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-[#8E8E93]">
              Tidak ada profile yang cocok.
            </div>
          ) : (
            filteredProfiles.map((p, idx) => {
              const isActive = p.id === activeProfile.id;
              const avatarSrc = isValidImageSrc(p.profile.avatar)
                ? p.profile.avatar
                : createSolidPlaceholderDataUrl(96, 96, '#CBD5E1');
              const handle = p.profile.username
                ? `@${p.profile.username}`
                : `@profile_${idx + 1}`;
              const display = p.profile.displayName || `Karakter ${idx + 1}`;
              const pFeeds = getContentsByKind(p, 'feed').length;
              const pReels = getContentsByKind(p, 'reel').length;
              const pTagged = getContentsByKind(p, 'tagged').length;

              return (
                <div
                  key={p.id}
                  className={`group rounded-2xl p-2 border transition-all ${
                    isActive
                      ? 'bg-[#007AFF]/[0.08] border-[#007AFF]/40'
                      : 'bg-transparent border-transparent hover:bg-[#F2F2F7]/85'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProfile(p.id);
                        onAfterSelectMobile?.();
                      }}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={avatarSrc}
                        alt={display}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-black/10 shrink-0 bg-white"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <span
                            className={`text-xs font-semibold truncate ${
                              isActive ? 'text-[#007AFF]' : 'text-[#1C1C1E]'
                            }`}
                          >
                            {handle}
                          </span>
                          {p.profile.verified && (
                            <BadgeCheck className="w-3.5 h-3.5 text-[#0095F6] shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#636366] truncate">
                          {display}
                        </div>
                        <div className="text-[10px] text-[#8E8E93] tabular-nums mt-0.5 truncate">
                          {pFeeds}F · {pReels}R · {pTagged}T · {p.stories.length}S
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-col gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => onDuplicateProfile(p.id)}
                        aria-label="Duplikat profile"
                        title="Duplikat"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/[0.06] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRequestDeleteProfile(p.id)}
                          aria-label="Hapus profile"
                          title="Hapus"
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ))}

        {/* CONTENT LIST (shared by Fake Content & Fake Comment) */}
        {isContentListMode &&
          (filteredContents.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-xs text-[#8E8E93]">
                Belum ada konten pada filter ini.
              </p>
              <button
                type="button"
                onClick={() =>
                  onCreateContent(
                    contentFilter === 'all' ? 'feed' : contentFilter
                  )
                }
                className="min-h-[36px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#007AFF]/10 text-[#007AFF] text-xs font-semibold hover:bg-[#007AFF]/15 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Konten</span>
              </button>
            </div>
          ) : (
            filteredContents.map((item, idx) => {
              const isActive = item.id === activeContentId;
              const cover = getContentCoverImage(item);
              const isDragged = canReorderSidebarFeeds && dragIndex === idx;
              const isDropTarget =
                canReorderSidebarFeeds &&
                dragIndex !== null &&
                hoverIndex === idx &&
                hoverIndex !== dragIndex;

              const KindIcon =
                item.kind === 'reel'
                  ? Film
                  : item.kind === 'tagged'
                  ? UserSquare2
                  : LayoutGrid;

              return (
                <div
                  key={item.id}
                  data-reorder-group="sidebar-feeds"
                  data-reorder-index={idx}
                  className={`group rounded-2xl p-2 border transition-all ${
                    isDragged
                      ? 'opacity-50 scale-[0.97] border-[#007AFF] bg-[#007AFF]/5'
                      : isDropTarget
                      ? 'border-[#007AFF] bg-[#007AFF]/[0.08] ring-1 ring-[#007AFF]'
                      : isActive
                      ? 'bg-[#007AFF]/[0.08] border-[#007AFF]/40'
                      : 'bg-transparent border-transparent hover:bg-[#F2F2F7]/85'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {canReorderSidebarFeeds && (
                      <div
                        onPointerDown={(e) => startDrag(idx, e)}
                        title="Seret untuk ubah urutan"
                        className="touch-none cursor-grab active:cursor-grabbing py-2 text-[#8E8E93] hover:text-[#007AFF] shrink-0"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onSelectContent(item.id);
                        onAfterSelectMobile?.();
                      }}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="relative w-11 aspect-[4/5] rounded-lg overflow-hidden bg-slate-200 border border-black/10 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cover}
                          alt={item.caption || item.kind}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="w-full h-full object-cover block pointer-events-none"
                        />
                        {item.photos.length > 1 && (
                          <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/75 text-white text-[9px] font-bold inline-flex items-center gap-0.5 tabular-nums">
                            <Layers className="w-2.5 h-2.5" />
                            {item.photos.length}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <KindIcon className="w-3 h-3 text-[#007AFF] shrink-0" />
                          <span
                            className={`text-[11px] font-semibold uppercase tracking-wide ${
                              isActive ? 'text-[#007AFF]' : 'text-[#636366]'
                            }`}
                          >
                            {item.kind}
                          </span>
                          {item.pinned && (
                            <span className="text-[10px] text-[#FF9500] font-semibold">
                              · Pin
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-[#1C1C1E] truncate mt-0.5">
                          {item.caption.trim() || 'Tanpa caption'}
                        </p>
                        <div className="text-[10px] text-[#8E8E93] tabular-nums truncate mt-0.5">
                          {item.postDateText || 'Tanpa tanggal'}
                          {studioMode === 'comment' && (
                            <span className="text-[#007AFF] font-semibold">
                              {' '}
                              · {item.comments?.length || 0} komentar
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-col gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => onDuplicateContent(item.id)}
                        aria-label="Duplikat konten"
                        title="Duplikat"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/[0.06] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteContent(item.id)}
                        aria-label="Hapus konten"
                        title="Hapus"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ))}

        {/* STORIES LIST */}
        {studioMode === 'story' &&
          (filteredStories.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-xs text-[#8E8E93]">
                Belum ada proyek Story untuk kontak ini.
              </p>
              <button
                type="button"
                onClick={onCreateStory}
                className="min-h-[36px] inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#007AFF]/10 text-[#007AFF] text-xs font-semibold hover:bg-[#007AFF]/15 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Story Baru</span>
              </button>
            </div>
          ) : (
            filteredStories.map((story) => {
              const isActive = story.id === activeStoryId;
              const isImageBg =
                story.backgroundMode === 'image' && isValidImageSrc(story.img);

              return (
                <div
                  key={story.id}
                  className={`group rounded-2xl p-2 border transition-all ${
                    isActive
                      ? 'bg-[#007AFF]/[0.08] border-[#007AFF]/40'
                      : 'bg-transparent border-transparent hover:bg-[#F2F2F7]/85'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectStory(story.id);
                        onAfterSelectMobile?.();
                      }}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div
                        style={
                          isImageBg
                            ? undefined
                            : { background: story.backgroundValue || '#1C1C1E' }
                        }
                        className="relative w-9 aspect-[9/16] rounded-lg overflow-hidden border border-black/10 shrink-0"
                      >
                        {isImageBg && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={story.img}
                            alt={story.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover block"
                          />
                        )}
                        {story.isCloseFriends && (
                          <span
                            title="Close Friends"
                            className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-[#1CD14F] border border-white flex items-center justify-center"
                          >
                            <Star className="w-1.5 h-1.5 text-white fill-white" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <span
                            className={`text-xs font-semibold truncate ${
                              isActive ? 'text-[#007AFF]' : 'text-[#1C1C1E]'
                            }`}
                          >
                            {story.label || 'Story'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10.5px] text-[#636366] mt-0.5">
                          <Clock className="w-2.5 h-2.5 shrink-0" />
                          <span>{story.timeAgo || '2j'}</span>
                          {story.isCloseFriends && (
                            <span className="text-[#18A34A] font-semibold">
                              · Close Friends
                            </span>
                          )}
                        </div>
                        {story.showMusic && story.musicTitle && (
                          <div className="text-[10px] text-[#8E8E93] truncate mt-0.5">
                            ♪ {story.musicTitle}
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="flex flex-col gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => onDuplicateStory(story.id)}
                        aria-label="Duplikat story"
                        title="Duplikat"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/[0.06] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStory(story.id)}
                        aria-label="Hapus story"
                        title="Hapus"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ))}
      </div>
    </aside>
  );
}
