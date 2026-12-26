'use client';

import React from 'react';
import { Pin } from 'lucide-react';
import type { CommentItem, ContentItem, IGProfileState } from '@/types/profile';
import {
  COMMENT_QUICK_EMOJIS,
  createSolidPlaceholderDataUrl,
  getContentCoverImage,
  getPhoneFontClassName,
  isValidImageSrc,
} from '@/lib/defaults';
import {
  formatCommentTextToHtml,
  getSortedComments,
  resolveCommentAuthor,
  shouldShowLikeCount,
} from '@/lib/comment-helpers';
import {
  IgMoreIcon,
  PhoneBottomOsBar,
  PhoneStatusBar,
} from '@/components/PhoneOsChrome';

interface CommentPreviewProps {
  profileState: IGProfileState;
  allProfiles: IGProfileState[];
  content: ContentItem;
  expandedCommentIds: string[];
  focusedCommentId: string | null;
  captureAreaRef: React.RefObject<HTMLDivElement | null>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  scrollContentRef: React.RefObject<HTMLDivElement | null>;
  onToggleExpandReplies: (commentId: string) => void;
  onToggleCommentLike: (commentId: string) => void;
  onToggleReplyLike: (commentId: string, replyId: string) => void;
  onSelectComment: (commentId: string) => void;
  onClickComposerBar?: () => void;
}

function VerifiedBadge({ size = 12 }: { size?: number }) {
  return (
    <span style={{ color: '#0095F6' }} className="inline-flex shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="currentColor"
        aria-label="Verified"
      >
        <path
          d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z"
          fillRule="evenodd"
        />
      </svg>
    </span>
  );
}

export default function CommentPreview({
  profileState,
  allProfiles,
  content,
  expandedCommentIds,
  focusedCommentId,
  captureAreaRef,
  scrollContainerRef,
  scrollContentRef,
  onToggleExpandReplies,
  onToggleCommentLike,
  onToggleReplyLike,
  onSelectComment,
  onClickComposerBar,
}: CommentPreviewProps) {
  const isDark = profileState.profileTheme === 'dark';
  const postBgHex = isDark ? '#000000' : '#FFFFFF';
  const postFgHex = isDark ? '#F5F5F5' : '#0F172A';
  const sheetBgHex = isDark ? '#262626' : '#FFFFFF';
  const sheetFgHex = isDark ? '#F5F5F5' : '#0F172A';
  const sheetMutedHex = isDark ? '#A8A8A8' : '#737373';
  const sheetBorderHex = isDark ? '#363636' : '#EFEFEF';
  const handleHex = isDark ? '#666666' : '#C7C7CC';
  const inputBgHex = isDark ? '#1A1A1A' : '#FFFFFF';
  const inputBorderHex = isDark ? '#454545' : '#DBDBDB';

  const { profile, phone } = profileState;
  const osStyle = phone.osStyle === 'android' ? 'android' : 'ios';
  const phoneFontClass = getPhoneFontClassName(profileState.fontClass);

  const postOwnerAvatar = isValidImageSrc(profile.avatar)
    ? profile.avatar
    : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1');
  const selectedComposerProfile = content.commentComposerProfileId
    ? allProfiles.find((p) => p.id === content.commentComposerProfileId)
    : undefined;
  const composerAvatar = isValidImageSrc(selectedComposerProfile?.profile.avatar)
    ? selectedComposerProfile!.profile.avatar
    : isValidImageSrc(profile.viewerAvatar)
    ? profile.viewerAvatar
    : postOwnerAvatar;
  const hasDraft = Boolean((content.commentComposerDraft || '').trim());
  const coverImage = getContentCoverImage(content);

  const sortedComments: CommentItem[] = getSortedComments(content.comments || []);

  return (
    <div className="flex flex-col items-center w-full">
      {/* Subtle Preview Strip */}
      <div className="w-full max-w-[375px] mb-2.5 flex items-center justify-between bg-white/95 px-3.5 py-2 rounded-2xl border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-xs">
        <span className="text-[#3C3C43] truncate">
          Pratinjau Komentar · Scroll &amp; klik reply untuk atur
        </span>
        <span className="font-mono text-[11px] text-[#8E8E93] tabular-nums shrink-0 ml-2">
          {sortedComments.length}
        </span>
      </div>

      {/* Phone Viewport Frame (375×790 for crisp JPG export) */}
      <div className="w-full flex justify-center">
        <div
          id="comment-capture-area"
          ref={captureAreaRef}
          style={{
            backgroundColor: postBgHex,
            color: postFgHex,
            borderColor: isDark ? '#262626' : '#E2E8F0',
            height: '790px',
          }}
          className={`w-full max-w-[375px] rounded-[26px] border overflow-hidden relative flex flex-col select-none shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${phoneFontClass}`}
        >
          {/* BACKGROUND POST LAYER (visible in top ~30% under dark overlay) */}
          <div className="absolute inset-0 flex flex-col overflow-hidden pointer-events-none">
            {phone.osStyle !== 'none' && (
              <div className="shrink-0">
                <PhoneStatusBar
                  phone={phone}
                  bgHex={postBgHex}
                  fgHex={postFgHex}
                  compact
                />
              </div>
            )}

            {/* Post Header */}
            <div
              style={{
                borderBottom: `1px solid ${isDark ? '#262626' : '#EFEFEF'}`,
              }}
              className="px-3.5 py-2 flex items-center justify-between shrink-0"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-black/10 shrink-0 aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={postOwnerAvatar}
                    alt={profile.username}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center block"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 leading-tight">
                    <span className="font-bold text-[12.5px] truncate">
                      {profile.username || 'username'}
                    </span>
                    {profile.verified && <VerifiedBadge size={12} />}
                  </div>
                  {content.showAudio && content.audioText && (
                    <div className="text-[10.5px] opacity-75 truncate">
                      {content.audioIcon} {content.audioText}
                    </div>
                  )}
                </div>
              </div>
              <div className="opacity-80">
                <IgMoreIcon osStyle={osStyle} />
              </div>
            </div>

            {/* Post Media Cover */}
            <div className="flex-1 w-full overflow-hidden bg-neutral-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImage}
                alt="Konten latar"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center block"
              />
            </div>
          </div>

          {/* SOFT DARK OVERLAY over post background */}
          <div
            className="absolute inset-0 bg-black/45 pointer-events-none"
            aria-hidden="true"
          />

          {/* TOP STATUS BAR kept crisp above dark overlay when OS bar visible */}
          {phone.osStyle !== 'none' && (
            <div className="relative z-10 shrink-0 pointer-events-none">
              <PhoneStatusBar
                phone={phone}
                bgHex="rgba(0,0,0,0.0)"
                fgHex="#FFFFFF"
                compact
              />
            </div>
          )}

          {/* BOTTOM SHEET (70% height) */}
          <div
            style={{
              backgroundColor: sheetBgHex,
              color: sheetFgHex,
              height: '70%',
            }}
            className="absolute bottom-0 inset-x-0 z-20 rounded-t-[20px] flex flex-col overflow-hidden shadow-[0_-10px_30px_rgba(0,0,0,0.28)]"
          >
            {/* Sheet Drag Handle + Header "Comments" */}
            <div
              style={{ borderBottom: `1px solid ${sheetBorderHex}` }}
              className="shrink-0 pt-2.5 pb-2.5 px-4 flex flex-col items-center"
            >
              <div
                style={{ backgroundColor: handleHex }}
                className="w-9 h-[4px] rounded-full mb-2.5"
                aria-hidden="true"
              />
              <h3 className="text-[14.5px] font-bold tracking-[-0.01em] leading-none">
                Comments
              </h3>
            </div>

            {/* Scrollable Comments List (frozen smoothly during JPG export) */}
            <div
              ref={scrollContainerRef}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
            >
              <div
                ref={scrollContentRef}
                className="px-4 py-3 space-y-4"
              >
                {sortedComments.length === 0 ? (
                  <div className="py-16 text-center space-y-1">
                    <p className="text-[15px] font-bold">No comments yet.</p>
                    <p
                      style={{ color: sheetMutedHex }}
                      className="text-[12.5px]"
                    >
                      Start the conversation.
                    </p>
                  </div>
                ) : (
                  sortedComments.map((comment) => {
                    const author = resolveCommentAuthor(comment, allProfiles);
                    const replies = comment.replies || [];
                    const isExpanded = expandedCommentIds.includes(comment.id);
                    const isFocused = focusedCommentId === comment.id;

                    return (
                      <div key={comment.id} className="space-y-3">
                        {/* Primary Comment Row */}
                        <div
                          className={`flex items-start gap-3 rounded-xl transition-colors ${
                            isFocused
                              ? isDark
                                ? 'bg-white/[0.04]'
                                : 'bg-[#007AFF]/[0.04]'
                              : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectComment(comment.id)}
                            className="w-9 h-9 rounded-full overflow-hidden shrink-0 aspect-square border border-black/10 cursor-pointer"
                            aria-label={`Edit komentar @${author.username}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={author.avatar}
                              alt={author.username}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-center block"
                            />
                          </button>

                          <div
                            onClick={() => onSelectComment(comment.id)}
                            className="flex-1 min-w-0 cursor-pointer"
                          >
                            {comment.isPinned && (
                              <div
                                style={{ color: sheetMutedHex }}
                                className="flex items-center gap-1 text-[11px] font-medium mb-0.5 leading-none"
                              >
                                <Pin className="w-2.5 h-2.5" />
                                <span>Pinned</span>
                              </div>
                            )}

                            <div className="flex items-center flex-wrap gap-x-1 gap-y-0.5 text-[12.5px] leading-[1.3]">
                              <span className="font-semibold">
                                {author.username}
                              </span>
                              {author.verified && <VerifiedBadge size={11} />}
                              {comment.isAuthor && (
                                <span
                                  style={{ color: sheetMutedHex }}
                                  className="text-[11.5px] font-medium"
                                >
                                  · Author
                                </span>
                              )}
                              <span
                                style={{ color: sheetMutedHex }}
                                className="text-[12px] font-normal tabular-nums"
                              >
                                {comment.timeAgo}
                              </span>
                            </div>

                            <p
                              className="text-[13px] leading-[1.35] mt-0.5 break-words whitespace-pre-line"
                              dangerouslySetInnerHTML={{
                                __html: formatCommentTextToHtml(
                                  comment.text,
                                  isDark
                                ),
                              }}
                            />

                            {/* Reply affordance ONLY (no "See translation") */}
                            <div className="mt-1.5 flex items-center gap-4">
                              <span
                                style={{ color: sheetMutedHex }}
                                className="text-[12px] font-semibold"
                              >
                                Reply
                              </span>
                            </div>
                          </div>

                          {/* Right Like Heart + Count */}
                          <button
                            type="button"
                            onClick={() => onToggleCommentLike(comment.id)}
                            className="w-8 pt-1 flex flex-col items-center gap-0.5 shrink-0 cursor-pointer focus:outline-none"
                            aria-label="Suka komentar"
                          >
                            {comment.isLiked ? (
                              <svg
                                className="w-[15px] h-[15px] text-rose-500"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                              </svg>
                            ) : (
                              <svg
                                className="w-[15px] h-[15px]"
                                style={{ color: sheetMutedHex }}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                />
                              </svg>
                            )}
                            {shouldShowLikeCount(comment.likesCount) && (
                              <span
                                style={{ color: sheetMutedHex }}
                                className="text-[11px] font-medium tabular-nums leading-none"
                              >
                                {comment.likesCount}
                              </span>
                            )}
                          </button>
                        </div>

                        {/* 1-Level Replies Block (Collapsed Default) */}
                        {replies.length > 0 && (
                          <div className="pl-12 space-y-3">
                            {isExpanded &&
                              replies.map((reply) => {
                                const rAuthor = resolveCommentAuthor(
                                  reply,
                                  allProfiles
                                );
                                return (
                                  <div
                                    key={reply.id}
                                    className="flex items-start gap-2.5"
                                  >
                                    <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 aspect-square border border-black/10">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={rAuthor.avatar}
                                        alt={rAuthor.username}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover object-center block"
                                      />
                                    </div>

                                    <div
                                      onClick={() => onSelectComment(comment.id)}
                                      className="flex-1 min-w-0 cursor-pointer"
                                    >
                                      <div className="flex items-center flex-wrap gap-x-1 gap-y-0.5 text-[12px] leading-[1.3]">
                                        <span className="font-semibold">
                                          {rAuthor.username}
                                        </span>
                                        {rAuthor.verified && (
                                          <VerifiedBadge size={10} />
                                        )}
                                        {reply.isAuthor && (
                                          <span
                                            style={{ color: sheetMutedHex }}
                                            className="text-[11px] font-medium"
                                          >
                                            · Author
                                          </span>
                                        )}
                                        <span
                                          style={{ color: sheetMutedHex }}
                                          className="text-[11.5px] tabular-nums"
                                        >
                                          {reply.timeAgo}
                                        </span>
                                      </div>
                                      <p
                                        className="text-[12.5px] leading-[1.35] mt-0.5 break-words whitespace-pre-line"
                                        dangerouslySetInnerHTML={{
                                          __html: formatCommentTextToHtml(
                                            reply.text,
                                            isDark
                                          ),
                                        }}
                                      />
                                      <div className="mt-1 flex items-center gap-4">
                                        <span
                                          style={{ color: sheetMutedHex }}
                                          className="text-[11.5px] font-semibold"
                                        >
                                          Reply
                                        </span>
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        onToggleReplyLike(comment.id, reply.id)
                                      }
                                      className="w-7 pt-1 flex flex-col items-center gap-0.5 shrink-0 cursor-pointer focus:outline-none"
                                      aria-label="Suka balasan"
                                    >
                                      {reply.isLiked ? (
                                        <svg
                                          className="w-[13px] h-[13px] text-rose-500"
                                          fill="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                        </svg>
                                      ) : (
                                        <svg
                                          className="w-[13px] h-[13px]"
                                          style={{ color: sheetMutedHex }}
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="1.9"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                          />
                                        </svg>
                                      )}
                                      {shouldShowLikeCount(reply.likesCount) && (
                                        <span
                                          style={{ color: sheetMutedHex }}
                                          className="text-[10.5px] font-medium tabular-nums leading-none"
                                        >
                                          {reply.likesCount}
                                        </span>
                                      )}
                                    </button>
                                  </div>
                                );
                              })}

                            {/* Collapse / Expand trigger */}
                            <button
                              type="button"
                              onClick={() => onToggleExpandReplies(comment.id)}
                              className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none group"
                            >
                              <span
                                style={{ backgroundColor: sheetMutedHex }}
                                className="w-6 h-[1px] opacity-50 shrink-0"
                                aria-hidden="true"
                              />
                              <span
                                style={{ color: sheetMutedHex }}
                                className="text-[12px] font-semibold group-hover:opacity-80"
                              >
                                {isExpanded
                                  ? 'Hide replies'
                                  : `View ${replies.length} more ${
                                      replies.length === 1 ? 'reply' : 'replies'
                                    }`}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* FOOTER: Quick Emoji Row + "Add a comment" input bar */}
            <div
              role="button"
              tabIndex={0}
              onClick={onClickComposerBar}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClickComposerBar?.();
                }
              }}
              aria-label="Edit bar komentar bawah"
              style={{
                borderTop: `1px solid ${sheetBorderHex}`,
                backgroundColor: sheetBgHex,
              }}
              className="shrink-0 cursor-pointer group focus:outline-none"
            >
              <div className="px-4 py-2 flex items-center justify-between text-[20px] leading-none">
                {COMMENT_QUICK_EMOJIS.map((emoji) => (
                  <span key={emoji} className="select-none">
                    {emoji}
                  </span>
                ))}
              </div>

              <div className="px-3.5 pb-2.5 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-black/10 shrink-0 aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={composerAvatar}
                    alt="Avatar Anda"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center block"
                  />
                </div>
                <div
                  style={{
                    backgroundColor: inputBgHex,
                    borderColor: hasDraft
                      ? isDark
                        ? '#5A5A5E'
                        : '#C7C7CC'
                      : inputBorderHex,
                    color: hasDraft ? sheetFgHex : sheetMutedHex,
                  }}
                  className="flex-1 min-w-0 min-h-[36px] pl-3.5 pr-1.5 py-1.5 rounded-full border flex items-center justify-between gap-2 text-[12.5px] transition-colors group-hover:border-[#007AFF]/60"
                >
                  <span
                    className={`min-w-0 break-words leading-snug ${
                      hasDraft ? 'font-normal' : 'truncate'
                    }`}
                  >
                    {hasDraft
                      ? content.commentComposerDraft
                      : `Add a comment for ${profile.username || 'username'}...`}
                  </span>
                  {hasDraft && (
                    <span
                      style={{ backgroundColor: '#0095F6' }}
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-white"
                      aria-hidden="true"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 19V5" />
                        <path d="m5 12 7-7 7 7" />
                      </svg>
                    </span>
                  )}
                </div>
              </div>

              {phone.osStyle !== 'none' && (
                <PhoneBottomOsBar
                  phone={phone}
                  bgHex={sheetBgHex}
                  fgHex={sheetFgHex}
                  borderHex={sheetBorderHex}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
