import type { CommentItem, CommentReplyItem, IGProfileState } from '@/types/profile';
import {
  createSolidPlaceholderDataUrl,
  isValidImageSrc,
} from '@/lib/defaults';

export interface ResolvedCommentAuthor {
  username: string;
  avatar: string;
  verified: boolean;
  isFromDeletedProfile?: boolean;
}

export function resolveCommentAuthor(
  item: Pick<CommentReplyItem, 'source' | 'profileId' | 'username' | 'avatar' | 'verified'>,
  allProfiles: IGProfileState[]
): ResolvedCommentAuthor {
  if (item.source === 'database' && item.profileId) {
    const found = allProfiles.find((p) => p.id === item.profileId);
    if (found) {
      return {
        username: found.profile.username || item.username || 'user',
        avatar: isValidImageSrc(found.profile.avatar)
          ? found.profile.avatar
          : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1'),
        verified: Boolean(found.profile.verified),
      };
    }
    return {
      username: item.username || 'user',
      avatar: isValidImageSrc(item.avatar)
        ? item.avatar
        : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1'),
      verified: Boolean(item.verified),
      isFromDeletedProfile: true,
    };
  }

  return {
    username: item.username || 'user',
    avatar: isValidImageSrc(item.avatar)
      ? item.avatar
      : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1'),
    verified: Boolean(item.verified),
  };
}

export function getSortedComments(comments: CommentItem[] = []): CommentItem[] {
  const pinned: CommentItem[] = [];
  const regular: CommentItem[] = [];
  comments.forEach((c) => {
    if (c.isPinned) pinned.push(c);
    else regular.push(c);
  });
  return [...pinned, ...regular];
}

export function formatCommentTextToHtml(rawText: string, isDark: boolean): string {
  const safe = rawText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const linkColor = isDark ? '#E0F1FF' : '#00376B';
  return safe.replace(
    /(^|[\s(])([@#][a-zA-Z0-9._]+)/g,
    `$1<span style="color:${linkColor};font-weight:500;">$2</span>`
  );
}

export async function compressAvatarFileToDataUrl(
  file: File,
  size = 160
): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Format gambar tidak valid'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;

  const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const sx = ((img.naturalWidth || img.width) - side) / 2;
  const sy = ((img.naturalHeight || img.height) - side) / 2;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

  const webp = canvas.toDataURL('image/webp', 0.82);
  if (webp.startsWith('data:image/webp')) return webp;
  return canvas.toDataURL('image/jpeg', 0.82);
}

export function shouldShowLikeCount(likesCount: string): boolean {
  const trimmed = (likesCount || '').trim();
  return trimmed !== '' && trimmed !== '0';
}
