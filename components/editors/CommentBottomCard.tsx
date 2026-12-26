'use client';

import React, { useMemo, useState } from 'react';
import {
  MessageSquarePlus,
  Plus,
  RotateCcw,
  UserCircle2,
} from 'lucide-react';
import type {
  CommentItem,
  ContentItem,
  IGProfileState,
} from '@/types/profile';
import {
  createCommentItem,
  createSolidPlaceholderDataUrl,
  isValidImageSrc,
} from '@/lib/defaults';
import { compressAvatarFileToDataUrl } from '@/lib/comment-helpers';
import {
  AuthorFormFields,
  makeDefaultAuthorDraft,
  type AuthorDraftState,
} from '@/components/editors/CommentsEditor';
import InfoTooltip from '@/components/InfoTooltip';

export type CommentBottomTab = 'new_comment' | 'composer_bar';

interface CommentBottomCardProps {
  activeProfile: IGProfileState;
  allProfiles: IGProfileState[];
  content: ContentItem;
  activeTab: CommentBottomTab;
  onChangeTab: (tab: CommentBottomTab) => void;
  onUpdateComments: (nextComments: CommentItem[]) => void;
  onUpdateComposer: (patch: {
    commentComposerProfileId?: string;
    commentComposerDraft?: string;
  }) => void;
}

export default function CommentBottomCard({
  activeProfile,
  allProfiles,
  content,
  activeTab,
  onChangeTab,
  onUpdateComments,
  onUpdateComposer,
}: CommentBottomCardProps) {
  const [newDraft, setNewDraft] = useState<AuthorDraftState>(() =>
    makeDefaultAuthorDraft(activeProfile)
  );
  const [formError, setFormError] = useState<string | null>(null);

  const selectedComposerProfile = useMemo(
    () =>
      content.commentComposerProfileId
        ? allProfiles.find((p) => p.id === content.commentComposerProfileId)
        : undefined,
    [allProfiles, content.commentComposerProfileId]
  );

  const effectiveComposerAvatar = isValidImageSrc(
    selectedComposerProfile?.profile.avatar
  )
    ? selectedComposerProfile!.profile.avatar
    : isValidImageSrc(activeProfile.profile.viewerAvatar)
    ? activeProfile.profile.viewerAvatar
    : isValidImageSrc(activeProfile.profile.avatar)
    ? activeProfile.profile.avatar
    : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1');

  const handleUploadAvatar = async (file: File) => {
    try {
      const compressed = await compressAvatarFileToDataUrl(file, 160);
      setNewDraft((prev) => ({ ...prev, avatar: compressed }));
    } catch {
      setFormError('Gagal memuat foto. Pastikan file berupa gambar.');
    }
  };

  const handleAddComment = () => {
    const cleanText = newDraft.text.trim();
    if (!cleanText) {
      setFormError('Isi komentar tidak boleh kosong.');
      return;
    }

    let username = newDraft.username.trim().replace(/^@+/, '');
    let avatar = newDraft.avatar;
    let verified = newDraft.verified;
    let profileId: string | undefined;

    if (newDraft.source === 'database') {
      const target = allProfiles.find((p) => p.id === newDraft.profileId);
      if (!target) {
        setFormError('Pilih profile terlebih dahulu.');
        return;
      }
      profileId = target.id;
      username = target.profile.username || 'user';
      avatar = target.profile.avatar;
      verified = Boolean(target.profile.verified);
    } else if (!username) {
      setFormError('Masukkan ID / username komentator.');
      return;
    }

    setFormError(null);
    const created = createCommentItem({
      source: newDraft.source,
      profileId,
      username,
      avatar,
      verified,
      isAuthor: newDraft.isAuthor,
      text: cleanText,
      timeAgo: newDraft.timeAgo.trim() || '1j',
      likesCount: newDraft.likesCount.trim() || '0',
      isLiked: false,
      isPinned: false,
      replies: [],
    });

    onUpdateComments([...(content.comments || []), created]);
    setNewDraft((prev) => ({
      ...prev,
      text: '',
      likesCount: '0',
    }));
  };

  return (
    <section className="bg-white rounded-[24px] border border-black/[0.06] shadow-[0_1px_4px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col min-w-0">
      {/* Flush Top Underline Tab Bar */}
      <div
        className="grid grid-cols-2 border-b border-black/[0.06] bg-[#F2F2F7]/55"
        role="tablist"
        aria-label="Tab Input Komentar & Bar Bawah"
      >
        {(
          [
            {
              id: 'new_comment',
              label: 'Input Komentar',
              icon: MessageSquarePlus,
            },
            {
              id: 'composer_bar',
              label: 'Bar Komentar Bawah',
              icon: UserCircle2,
            },
          ] as {
            id: CommentBottomTab;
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
              className={`min-h-[48px] px-2 sm:px-3 py-2 text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 border-b-2 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-[#1C1C1E] border-[#007AFF]'
                  : 'text-[#8E8E93] border-transparent hover:text-[#1C1C1E] hover:bg-white/60'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                }`}
              />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-6">
        {activeTab === 'new_comment' ? (
          <div className="space-y-3.5">
            <div className="flex items-center gap-1.5">
              <MessageSquarePlus className="w-4 h-4 text-[#007AFF] shrink-0" />
              <h3 className="text-[15px] font-semibold text-[#1C1C1E]">
                Tambah Komentar Baru
              </h3>
              <InfoTooltip text="Pilih karakter dari Database Profile agar foto & status verified sinkron otomatis, atau pilih Manual Baru untuk menulis komentator figuran. Gunakan tombol Sebagai Author untuk menulis atas nama pemilik konten." />
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F2F2F7]/70 border border-black/[0.05] space-y-3.5">
              <AuthorFormFields
                draft={newDraft}
                allProfiles={allProfiles}
                activeProfile={activeProfile}
                onChange={(patch) => {
                  setFormError(null);
                  setNewDraft((prev) => ({ ...prev, ...patch }));
                }}
                onUploadFile={(file) => void handleUploadAvatar(file)}
                textPlaceholder="Tulis isi komentar... (bisa pakai @mention atau #hashtag)"
              />

              {formError && (
                <p className="text-xs font-medium text-[#D70015]">{formError}</p>
              )}

              <button
                type="button"
                onClick={handleAddComment}
                className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan ke Daftar Komentar</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Profile Kiri Bawah Picker */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <UserCircle2 className="w-4 h-4 text-[#007AFF] shrink-0" />
                <h3 className="text-[15px] font-semibold text-[#1C1C1E]">
                  Foto Profile Kiri Bawah
                </h3>
                <InfoTooltip text="Pilih karakter dari Database Profile yang sedang mengetik di bar komentar bawah pada postingan ini. Pengaturan ini berlaku khusus per konten dan ikut Auto Sync Drive." />
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full overflow-hidden border border-black/10 shrink-0 bg-[#F2F2F7] aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={effectiveComposerAvatar}
                    alt="Avatar kiri bawah"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center block"
                  />
                </div>
                <select
                  aria-label="Pilih foto profile kiri bawah dari Database Profile"
                  value={content.commentComposerProfileId || ''}
                  onChange={(e) =>
                    onUpdateComposer({
                      commentComposerProfileId: e.target.value || undefined,
                    })
                  }
                  className="flex-1 min-w-0 px-3 py-2.5 text-xs font-semibold bg-[#F2F2F7]/85 border border-black/[0.06] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] cursor-pointer"
                >
                  <option value="">
                    Ikuti Viewer Profile Aktif (Default)
                  </option>
                  {allProfiles.map((p, idx) => (
                    <option key={p.id} value={p.id}>
                      @{p.profile.username || `profile_${idx + 1}`} —{' '}
                      {p.profile.displayName || `Karakter ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Draft Tulisan Belum Terkirim */}
            <div className="pt-4 border-t border-black/[0.06] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="comment-composer-draft"
                    className="text-[13px] font-semibold text-[#1C1C1E]"
                  >
                    Teks Draft (Belum Terkirim)
                  </label>
                  <InfoTooltip text="Jika diisi, tulisan akan tampil terang seolah sedang diketik lengkap dengan tombol kirim biru. Jika dikosongkan, kembali menjadi placeholder 'Add a comment for @username...'." />
                </div>

                {Boolean(content.commentComposerDraft) && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateComposer({ commentComposerDraft: '' })
                    }
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#007AFF] hover:text-[#0062CC] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset ke Default</span>
                  </button>
                )}
              </div>

              <textarea
                id="comment-composer-draft"
                rows={2}
                value={content.commentComposerDraft || ''}
                onChange={(e) =>
                  onUpdateComposer({ commentComposerDraft: e.target.value })
                }
                placeholder={`Kosongkan untuk: Add a comment for ${
                  activeProfile.profile.username || 'username'
                }...`}
                className="w-full px-3.5 py-2.5 text-xs bg-[#F2F2F7]/70 border border-black/[0.08] rounded-xl text-[#1C1C1E] placeholder:text-[#8E8E93] focus:bg-white focus:outline-none focus:border-[#007AFF] resize-y"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
