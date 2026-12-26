'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  Heart,
  MessageCircle,
  Pin,
  Plus,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  CommentAuthorSource,
  CommentItem,
  CommentReplyItem,
  ContentItem,
  IGProfileState,
} from '@/types/profile';
import {
  PLAIN_COLORS,
  VIEWER_GRADIENT_PRESETS,
  createCommentReplyItem,
  createGradientPlaceholderDataUrl,
  createSolidPlaceholderDataUrl,
  isValidImageSrc,
} from '@/lib/defaults';
import {
  compressAvatarFileToDataUrl,
  resolveCommentAuthor,
} from '@/lib/comment-helpers';
import InfoTooltip from '@/components/InfoTooltip';
import CupertinoSwitch from '@/components/CupertinoSwitch';

interface CommentsEditorProps {
  activeProfile: IGProfileState;
  allProfiles: IGProfileState[];
  content: ContentItem;
  expandedCommentIds: string[];
  focusedCommentId: string | null;
  onFocusComment: (id: string | null) => void;
  onToggleExpandRepliesInPreview: (commentId: string) => void;
  onUpdateComments: (nextComments: CommentItem[]) => void;
}

export interface AuthorDraftState {
  source: CommentAuthorSource;
  profileId: string;
  username: string;
  avatar: string;
  verified: boolean;
  isAuthor: boolean;
  text: string;
  timeAgo: string;
  likesCount: string;
}

export function makeDefaultAuthorDraft(
  activeProfile: IGProfileState
): AuthorDraftState {
  return {
    source: 'database',
    profileId: activeProfile.id,
    username: activeProfile.profile.username || '',
    avatar: isValidImageSrc(activeProfile.profile.avatar)
      ? activeProfile.profile.avatar
      : createSolidPlaceholderDataUrl(120, 120, PLAIN_COLORS[5]),
    verified: Boolean(activeProfile.profile.verified),
    isAuthor: true,
    text: '',
    timeAgo: '1j',
    likesCount: '0',
  };
}

function AvatarSwatchPicker({
  currentAvatar,
  onPickAvatar,
  onUploadFile,
  compact = false,
}: {
  currentAvatar: string;
  onPickAvatar: (dataUrl: string) => void;
  onUploadFile: (file: File) => void;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2.5">
        <div
          className={`${
            compact ? 'w-9 h-9' : 'w-11 h-11'
          } rounded-full overflow-hidden border border-black/10 shrink-0 bg-[#F2F2F7] aspect-square`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={
              isValidImageSrc(currentAvatar)
                ? currentAvatar
                : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1')
            }
            alt="Avatar komentator"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center block"
          />
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadFile(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-black/[0.08] hover:bg-[#F2F2F7] text-xs font-semibold text-[#1C1C1E] transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-[#007AFF]" />
          <span>Upload Foto</span>
        </button>
        <InfoTooltip text="Foto otomatis dipotong kotak dan dikompres ringan agar Auto Sync Google Drive tetap cepat." />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center flex-wrap gap-1.5">
          {PLAIN_COLORS.slice(0, 8).map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() =>
                onPickAvatar(createSolidPlaceholderDataUrl(120, 120, hex))
              }
              aria-label={`Warna polos ${hex}`}
              title={`Warna ${hex}`}
              className="w-5 h-5 rounded-full border border-black/10 hover:scale-110 transition-transform cursor-pointer"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
        <div className="flex items-center flex-wrap gap-1.5">
          {VIEWER_GRADIENT_PRESETS.slice(0, 6).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onPickAvatar(
                  createGradientPlaceholderDataUrl(
                    120,
                    120,
                    preset.start,
                    preset.end
                  )
                )
              }
              aria-label={`Gradien ${preset.label}`}
              title={preset.label}
              className="w-5 h-5 rounded-full border border-black/10 hover:scale-110 transition-transform cursor-pointer"
              style={{ background: preset.css }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AuthorFormFields({
  draft,
  allProfiles,
  activeProfile,
  onChange,
  onUploadFile,
  textPlaceholder,
  compact = false,
}: {
  draft: AuthorDraftState;
  allProfiles: IGProfileState[];
  activeProfile: IGProfileState;
  onChange: (patch: Partial<AuthorDraftState>) => void;
  onUploadFile: (file: File) => void;
  textPlaceholder: string;
  compact?: boolean;
}) {
  const selectedDbProfile = useMemo(
    () => allProfiles.find((p) => p.id === draft.profileId),
    [allProfiles, draft.profileId]
  );

  return (
    <div className="space-y-3">
      {/* Source Segmented Toggle + Quick Author */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center bg-[#767680]/[0.12] p-[3px] rounded-[10px]"
          role="radiogroup"
          aria-label="Sumber komentator"
        >
          <button
            type="button"
            role="radio"
            aria-checked={draft.source === 'database'}
            onClick={() => {
              const target =
                allProfiles.find((p) => p.id === draft.profileId) ||
                allProfiles[0];
              onChange({
                source: 'database',
                profileId: target?.id || '',
                username: target?.profile.username || '',
                avatar:
                  target?.profile.avatar ||
                  createSolidPlaceholderDataUrl(120, 120, '#CBD5E1'),
                verified: Boolean(target?.profile.verified),
                isAuthor: target?.id === activeProfile.id,
              });
            }}
            className={`min-h-[30px] px-2.5 py-1 rounded-[7.5px] text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              draft.source === 'database'
                ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[#636366] hover:text-[#1C1C1E]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Database Profile</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={draft.source === 'manual'}
            onClick={() => onChange({ source: 'manual' })}
            className={`min-h-[30px] px-2.5 py-1 rounded-[7.5px] text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              draft.source === 'manual'
                ? 'bg-white text-[#1C1C1E] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[#636366] hover:text-[#1C1C1E]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manual Baru</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            onChange({
              source: 'database',
              profileId: activeProfile.id,
              username: activeProfile.profile.username || '',
              avatar: activeProfile.profile.avatar,
              verified: Boolean(activeProfile.profile.verified),
              isAuthor: true,
            })
          }
          className={`min-h-[30px] inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
            draft.isAuthor && draft.profileId === activeProfile.id && draft.source === 'database'
              ? 'bg-[#007AFF]/12 border-[#007AFF]/35 text-[#0062CC]'
              : 'bg-white border-black/[0.08] text-[#3C3C43] hover:bg-[#F2F2F7]'
          }`}
          title="Gunakan pemilik konten saat ini dengan lencana Author"
        >
          <UserCheck className="w-3 h-3" />
          <span>Sebagai Author</span>
        </button>
      </div>

      {/* Database Profile Picker */}
      {draft.source === 'database' ? (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-black/10 shrink-0 bg-[#F2F2F7] aspect-square">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                isValidImageSrc(selectedDbProfile?.profile.avatar)
                  ? selectedDbProfile.profile.avatar
                  : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1')
              }
              alt="Avatar database profile"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center block"
            />
          </div>
          <select
            aria-label="Pilih komentator dari Database Profile"
            value={draft.profileId}
            onChange={(e) => {
              const target = allProfiles.find((p) => p.id === e.target.value);
              if (!target) return;
              onChange({
                source: 'database',
                profileId: target.id,
                username: target.profile.username || '',
                avatar: target.profile.avatar,
                verified: Boolean(target.profile.verified),
                isAuthor: target.id === activeProfile.id,
              });
            }}
            className="flex-1 min-w-0 px-3 py-2 text-xs font-semibold bg-[#F2F2F7]/85 border border-black/[0.06] rounded-xl text-[#1C1C1E] focus:bg-white focus:outline-none focus:border-[#007AFF] cursor-pointer"
          >
            {allProfiles.map((p, idx) => (
              <option key={p.id} value={p.id}>
                @{p.profile.username || `profile_${idx + 1}`} —{' '}
                {p.profile.displayName || `Karakter ${idx + 1}`}
                {p.id === activeProfile.id ? ' (Author)' : ''}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#3C3C43] mb-1">
                ID / Username
              </label>
              <input
                type="text"
                value={draft.username}
                onChange={(e) => onChange({ username: e.target.value })}
                placeholder="contoh: nadia.putri"
                className="w-full px-3 py-2 text-xs bg-white border border-black/[0.1] rounded-xl text-[#1C1C1E] placeholder:text-[#AEAEB2] focus:outline-none focus:border-[#007AFF]"
              />
            </div>

            <div className="flex items-end pb-1">
              <div className="flex items-center justify-between w-full gap-2 px-3 py-1.5 rounded-xl bg-white border border-black/[0.06]">
                <span className="text-[11.5px] font-semibold text-[#3C3C43] inline-flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5 text-[#0095F6]" />
                  Verified
                </span>
                <CupertinoSwitch
                  checked={draft.verified}
                  onChange={(checked) => onChange({ verified: checked })}
                  ariaLabel="Verified badge"
                />
              </div>
            </div>
          </div>

          <AvatarSwatchPicker
            currentAvatar={draft.avatar}
            compact={compact}
            onPickAvatar={(dataUrl) => onChange({ avatar: dataUrl })}
            onUploadFile={onUploadFile}
          />
        </div>
      )}

      {/* Comment Text */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[#3C3C43] mb-1">
          Isi Komentar
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={draft.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder={textPlaceholder}
          className="w-full px-3 py-2 text-xs bg-white border border-black/[0.1] rounded-xl text-[#1C1C1E] placeholder:text-[#AEAEB2] focus:outline-none focus:border-[#007AFF] resize-y"
        />
      </div>

      {/* Time, Likes & Author Badge */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
        <div>
          <label className="block text-[11.5px] font-semibold text-[#3C3C43] mb-1">
            Waktu
          </label>
          <input
            type="text"
            value={draft.timeAgo}
            onChange={(e) => onChange({ timeAgo: e.target.value })}
            placeholder="2j"
            className="w-full px-3 py-2 text-xs bg-white border border-black/[0.1] rounded-xl text-[#1C1C1E] focus:outline-none focus:border-[#007AFF]"
          />
        </div>
        <div>
          <label className="block text-[11.5px] font-semibold text-[#3C3C43] mb-1">
            Jumlah Like
          </label>
          <input
            type="text"
            value={draft.likesCount}
            onChange={(e) => onChange({ likesCount: e.target.value })}
            placeholder="0"
            className="w-full px-3 py-2 text-xs bg-white border border-black/[0.1] rounded-xl text-[#1C1C1E] tabular-nums focus:outline-none focus:border-[#007AFF]"
          />
        </div>
        <div className="col-span-2 sm:col-span-1 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white border border-black/[0.06]">
          <span className="text-[11.5px] font-semibold text-[#3C3C43]">
            Author
          </span>
          <CupertinoSwitch
            checked={draft.isAuthor}
            onChange={(checked) => onChange({ isAuthor: checked })}
            ariaLabel="Tampilkan label Author"
          />
        </div>
      </div>
    </div>
  );
}

export default function CommentsEditor({
  activeProfile,
  allProfiles,
  content,
  expandedCommentIds,
  focusedCommentId,
  onFocusComment,
  onToggleExpandRepliesInPreview,
  onUpdateComments,
}: CommentsEditorProps) {
  const comments = useMemo(() => content.comments || [], [content.comments]);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState<AuthorDraftState>(() =>
    makeDefaultAuthorDraft(activeProfile)
  );
  const [editingReplyKey, setEditingReplyKey] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleUploadAvatarFor = async (
    file: File,
    apply: (dataUrl: string) => void
  ) => {
    try {
      const compressed = await compressAvatarFileToDataUrl(file, 160);
      apply(compressed);
    } catch {
      setFormError('Gagal memuat foto. Pastikan file berupa gambar.');
    }
  };

  const handleUpdateComment = (
    commentId: string,
    patch: Partial<CommentItem>
  ) => {
    onUpdateComments(
      comments.map((c) => (c.id === commentId ? { ...c, ...patch } : c))
    );
  };

  const handleDeleteComment = (commentId: string) => {
    onUpdateComments(comments.filter((c) => c.id !== commentId));
    if (focusedCommentId === commentId) onFocusComment(null);
    if (replyingToId === commentId) setReplyingToId(null);
  };

  const handleMoveComment = (commentId: string, delta: -1 | 1) => {
    const idx = comments.findIndex((c) => c.id === commentId);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= comments.length) return;
    const copy = [...comments];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    onUpdateComments(copy);
  };

  const handleAddReply = (parentCommentId: string) => {
    const cleanText = replyDraft.text.trim();
    if (!cleanText) {
      setFormError('Isi balasan tidak boleh kosong.');
      return;
    }

    let username = replyDraft.username.trim().replace(/^@+/, '');
    let avatar = replyDraft.avatar;
    let verified = replyDraft.verified;
    let profileId: string | undefined;

    if (replyDraft.source === 'database') {
      const target = allProfiles.find((p) => p.id === replyDraft.profileId);
      if (!target) {
        setFormError('Pilih profile untuk balasan.');
        return;
      }
      profileId = target.id;
      username = target.profile.username || 'user';
      avatar = target.profile.avatar;
      verified = Boolean(target.profile.verified);
    } else if (!username) {
      setFormError('Masukkan ID / username pembalas.');
      return;
    }

    setFormError(null);
    const newReply = createCommentReplyItem({
      source: replyDraft.source,
      profileId,
      username,
      avatar,
      verified,
      isAuthor: replyDraft.isAuthor,
      text: cleanText,
      timeAgo: replyDraft.timeAgo.trim() || 'baru',
      likesCount: replyDraft.likesCount.trim() || '0',
      isLiked: false,
    });

    onUpdateComments(
      comments.map((c) =>
        c.id === parentCommentId
          ? { ...c, replies: [...(c.replies || []), newReply] }
          : c
      )
    );
    setReplyDraft((prev) => ({
      ...prev,
      text: '',
      likesCount: '0',
    }));
    setReplyingToId(null);
  };

  const handleUpdateReply = (
    parentCommentId: string,
    replyId: string,
    patch: Partial<CommentReplyItem>
  ) => {
    onUpdateComments(
      comments.map((c) =>
        c.id === parentCommentId
          ? {
              ...c,
              replies: (c.replies || []).map((r) =>
                r.id === replyId ? { ...r, ...patch } : r
              ),
            }
          : c
      )
    );
  };

  const handleDeleteReply = (parentCommentId: string, replyId: string) => {
    onUpdateComments(
      comments.map((c) =>
        c.id === parentCommentId
          ? { ...c, replies: (c.replies || []).filter((r) => r.id !== replyId) }
          : c
      )
    );
  };

  return (
    <div className="space-y-3">
      {/* COMMENTS LIST (Input Komentar Baru lives in separate Bottom Card) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MessageCircle className="w-4 h-4 text-[#007AFF] shrink-0" />
          <h3 className="text-[15px] font-semibold text-[#1C1C1E]">
            Daftar Komentar &amp; Balasan
          </h3>
          <InfoTooltip text="Komentar yang di-Pin selalu muncul di paling atas. Semua balasan tertutup default di pratinjau (View X replies) dan dapat dibuka/tutup lewat pratinjau atau tombol di bawah tiap komentar. Tambahkan komentar baru lewat kartu Input Komentar di bawah." />
        </div>
        <span className="text-xs font-medium text-[#8E8E93] tabular-nums">
          {comments.length} komentar
        </span>
      </div>

      {formError && (
        <p className="text-xs font-medium text-[#D70015]">{formError}</p>
      )}

      {comments.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-2xl bg-[#F2F2F7]/50 border border-dashed border-black/[0.1]">
          <MessageCircle className="w-7 h-7 text-[#C7C7CC] mx-auto mb-1.5" />
          <p className="text-xs font-medium text-[#636366]">
            Belum ada komentar pada konten ini.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
            {comments.map((comment, idx) => {
              const author = resolveCommentAuthor(comment, allProfiles);
              const isOpen = focusedCommentId === comment.id;
              const isRepliesExpanded = expandedCommentIds.includes(comment.id);
              const replyCount = comment.replies?.length || 0;

              return (
                <div
                  key={comment.id}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'bg-white border-[#007AFF]/45 shadow-[0_2px_10px_rgba(0,122,255,0.08)]'
                      : 'bg-[#F2F2F7]/55 border-black/[0.06]'
                  }`}
                >
                  {/* Summary Row */}
                  <div className="p-3 flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full overflow-hidden border border-black/10 shrink-0 bg-white aspect-square">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={author.avatar}
                        alt={author.username}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center block"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => onFocusComment(isOpen ? null : comment.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-xs">
                        <span className="font-semibold text-[#1C1C1E] truncate">
                          {author.username}
                        </span>
                        {author.verified && (
                          <BadgeCheck className="w-3.5 h-3.5 text-[#0095F6] shrink-0" />
                        )}
                        {comment.isAuthor && (
                          <span className="text-[11px] font-semibold text-[#007AFF]">
                            · Author
                          </span>
                        )}
                        {comment.isPinned && (
                          <span className="text-[11px] font-semibold text-[#FF9500] inline-flex items-center gap-0.5">
                            · <Pin className="w-2.5 h-2.5" /> Pinned
                          </span>
                        )}
                        <span className="text-[11px] text-[#8E8E93] tabular-nums">
                          {comment.timeAgo}
                        </span>
                      </div>
                      <p className="text-xs text-[#3C3C43] mt-0.5 line-clamp-2 break-words">
                        {comment.text}
                      </p>
                      <div className="text-[11px] text-[#8E8E93] mt-1 tabular-nums">
                        {comment.likesCount || '0'} like
                        {replyCount > 0 ? ` · ${replyCount} balasan` : ''}
                      </div>
                    </button>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveComment(comment.id, -1)}
                        disabled={idx === 0}
                        aria-label="Geser ke atas"
                        title="Naikkan"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/[0.06] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveComment(comment.id, 1)}
                        disabled={idx === comments.length - 1}
                        aria-label="Geser ke bawah"
                        title="Turunkan"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#636366] hover:bg-black/[0.06] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateComment(comment.id, {
                            isPinned: !comment.isPinned,
                          })
                        }
                        aria-label={comment.isPinned ? 'Lepas pin' : 'Pin komentar'}
                        title={comment.isPinned ? 'Lepas pin' : 'Pin di atas'}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          comment.isPinned
                            ? 'text-[#FF9500] bg-[#FF9500]/12'
                            : 'text-[#8E8E93] hover:bg-black/[0.06]'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateComment(comment.id, {
                            isLiked: !comment.isLiked,
                          })
                        }
                        aria-label="Toggle suka"
                        title="Suka"
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          comment.isLiked
                            ? 'text-rose-500 bg-rose-500/10'
                            : 'text-[#8E8E93] hover:bg-black/[0.06]'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            comment.isLiked ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment.id)}
                        aria-label="Hapus komentar"
                        title="Hapus"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Edit + Replies Drawer */}
                  {isOpen && (
                    <div className="px-3 pb-3.5 pt-2 border-t border-black/[0.06] space-y-4">
                      <AuthorFormFields
                        compact
                        draft={{
                          source: comment.source,
                          profileId: comment.profileId || activeProfile.id,
                          username: comment.username,
                          avatar: comment.avatar,
                          verified: comment.verified,
                          isAuthor: comment.isAuthor,
                          text: comment.text,
                          timeAgo: comment.timeAgo,
                          likesCount: comment.likesCount,
                        }}
                        allProfiles={allProfiles}
                        activeProfile={activeProfile}
                        onChange={(patch) =>
                          handleUpdateComment(comment.id, patch)
                        }
                        onUploadFile={(file) =>
                          void handleUploadAvatarFor(file, (dataUrl) =>
                            handleUpdateComment(comment.id, { avatar: dataUrl })
                          )
                        }
                        textPlaceholder="Ubah isi komentar..."
                      />

                      {/* Replies Management */}
                      <div className="pt-3 border-t border-black/[0.06] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1C1C1E] inline-flex items-center gap-1.5">
                            <CornerDownRight className="w-3.5 h-3.5 text-[#007AFF]" />
                            Balasan ({replyCount})
                          </span>

                          <div className="flex items-center gap-1.5">
                            {replyCount > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleExpandRepliesInPreview(comment.id)
                                }
                                className="min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#3C3C43] cursor-pointer"
                              >
                                {isRepliesExpanded
                                  ? 'Tutup di Preview'
                                  : 'Buka di Preview'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (replyingToId === comment.id) {
                                  setReplyingToId(null);
                                } else {
                                  setReplyingToId(comment.id);
                                  setReplyDraft(
                                    makeDefaultAuthorDraft(activeProfile)
                                  );
                                }
                              }}
                              className="min-h-[28px] inline-flex items-center gap-1 px-2.5 rounded-full text-[11px] font-semibold bg-[#007AFF]/10 hover:bg-[#007AFF]/15 text-[#007AFF] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Tambah Balasan</span>
                            </button>
                          </div>
                        </div>

                        {replyingToId === comment.id && (
                          <div className="p-3 rounded-xl bg-[#F2F2F7]/80 border border-black/[0.06] space-y-3">
                            <AuthorFormFields
                              compact
                              draft={replyDraft}
                              allProfiles={allProfiles}
                              activeProfile={activeProfile}
                              onChange={(patch) =>
                                setReplyDraft((prev) => ({ ...prev, ...patch }))
                              }
                              onUploadFile={(file) =>
                                void handleUploadAvatarFor(file, (dataUrl) =>
                                  setReplyDraft((prev) => ({
                                    ...prev,
                                    avatar: dataUrl,
                                  }))
                                )
                              }
                              textPlaceholder={`Balas @${author.username}...`}
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setReplyingToId(null)}
                                className="min-h-[32px] px-3 rounded-lg text-xs font-semibold text-[#636366] hover:bg-black/[0.05] cursor-pointer"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddReply(comment.id)}
                                className="min-h-[32px] px-3.5 rounded-lg text-xs font-semibold bg-[#007AFF] hover:bg-[#0066D6] text-white cursor-pointer"
                              >
                                Simpan Balasan
                              </button>
                            </div>
                          </div>
                        )}

                        {replyCount > 0 && (
                          <div className="space-y-1.5 pl-3 border-l border-black/[0.08]">
                            {comment.replies.map((reply) => {
                              const rAuthor = resolveCommentAuthor(
                                reply,
                                allProfiles
                              );
                              const rKey = `${comment.id}:${reply.id}`;
                              const editing = editingReplyKey === rKey;

                              return (
                                <div
                                  key={reply.id}
                                  className="rounded-xl bg-[#F2F2F7]/60 border border-black/[0.05] p-2.5 space-y-2.5"
                                >
                                  <div className="flex items-start gap-2">
                                    <div className="w-6 h-6 rounded-full overflow-hidden border border-black/10 shrink-0 bg-white aspect-square">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={rAuthor.avatar}
                                        alt={rAuthor.username}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover object-center block"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditingReplyKey(editing ? null : rKey)
                                      }
                                      className="flex-1 min-w-0 text-left cursor-pointer"
                                    >
                                      <div className="flex items-center flex-wrap gap-x-1 text-[11.5px]">
                                        <span className="font-semibold text-[#1C1C1E]">
                                          {rAuthor.username}
                                        </span>
                                        {reply.isAuthor && (
                                          <span className="text-[10.5px] font-semibold text-[#007AFF]">
                                            · Author
                                          </span>
                                        )}
                                        <span className="text-[10.5px] text-[#8E8E93] tabular-nums">
                                          {reply.timeAgo}
                                        </span>
                                      </div>
                                      <p className="text-[11.5px] text-[#3C3C43] break-words">
                                        {reply.text}
                                      </p>
                                    </button>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateReply(comment.id, reply.id, {
                                            isLiked: !reply.isLiked,
                                          })
                                        }
                                        aria-label="Toggle suka balasan"
                                        className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer ${
                                          reply.isLiked
                                            ? 'text-rose-500 bg-rose-500/10'
                                            : 'text-[#8E8E93] hover:bg-black/[0.06]'
                                        }`}
                                      >
                                        <Heart
                                          className={`w-3 h-3 ${
                                            reply.isLiked ? 'fill-current' : ''
                                          }`}
                                        />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteReply(comment.id, reply.id)
                                        }
                                        aria-label="Hapus balasan"
                                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>

                                  {editing && (
                                    <div className="pt-2 border-t border-black/[0.06]">
                                      <AuthorFormFields
                                        compact
                                        draft={{
                                          source: reply.source,
                                          profileId:
                                            reply.profileId || activeProfile.id,
                                          username: reply.username,
                                          avatar: reply.avatar,
                                          verified: reply.verified,
                                          isAuthor: reply.isAuthor,
                                          text: reply.text,
                                          timeAgo: reply.timeAgo,
                                          likesCount: reply.likesCount,
                                        }}
                                        allProfiles={allProfiles}
                                        activeProfile={activeProfile}
                                        onChange={(patch) =>
                                          handleUpdateReply(
                                            comment.id,
                                            reply.id,
                                            patch
                                          )
                                        }
                                        onUploadFile={(file) =>
                                          void handleUploadAvatarFor(
                                            file,
                                            (dataUrl) =>
                                              handleUpdateReply(
                                                comment.id,
                                                reply.id,
                                                { avatar: dataUrl }
                                              )
                                          )
                                        }
                                        textPlaceholder="Ubah isi balasan..."
                                      />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
