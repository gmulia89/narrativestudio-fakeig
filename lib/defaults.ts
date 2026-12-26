import type {
  CommentAuthorSource,
  CommentItem,
  CommentReplyItem,
  ContentAspectRatio,
  ContentItem,
  ContentKind,
  FeedType,
  FontClass,
  IGProfileState,
  PostAspectRatio,
  PostSlideItem,
  ProjectWorkspace,
  StoryItem,
} from '@/types/profile';

export const PROJECTS_STORAGE_KEY = 'narrative_fake_ig_projects_v2';
export const WORKSPACE_STORAGE_KEY = 'narrative_fake_ig_workspace_v1';
export const LEGACY_STORAGE_KEYS = [
  'ig_profile_generator_workspace_v5',
  'ig_profile_generator_workspace_v4',
];
export const MAX_MEDIA_ITEMS = 24;
export const MAX_POST_SLIDES = 6;
export const MAX_STORY_ITEMS = 20;

export const PLAIN_COLORS = [
  '#E2E8F0',
  '#DDE5ED',
  '#E5E7EB',
  '#E4E4E7',
  '#E7E5E4',
  '#DBEAFE',
  '#E0E7FF',
  '#EDE9FE',
  '#FCE7F3',
  '#FFE4E6',
  '#FEF3C7',
  '#DCFCE7',
];

export const WORKSPACE_ACCENT_COLORS: { hex: string; label: string }[] = [
  { hex: '#007AFF', label: 'Biru Studio' },
  { hex: '#5856D6', label: 'Indigo' },
  { hex: '#34C759', label: 'Hijau' },
  { hex: '#FF9500', label: 'Oranye' },
  { hex: '#FF2D55', label: 'Merah Muda' },
  { hex: '#00C7BE', label: 'Toska' },
  { hex: '#636366', label: 'Abu Netral' },
];

export const STORY_GRADIENTS: { id: string; label: string; css: string }[] = [
  {
    id: 'sunset',
    label: 'Sunset IG',
    css: 'linear-gradient(155deg, #f97316 0%, #ec4899 52%, #7c3aed 100%)',
  },
  {
    id: 'midnight',
    label: 'Midnight Blue',
    css: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 55%, #312e81 100%)',
  },
  {
    id: 'forest',
    label: 'Sage Dusk',
    css: 'linear-gradient(155deg, #065f46 0%, #0f766e 50%, #1e293b 100%)',
  },
  {
    id: 'rose',
    label: 'Warm Rose',
    css: 'linear-gradient(155deg, #be123c 0%, #e11d48 48%, #f59e0b 100%)',
  },
  {
    id: 'ocean',
    label: 'Ocean Breeze',
    css: 'linear-gradient(155deg, #0284c7 0%, #2563eb 52%, #4f46e5 100%)',
  },
  {
    id: 'noir',
    label: 'Soft Noir',
    css: 'linear-gradient(165deg, #27272a 0%, #18181b 60%, #09090b 100%)',
  },
];

export const STORY_SOLID_COLORS: string[] = [
  '#1C1C1E',
  '#0F172A',
  '#1E3A8A',
  '#7C2D12',
  '#831843',
  '#14532D',
  '#581C87',
  '#475569',
];

export const FONT_OPTIONS: { value: FontClass; label: string }[] = [
  { value: 'font-inter', label: 'Inter (Default Modern)' },
  { value: 'font-sf', label: 'SF Pro / System iOS' },
  { value: 'font-jakarta', label: 'Plus Jakarta Sans' },
  { value: 'font-roboto', label: 'Roboto (Android IG)' },
  { value: 'font-poppins', label: 'Poppins' },
  { value: 'font-montserrat', label: 'Montserrat' },
  { value: 'font-dmsans', label: 'DM Sans' },
  { value: 'font-outfit', label: 'Outfit' },
  { value: 'font-space', label: 'Space Grotesk' },
  { value: 'font-playfair', label: 'Playfair Display (Editorial)' },
];

export const VIEWER_GRADIENT_PRESETS: {
  id: string;
  label: string;
  start: string;
  end: string;
  css: string;
}[] = [
  {
    id: 'sunset',
    label: 'Sunset IG',
    start: '#F97316',
    end: '#EC4899',
    css: 'linear-gradient(135deg, #F97316 0%, #EC4899 100%)',
  },
  {
    id: 'ocean',
    label: 'Ocean Blue',
    start: '#0EA5E9',
    end: '#2563EB',
    css: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)',
  },
  {
    id: 'violet',
    label: 'Violet Glow',
    start: '#8B5CF6',
    end: '#EC4899',
    css: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    start: '#10B981',
    end: '#0284C7',
    css: 'linear-gradient(135deg, #10B981 0%, #0284C7 100%)',
  },
  {
    id: 'amber',
    label: 'Warm Peach',
    start: '#F59E0B',
    end: '#EF4444',
    css: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    start: '#0F172A',
    end: '#334155',
    css: 'linear-gradient(135deg, #0F172A 0%, #334155 100%)',
  },
  {
    id: 'rose',
    label: 'Soft Rose',
    start: '#FB7185',
    end: '#C084FC',
    css: 'linear-gradient(135deg, #FB7185 0%, #C084FC 100%)',
  },
  {
    id: 'slate',
    label: 'Cool Mist',
    start: '#CBD5E1',
    end: '#64748B',
    css: 'linear-gradient(135deg, #CBD5E1 0%, #64748B 100%)',
  },
];

export function createSolidPlaceholderDataUrl(
  width = 300,
  height = 300,
  hexColor = '#CBD5E1'
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${hexColor}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createGradientPlaceholderDataUrl(
  width = 240,
  height = 240,
  startHex = '#0EA5E9',
  endHex = '#2563EB'
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${startHex}"/><stop offset="100%" stop-color="${endHex}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function isValidImageSrc(str: unknown): str is string {
  return (
    typeof str === 'string' &&
    (str.startsWith('data:image/') || str.startsWith('blob:'))
  );
}

export function createDefaultPostSlideDataUrl(
  title: string,
  subtitle: string,
  gradStart: string,
  gradEnd: string,
  ratio: ContentAspectRatio = '4:5'
): string {
  const height = ratio === '1:1' ? 800 : ratio === '9:15' ? 1280 : 1000;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${height}" viewBox="0 0 800 ${height}"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${gradStart}"/><stop offset="100%" stop-color="${gradEnd}"/></linearGradient></defs><rect width="800" height="${height}" fill="url(#g)"/><circle cx="650" cy="200" r="180" fill="rgba(255,255,255,0.12)"/><circle cx="140" cy="${
    height - 180
  }" r="240" fill="rgba(255,255,255,0.08)"/><text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="40" font-weight="bold">${title}</text><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="sans-serif" font-size="22">${subtitle}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createPostSlideItem(
  idx: number,
  ratio: ContentAspectRatio = '4:5',
  deterministicId?: string
): PostSlideItem {
  const palettes: [string, string][] = [
    ['#4f46e5', '#ec4899'],
    ['#0ea5e9', '#6366f1'],
    ['#10b981', '#0ea5e9'],
    ['#f59e0b', '#ef4444'],
    ['#8b5cf6', '#ec4899'],
    ['#334155', '#0f172a'],
  ];
  const [g1, g2] = palettes[idx % palettes.length];
  return {
    id:
      deterministicId ||
      `slide_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    img: createDefaultPostSlideDataUrl(
      `Slide ${idx + 1}`,
      `Rasio ${ratio}`,
      g1,
      g2,
      ratio
    ),
    aspectRatio: ratio,
  };
}

export function createContentItem(
  kind: ContentKind,
  idx: number,
  ratio?: ContentAspectRatio,
  deterministicId?: string
): ContentItem {
  const defaultRatio: ContentAspectRatio =
    ratio || (kind === 'reel' ? '9:15' : '4:5');
  const palettes: [string, string][] = [
    ['#4f46e5', '#ec4899'],
    ['#0ea5e9', '#6366f1'],
    ['#10b981', '#0ea5e9'],
    ['#f59e0b', '#ef4444'],
  ];
  const [g1, g2] = palettes[idx % palettes.length];
  const label =
    kind === 'reel'
      ? `Reel ${idx + 1}`
      : kind === 'tagged'
      ? `Tagged ${idx + 1}`
      : `Feed ${idx + 1}`;
  const defaultViews =
    kind === 'reel'
      ? ['124K', '89.2K', '45.1K'][idx % 3]
      : ['18.4K', '12.1K', '9,420'][idx % 3];

  return {
    id:
      deterministicId ||
      `content_${kind}_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    kind,
    feedType: kind === 'reel' ? 'reel' : 'single',
    pinned: false,
    showViews: true,
    views: defaultViews,
    aspectRatio: defaultRatio,
    photos: [
      {
        id: deterministicId
          ? `${deterministicId}_slide_0`
          : `slide_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        aspectRatio: defaultRatio,
        img: createDefaultPostSlideDataUrl(label, `Rasio ${defaultRatio}`, g1, g2, defaultRatio),
      },
    ],
    showAudio: kind === 'reel',
    audioIcon: '🎵',
    audioText: 'Original Audio',
    isLiked: false,
    isBookmarked: false,
    likesCount: kind === 'reel' ? '12.4K' : '842',
    commentsCount: kind === 'reel' ? '318' : '24',
    sharesCount: kind === 'reel' ? '94' : '11',
    showLikedBy: kind !== 'reel',
    likedByColor: '#6366f1',
    likedByText: 'Liked by *teman.cerita* and *others*',
    caption:
      kind === 'reel'
        ? 'Momen singkat yang selalu ingin diputar ulang.'
        : 'Babak baru yang tersimpan rapi di arsip cerita.',
    postDateISO: '2026-11-18',
    postDateText: '18 November 2026',
    comments: [],
  };
}

export const COMMENT_QUICK_EMOJIS = ['❤️', '🙌', '🔥', '👏', '😢', '😍', '😮', '😂'];

export function createCommentReplyItem(
  partial?: Partial<CommentReplyItem>
): CommentReplyItem {
  return {
    id:
      partial?.id ||
      `reply_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    source: partial?.source === 'database' ? 'database' : 'manual',
    profileId: partial?.profileId,
    username: partial?.username ?? '',
    avatar: partial?.avatar ?? createSolidPlaceholderDataUrl(120, 120, '#CBD5E1'),
    verified: Boolean(partial?.verified),
    isAuthor: Boolean(partial?.isAuthor),
    text: partial?.text ?? '',
    timeAgo: partial?.timeAgo ?? '1j',
    likesCount: partial?.likesCount ?? '0',
    isLiked: Boolean(partial?.isLiked),
  };
}

export function createCommentItem(partial?: Partial<CommentItem>): CommentItem {
  return {
    ...createCommentReplyItem({
      ...partial,
      id:
        partial?.id ||
        `comment_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    }),
    isPinned: Boolean(partial?.isPinned),
    replies: Array.isArray(partial?.replies) ? partial.replies : [],
  };
}

function normalizeCommentReplyItem(
  raw: unknown,
  fallbackId: string
): CommentReplyItem {
  const obj = (raw || {}) as Record<string, unknown>;
  const source: CommentAuthorSource =
    obj.source === 'database' ? 'database' : 'manual';
  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : fallbackId,
    source,
    profileId:
      typeof obj.profileId === 'string' && obj.profileId
        ? obj.profileId
        : undefined,
    username: typeof obj.username === 'string' ? obj.username : '',
    avatar: isValidImageSrc(obj.avatar)
      ? obj.avatar
      : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1'),
    verified: Boolean(obj.verified),
    isAuthor: Boolean(obj.isAuthor),
    text: typeof obj.text === 'string' ? obj.text : '',
    timeAgo: typeof obj.timeAgo === 'string' ? obj.timeAgo : '1j',
    likesCount: typeof obj.likesCount === 'string' ? obj.likesCount : '0',
    isLiked: Boolean(obj.isLiked),
  };
}

function normalizeCommentItem(raw: unknown, idx: number): CommentItem {
  const obj = (raw || {}) as Record<string, unknown>;
  const base = normalizeCommentReplyItem(obj, `comment_norm_${idx}`);
  const rawReplies = Array.isArray(obj.replies) ? obj.replies : [];
  return {
    ...base,
    isPinned: Boolean(obj.isPinned),
    replies: rawReplies
      .slice(0, 50)
      .map((r, rIdx) =>
        normalizeCommentReplyItem(r, `reply_norm_${idx}_${rIdx}`)
      ),
  };
}

export function createStoryItem(
  idx: number,
  deterministicId?: string
): StoryItem {
  const grad = STORY_GRADIENTS[idx % STORY_GRADIENTS.length];
  return {
    id:
      deterministicId ||
      `story_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    label: `Story ${idx + 1}`,
    backgroundMode: 'gradient',
    backgroundValue: grad.css,
    img: createSolidPlaceholderDataUrl(540, 960, '#1C1C1E'),
    progressIndex: 1,
    progressTotal: 1,
    timeAgo: '2j',
    isCloseFriends: false,
    showMusic: idx === 0,
    musicTitle: 'Evaluasi',
    musicArtist: 'Hindia',
    textOverlays: [
      {
        id: deterministicId ? `${deterministicId}_txt_0` : `txt_${Date.now()}_${idx}`,
        text: idx === 0 ? 'Sore yang tenang di sudut kota.' : 'Cerita baru hari ini.',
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
        yPercent: 48,
      },
    ],
    stickerType: idx === 0 ? 'location' : 'none',
    stickerText: idx === 0 ? 'BANDUNG, ID' : '',
    viewerMode: 'viewer',
    viewsCount: '248',
    replyPlaceholder: 'Kirim pesan...',
    isLiked: false,
    showBottomOsBar: true,
  };
}

export function getContentsByKind(
  profile: IGProfileState,
  kind: ContentKind
): ContentItem[] {
  return profile.contents.filter((item) => item.kind === kind);
}

export function getContentCoverImage(item: ContentItem): string {
  const first = item.photos[0]?.img;
  if (isValidImageSrc(first)) return first;
  return createSolidPlaceholderDataUrl(
    320,
    item.aspectRatio === '1:1' ? 320 : item.aspectRatio === '9:15' ? 533 : 400,
    '#CBD5E1'
  );
}

export function reorderArray<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function reorderKindInContents(
  contents: ContentItem[],
  kind: ContentKind,
  fromIndex: number,
  toIndex: number
): ContentItem[] {
  const subset = contents.filter((c) => c.kind === kind);
  const reorderedSubset = reorderArray(subset, fromIndex, toIndex);
  let cursor = 0;
  return contents.map((c) => {
    if (c.kind !== kind) return c;
    return reorderedSubset[cursor++];
  });
}

export function getDefaultProfileState(): IGProfileState {
  const defaultAvatar = createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');
  const highlights = [
    {
      id: 1,
      title: 'Wattpad',
      img: createSolidPlaceholderDataUrl(180, 180, '#E2E8F0'),
      ring: 'normal' as const,
    },
    {
      id: 2,
      title: 'TTK',
      img: createSolidPlaceholderDataUrl(180, 180, '#DDE5ED'),
      ring: 'normal' as const,
    },
    {
      id: 3,
      title: 'Dilatasi',
      img: createSolidPlaceholderDataUrl(180, 180, '#E5E7EB'),
      ring: 'normal' as const,
    },
    {
      id: 4,
      title: 'Q&A',
      img: createSolidPlaceholderDataUrl(180, 180, '#E4E4E7'),
      ring: 'normal' as const,
    },
  ];

  const contents: ContentItem[] = [
    {
      id: 'content_feed_def_0',
      kind: 'feed',
      feedType: 'carousel',
      pinned: true,
      showViews: true,
      views: '18.4K',
      aspectRatio: '4:5',
      photos: [
        {
          id: 'slide_def_0_a',
          aspectRatio: '4:5',
          img: createDefaultPostSlideDataUrl(
            'Senja di Braga',
            'Rasio 4:5 · Slide 1',
            '#4f46e5',
            '#ec4899',
            '4:5'
          ),
        },
        {
          id: 'slide_def_0_b',
          aspectRatio: '4:5',
          img: createDefaultPostSlideDataUrl(
            'Kopi & Cerita',
            'Geser untuk slide berikutnya',
            '#0ea5e9',
            '#6366f1',
            '4:5'
          ),
        },
      ],
      showAudio: true,
      audioIcon: '🎵',
      audioText: 'Hindia • Evaluasi (Original Audio)',
      isLiked: true,
      isBookmarked: false,
      likesCount: '1,240',
      commentsCount: '84',
      sharesCount: '19',
      showLikedBy: true,
      likedByColor: '#ec4899',
      likedByText: 'Liked by *nara.senja* and *1,240 others*',
      caption:
        'Senja di sudut kota Bandung selalu punya cara sendiri buat bikin rindu terasa lebih tenang. #NovelCerita #BandungVibes',
      postDateISO: '2026-11-18',
      postDateText: '18 November 2026',
    },
    {
      id: 'content_feed_def_1',
      kind: 'feed',
      feedType: 'single',
      pinned: false,
      showViews: true,
      views: '12.1K',
      aspectRatio: '4:5',
      photos: [
        {
          id: 'slide_def_1_a',
          aspectRatio: '4:5',
          img: createDefaultPostSlideDataUrl(
            'Babak Kedua',
            'Titik Tanpa Kembali',
            '#0ea5e9',
            '#2563eb',
            '4:5'
          ),
        },
      ],
      showAudio: false,
      audioIcon: '🎵',
      audioText: '',
      isLiked: false,
      isBookmarked: true,
      likesCount: '892',
      commentsCount: '41',
      sharesCount: '12',
      showLikedBy: true,
      likedByColor: '#0ea5e9',
      likedByText: 'Liked by *ruangbaca.id* and *892 others*',
      caption: 'Catatan kecil sebelum hujan turun malam ini.',
      postDateISO: '2026-11-14',
      postDateText: '14 November 2026',
    },
    {
      id: 'content_feed_def_2',
      kind: 'feed',
      feedType: 'reel',
      pinned: false,
      showViews: true,
      views: '9,420',
      aspectRatio: '4:5',
      photos: [
        {
          id: 'slide_def_2_a',
          aspectRatio: '4:5',
          img: createDefaultPostSlideDataUrl(
            'Teaser Bab 12',
            'Dilatasi Rasa',
            '#10b981',
            '#0ea5e9',
            '4:5'
          ),
        },
      ],
      showAudio: true,
      audioIcon: '🎵',
      audioText: 'Original Audio',
      isLiked: true,
      isBookmarked: false,
      likesCount: '2,108',
      commentsCount: '112',
      sharesCount: '38',
      showLikedBy: true,
      likedByColor: '#10b981',
      likedByText: 'Liked by *senja.aksara* and *2,108 others*',
      caption: 'Potongan adegan favorit dari bab terbaru. #DilatasiRasa',
      postDateISO: '2026-11-09',
      postDateText: '9 November 2026',
    },
    {
      id: 'content_reel_def_0',
      kind: 'reel',
      feedType: 'reel',
      pinned: false,
      showViews: true,
      views: '124K',
      aspectRatio: '9:15',
      photos: [
        {
          id: 'slide_reel_0_a',
          aspectRatio: '9:15',
          img: createDefaultPostSlideDataUrl(
            'Behind The Story',
            'Reel 9:15',
            '#8b5cf6',
            '#ec4899',
            '9:15'
          ),
        },
      ],
      showAudio: true,
      audioIcon: '🎵',
      audioText: 'Hindia • Secukupnya',
      isLiked: true,
      isBookmarked: false,
      likesCount: '14.2K',
      commentsCount: '520',
      sharesCount: '1.1K',
      showLikedBy: false,
      likedByColor: '#8b5cf6',
      likedByText: '',
      caption: 'Proses menulis bab terakhir sambil menunggu pagi. #Reels #Writing',
      postDateISO: '2026-11-02',
      postDateText: '2 November 2026',
    },
    {
      id: 'content_tagged_def_0',
      kind: 'tagged',
      feedType: 'single',
      pinned: false,
      showViews: false,
      views: '',
      aspectRatio: '4:5',
      photos: [
        {
          id: 'slide_tagged_0_a',
          aspectRatio: '4:5',
          img: createDefaultPostSlideDataUrl(
            'Review Pembaca',
            'Tagged Post',
            '#f59e0b',
            '#ef4444',
            '4:5'
          ),
        },
      ],
      showAudio: false,
      audioIcon: '🎵',
      audioText: '',
      isLiked: true,
      isBookmarked: false,
      likesCount: '418',
      commentsCount: '33',
      sharesCount: '7',
      showLikedBy: true,
      likedByColor: '#f59e0b',
      likedByText: 'Liked by *memoryofwind* and *418 others*',
      caption: 'Terima kasih sudah menemani sampai halaman terakhir.',
      postDateISO: '2026-10-28',
      postDateText: '28 Oktober 2026',
    },
  ];

  const stories: StoryItem[] = [
    createStoryItem(0, 'story_def_0'),
  ];

  return {
    id: 'profile_default_narrative',
    fontClass: 'font-inter',
    profileTheme: 'light',
    activePreviewTab: 'feeds',
    autoSyncPosts: true,
    showFeedViews: true,
    feedGridRatio: '4:5',
    taggedGridRatio: '4:5',
    phone: {
      osStyle: 'ios',
      androidNavStyle: 'buttons',
      time: '09:41',
      signalBars: 4,
      wifiMode: 'wifi',
      batteryLevel: 88,
      showBatteryPercent: true,
      bellBadge: true,
      notifCount: '3',
    },
    profile: {
      username: 'memoryofwind',
      displayName: 'Narrative',
      verified: true,
      category: 'Author',
      storyRing: 'story',
      avatar: defaultAvatar,
      viewerAvatar: createSolidPlaceholderDataUrl(240, 240, '#CBD5E1'),
      postsCount: '3',
      followersCount: '48.5K',
      followingCount: '124',
      followStatus: 'follow',
      bio: 'Author of Titik Tanpa Kembali, Dilatasi Rasa.',
      link: 'https://www.wattpad.com/user/memoryofwind',
      mutualText: 'senja.aksara, ruangbaca.id and 14 others',
    },
    highlightsConfig: {
      show: true,
      count: 4,
      items: highlights,
    },
    contents,
    stories,
  };
}

export function getBlankProfileState(profileNumber: number): IGProfileState {
  const blankAvatar = createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');
  const highlights = [
    {
      id: 1,
      title: 'Highlight 1',
      img: createSolidPlaceholderDataUrl(180, 180, '#E2E8F0'),
      ring: 'normal' as const,
    },
    {
      id: 2,
      title: 'Highlight 2',
      img: createSolidPlaceholderDataUrl(180, 180, '#DDE5ED'),
      ring: 'normal' as const,
    },
    {
      id: 3,
      title: 'Highlight 3',
      img: createSolidPlaceholderDataUrl(180, 180, '#E5E7EB'),
      ring: 'normal' as const,
    },
    {
      id: 4,
      title: 'Highlight 4',
      img: createSolidPlaceholderDataUrl(180, 180, '#E4E4E7'),
      ring: 'normal' as const,
    },
  ];

  return {
    id: `profile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    fontClass: 'font-inter',
    profileTheme: 'light',
    activePreviewTab: 'feeds',
    autoSyncPosts: true,
    showFeedViews: true,
    feedGridRatio: '4:5',
    taggedGridRatio: '4:5',
    phone: {
      osStyle: 'ios',
      androidNavStyle: 'buttons',
      time: '09:41',
      signalBars: 4,
      wifiMode: 'wifi',
      batteryLevel: 90,
      showBatteryPercent: true,
      bellBadge: false,
      notifCount: '',
    },
    profile: {
      username: `karakter_${profileNumber}`,
      displayName: `Tokoh Baru ${profileNumber}`,
      verified: false,
      category: '',
      storyRing: 'none',
      avatar: blankAvatar,
      viewerAvatar: createSolidPlaceholderDataUrl(240, 240, '#CBD5E1'),
      postsCount: '1',
      followersCount: '1,240',
      followingCount: '310',
      followStatus: 'follow',
      bio: '',
      link: '',
      mutualText: '',
    },
    highlightsConfig: {
      show: true,
      count: 4,
      items: highlights,
    },
    contents: [createContentItem('feed', 0, '4:5')],
    stories: [createStoryItem(0)],
  };
}

export function getNewProjectProfileState(
  profileNumber = 1,
  deterministicId?: string
): IGProfileState {
  const blankAvatar = createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');
  const highlights = [1, 2, 3, 4].map((n, i) => ({
    id: n,
    title: `Highlight ${n}`,
    img: createSolidPlaceholderDataUrl(180, 180, PLAIN_COLORS[i % PLAIN_COLORS.length]),
    ring: 'normal' as const,
  }));

  return {
    id:
      deterministicId ||
      `profile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    fontClass: 'font-inter',
    profileTheme: 'light',
    activePreviewTab: 'feeds',
    autoSyncPosts: true,
    showFeedViews: true,
    feedGridRatio: '4:5',
    taggedGridRatio: '4:5',
    phone: {
      osStyle: 'ios',
      androidNavStyle: 'buttons',
      time: '09:41',
      signalBars: 4,
      wifiMode: 'wifi',
      batteryLevel: 90,
      showBatteryPercent: true,
      bellBadge: false,
      notifCount: '',
    },
    profile: {
      username: `profile_${profileNumber}`,
      displayName: `Profile Baru ${profileNumber}`,
      verified: false,
      category: '',
      storyRing: 'none',
      avatar: blankAvatar,
      viewerAvatar: createSolidPlaceholderDataUrl(240, 240, '#CBD5E1'),
      postsCount: '0',
      followersCount: '0',
      followingCount: '0',
      followStatus: 'follow',
      bio: '',
      link: '',
      mutualText: '',
    },
    highlightsConfig: {
      show: true,
      count: 4,
      items: highlights,
    },
    contents: [],
    stories: [],
  };
}

export function getDefaultProjectState(): ProjectWorkspace {
  const defProfile = getDefaultProfileState();
  return {
    id: 'project_default_utama',
    name: 'Proyek Utama',
    description: '',
    accentColor: '#007AFF',
    createdAt: '2026-11-18T00:00:00.000Z',
    updatedAt: '2026-11-18T00:00:00.000Z',
    activeProfileId: defProfile.id,
    profiles: [defProfile],
  };
}

export function createBlankProject(
  name: string,
  deterministicId?: string
): ProjectWorkspace {
  const projId =
    deterministicId ||
    `project_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const profileId = deterministicId
    ? `${deterministicId}_profile_0`
    : undefined;
  const blankProfile = getNewProjectProfileState(1, profileId);
  const nowIso = deterministicId
    ? '2026-11-18T00:00:00.000Z'
    : new Date().toISOString();

  return {
    id: projId,
    name: name.trim() || 'Proyek Baru',
    description: '',
    accentColor: '#007AFF',
    createdAt: nowIso,
    updatedAt: nowIso,
    activeProfileId: blankProfile.id,
    profiles: [blankProfile],
  };
}

function normalizeContentItem(raw: unknown, idx: number): ContentItem {
  const src = (raw || {}) as Record<string, unknown>;
  const kind: ContentKind =
    src.kind === 'reel' || src.kind === 'tagged' ? src.kind : 'feed';
  const ratio: ContentAspectRatio =
    src.aspectRatio === '1:1'
      ? '1:1'
      : src.aspectRatio === '9:15' || kind === 'reel'
      ? '9:15'
      : '4:5';

  const rawPhotos = Array.isArray(src.photos) ? src.photos : [];
  const photos: PostSlideItem[] =
    rawPhotos.length > 0
      ? rawPhotos.slice(0, MAX_POST_SLIDES).map((item, sIdx) => {
          if (typeof item === 'string') {
            return {
              id: `slide_norm_${idx}_${sIdx}`,
              img: isValidImageSrc(item)
                ? item
                : createSolidPlaceholderDataUrl(320, ratio === '1:1' ? 320 : 400, '#CBD5E1'),
              aspectRatio: ratio,
            };
          }
          const sl = (item || {}) as Record<string, unknown>;
          const slRatio: ContentAspectRatio =
            sl.aspectRatio === '1:1'
              ? '1:1'
              : sl.aspectRatio === '9:15'
              ? '9:15'
              : ratio;
          return {
            id: typeof sl.id === 'string' && sl.id ? sl.id : `slide_norm_${idx}_${sIdx}`,
            img: isValidImageSrc(sl.img)
              ? sl.img
              : createSolidPlaceholderDataUrl(320, slRatio === '1:1' ? 320 : 400, '#CBD5E1'),
            aspectRatio: slRatio,
            driveFileId:
              typeof sl.driveFileId === 'string' ? sl.driveFileId : undefined,
          };
        })
      : [createPostSlideItem(0, ratio, `slide_norm_${idx}_0`)];

  const feedType: FeedType =
    src.feedType === 'carousel' || src.feedType === 'reel'
      ? src.feedType
      : kind === 'reel'
      ? 'reel'
      : photos.length > 1
      ? 'carousel'
      : 'single';

  return {
    id:
      typeof src.id === 'string' && src.id
        ? src.id
        : `content_${kind}_norm_${idx}`,
    kind,
    feedType,
    pinned: Boolean(src.pinned),
    showViews: typeof src.showViews === 'boolean' ? src.showViews : kind !== 'tagged',
    views: typeof src.views === 'string' ? src.views : kind === 'reel' ? '45.1K' : '4,820',
    aspectRatio: ratio,
    photos,
    showAudio: typeof src.showAudio === 'boolean' ? src.showAudio : kind === 'reel',
    audioIcon: typeof src.audioIcon === 'string' ? src.audioIcon : '🎵',
    audioText: typeof src.audioText === 'string' ? src.audioText : '',
    isLiked: Boolean(src.isLiked),
    isBookmarked: Boolean(src.isBookmarked),
    likesCount: typeof src.likesCount === 'string' ? src.likesCount : '0',
    commentsCount: typeof src.commentsCount === 'string' ? src.commentsCount : '0',
    sharesCount: typeof src.sharesCount === 'string' ? src.sharesCount : '0',
    showLikedBy: typeof src.showLikedBy === 'boolean' ? src.showLikedBy : false,
    likedByColor: typeof src.likedByColor === 'string' ? src.likedByColor : '#6366f1',
    likedByText: typeof src.likedByText === 'string' ? src.likedByText : '',
    caption: typeof src.caption === 'string' ? src.caption : '',
    postDateISO: typeof src.postDateISO === 'string' ? src.postDateISO : '2026-11-18',
    postDateText:
      typeof src.postDateText === 'string' ? src.postDateText : '18 November 2026',
    comments: Array.isArray(src.comments)
      ? src.comments
          .slice(0, 100)
          .map((item, cIdx) => normalizeCommentItem(item, cIdx))
      : [],
    commentComposerProfileId:
      typeof src.commentComposerProfileId === 'string' &&
      src.commentComposerProfileId
        ? src.commentComposerProfileId
        : undefined,
    commentComposerDraft:
      typeof src.commentComposerDraft === 'string'
        ? src.commentComposerDraft
        : '',
  };
}

function normalizeStoryItem(raw: unknown, idx: number): StoryItem {
  const src = (raw || {}) as Record<string, unknown>;
  const def = createStoryItem(idx, `story_norm_${idx}`);
  const rawOverlays = Array.isArray(src.textOverlays) ? src.textOverlays : [];

  const validFontClasses = new Set<string>(FONT_OPTIONS.map((f) => f.value));
  const textOverlays = rawOverlays.map((ov, oIdx) => {
    const o = (ov || {}) as Record<string, unknown>;
    const size = (['sm', 'md', 'lg'].includes(String(o.size)) ? o.size : 'md') as
      | 'sm'
      | 'md'
      | 'lg';
    const style = (['clean', 'bubble_dark', 'bubble_light', 'accent', 'custom'].includes(
      String(o.style)
    )
      ? o.style
      : 'bubble_light') as StoryItem['textOverlays'][number]['style'];
    const rawSizePx = Number(o.fontSizePx);
    const defaultSizePx = size === 'sm' ? 12 : size === 'lg' ? 18 : 14;
    const rawOpacity = Number(o.bgOpacity);
    const rawRot = Number(o.rotationDeg);
    const rawFont = typeof o.fontClass === 'string' ? o.fontClass : '';
    const defaultColor = style === 'bubble_light' ? '#1C1C1E' : '#FFFFFF';
    const defaultBg =
      style === 'bubble_dark'
        ? '#000000'
        : style === 'accent'
        ? '#007AFF'
        : '#FFFFFF';

    return {
      id: typeof o.id === 'string' && o.id ? o.id : `txt_norm_${idx}_${oIdx}`,
      text: typeof o.text === 'string' ? o.text : '',
      style,
      color: typeof o.color === 'string' && o.color ? o.color : defaultColor,
      bgColor: typeof o.bgColor === 'string' && o.bgColor ? o.bgColor : defaultBg,
      bgOpacity: Number.isFinite(rawOpacity)
        ? Math.min(100, Math.max(0, Math.round(rawOpacity)))
        : style === 'clean'
        ? 0
        : style === 'bubble_dark'
        ? 75
        : 95,
      fontClass: (validFontClasses.has(rawFont) ? rawFont : '') as FontClass | '',
      size,
      fontSizePx: Number.isFinite(rawSizePx) && rawSizePx > 0
        ? Math.min(42, Math.max(10, Math.round(rawSizePx)))
        : defaultSizePx,
      align: (['left', 'center', 'right'].includes(String(o.align)) ? o.align : 'center') as
        | 'left'
        | 'center'
        | 'right',
      rotationDeg: Number.isFinite(rawRot)
        ? Math.min(45, Math.max(-45, Math.round(rawRot)))
        : 0,
      xPercent: Math.min(94, Math.max(6, Number.isFinite(Number(o.xPercent)) ? Number(o.xPercent) : 50)),
      yPercent: Math.min(94, Math.max(6, Number.isFinite(Number(o.yPercent)) ? Number(o.yPercent) : 48)),
    };
  });

  return {
    id: typeof src.id === 'string' && src.id ? src.id : def.id,
    label: typeof src.label === 'string' && src.label ? src.label : def.label,
    backgroundMode: (['image', 'gradient', 'solid'].includes(String(src.backgroundMode))
      ? src.backgroundMode
      : 'gradient') as StoryItem['backgroundMode'],
    backgroundValue:
      typeof src.backgroundValue === 'string' && src.backgroundValue
        ? src.backgroundValue
        : STORY_GRADIENTS[idx % STORY_GRADIENTS.length].css,
    img: isValidImageSrc(src.img)
      ? src.img
      : createSolidPlaceholderDataUrl(540, 960, '#1C1C1E'),
    driveFileId: typeof src.driveFileId === 'string' ? src.driveFileId : undefined,
    progressIndex: Math.max(1, Number(src.progressIndex) || 1),
    progressTotal: Math.max(1, Math.min(8, Number(src.progressTotal) || 1)),
    timeAgo: typeof src.timeAgo === 'string' ? src.timeAgo : '2j',
    isCloseFriends: Boolean(src.isCloseFriends),
    showMusic: Boolean(src.showMusic),
    musicTitle: typeof src.musicTitle === 'string' ? src.musicTitle : '',
    musicArtist: typeof src.musicArtist === 'string' ? src.musicArtist : '',
    textOverlays,
    stickerType: (['none', 'location', 'mention', 'hashtag', 'time'].includes(
      String(src.stickerType)
    )
      ? src.stickerType
      : 'none') as StoryItem['stickerType'],
    stickerText: typeof src.stickerText === 'string' ? src.stickerText : '',
    viewerMode: src.viewerMode === 'owner' ? 'owner' : 'viewer',
    viewsCount: typeof src.viewsCount === 'string' ? src.viewsCount : '248',
    replyPlaceholder:
      typeof src.replyPlaceholder === 'string' ? src.replyPlaceholder : 'Kirim pesan...',
    isLiked: Boolean(src.isLiked),
    showBottomOsBar:
      typeof src.showBottomOsBar === 'boolean' ? src.showBottomOsBar : true,
  };
}

export function normalizeProfileObject(
  raw: Partial<IGProfileState> | Record<string, unknown>
): IGProfileState {
  const def = getDefaultProfileState();
  const obj = (raw || {}) as Record<string, unknown>;
  const rawPhone = (obj.phone || {}) as Record<string, unknown>;
  const rawProfile = (obj.profile || {}) as Record<string, unknown>;
  const rawHlConfig = (obj.highlightsConfig || {}) as Record<string, unknown>;

  let storyRing = String(rawProfile.storyRing || def.profile.storyRing);
  if (storyRing === 'gradient') storyRing = 'story';
  if (storyRing === 'closefriends') storyRing = 'close_friends';
  if (!['story', 'close_friends', 'none'].includes(storyRing)) storyRing = 'story';

  const avatar = isValidImageSrc(rawProfile.avatar)
    ? rawProfile.avatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');
  const viewerAvatar = isValidImageSrc(rawProfile.viewerAvatar)
    ? rawProfile.viewerAvatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');

  const rawHlItems = Array.isArray(rawHlConfig.items) ? rawHlConfig.items : [];
  const highlightsItems = [0, 1, 2, 3].map((i) => {
    const srcItem = (rawHlItems[i] || {}) as Record<string, unknown>;
    const base = def.highlightsConfig.items[i];
    return {
      id: (srcItem.id as string | number) || base.id,
      title: typeof srcItem.title === 'string' ? srcItem.title : base.title,
      img: isValidImageSrc(srcItem.img)
        ? srcItem.img
        : createSolidPlaceholderDataUrl(180, 180, PLAIN_COLORS[i % PLAIN_COLORS.length]),
      driveFileId: typeof srcItem.driveFileId === 'string' ? srcItem.driveFileId : undefined,
      ring: (['normal', 'close_friends', 'story'].includes(String(srcItem.ring))
        ? srcItem.ring
        : 'normal') as 'normal' | 'close_friends' | 'story',
    };
  });

  // Unified contents migration (v7 schema or legacy feeds/reels/tagged/post)
  let contents: ContentItem[] = [];
  if (Array.isArray(obj.contents)) {
    contents = obj.contents.slice(0, MAX_MEDIA_ITEMS).map(normalizeContentItem);
  } else {
    // Migrate legacy schema seamlessly without losing any photos or metadata
    const rawPost = (obj.post || null) as Record<string, unknown> | null;
    if (rawPost && Array.isArray(rawPost.photos) && rawPost.photos.length > 0) {
      contents.push(
        normalizeContentItem(
          {
            ...rawPost,
            id: 'content_migrated_post_0',
            kind: 'feed',
            feedType: rawPost.photos.length > 1 ? 'carousel' : 'single',
            pinned: true,
            showViews: true,
            views: '18.4K',
          },
          0
        )
      );
    }

    if (Array.isArray(obj.feeds)) {
      obj.feeds.forEach((f, i) => {
        const src = (f || {}) as Record<string, unknown>;
        const ratio: PostAspectRatio = src.aspectRatio === '1:1' ? '1:1' : '4:5';
        const img = isValidImageSrc(src.img)
          ? src.img
          : createSolidPlaceholderDataUrl(320, ratio === '1:1' ? 320 : 400, PLAIN_COLORS[i % PLAIN_COLORS.length]);
        contents.push({
          id: `content_migrated_feed_${String(src.id || i)}`,
          kind: 'feed',
          feedType: (['single', 'carousel', 'reel'].includes(String(src.type))
            ? src.type
            : 'single') as FeedType,
          pinned: Boolean(src.pinned),
          showViews: typeof src.showViews === 'boolean' ? src.showViews : true,
          views: typeof src.views === 'string' ? src.views : '4,820',
          aspectRatio: ratio,
          photos: [
            {
              id: `slide_mig_feed_${i}`,
              img,
              aspectRatio: ratio,
              driveFileId: typeof src.driveFileId === 'string' ? src.driveFileId : undefined,
            },
          ],
          showAudio: false,
          audioIcon: '🎵',
          audioText: '',
          isLiked: false,
          isBookmarked: false,
          likesCount: '420',
          commentsCount: '12',
          sharesCount: '4',
          showLikedBy: false,
          likedByColor: '#6366f1',
          likedByText: '',
          caption: '',
          postDateISO: '2026-11-18',
          postDateText: '18 November 2026',
        });
      });
    }

    if (Array.isArray(obj.reels)) {
      obj.reels.forEach((r, i) => {
        const src = (r || {}) as Record<string, unknown>;
        const img = isValidImageSrc(src.img)
          ? src.img
          : createSolidPlaceholderDataUrl(270, 450, PLAIN_COLORS[(i + 3) % PLAIN_COLORS.length]);
        contents.push({
          id: `content_migrated_reel_${String(src.id || i)}`,
          kind: 'reel',
          feedType: 'reel',
          pinned: false,
          showViews: true,
          views: typeof src.views === 'string' ? src.views : '45.1K',
          aspectRatio: '9:15',
          photos: [
            {
              id: `slide_mig_reel_${i}`,
              img,
              aspectRatio: '9:15',
              driveFileId: typeof src.driveFileId === 'string' ? src.driveFileId : undefined,
            },
          ],
          showAudio: true,
          audioIcon: '🎵',
          audioText: 'Original Audio',
          isLiked: false,
          isBookmarked: false,
          likesCount: '1,240',
          commentsCount: '48',
          sharesCount: '22',
          showLikedBy: false,
          likedByColor: '#8b5cf6',
          likedByText: '',
          caption: '',
          postDateISO: '2026-11-18',
          postDateText: '18 November 2026',
        });
      });
    }

    if (Array.isArray(obj.tagged)) {
      obj.tagged.forEach((t, i) => {
        const src = (t || {}) as Record<string, unknown>;
        const ratio: PostAspectRatio = src.aspectRatio === '1:1' ? '1:1' : '4:5';
        const img = isValidImageSrc(src.img)
          ? src.img
          : createSolidPlaceholderDataUrl(320, ratio === '1:1' ? 320 : 400, PLAIN_COLORS[(i + 6) % PLAIN_COLORS.length]);
        contents.push({
          id: `content_migrated_tagged_${String(src.id || i)}`,
          kind: 'tagged',
          feedType: 'single',
          pinned: false,
          showViews: false,
          views: '',
          aspectRatio: ratio,
          photos: [
            {
              id: `slide_mig_tagged_${i}`,
              img,
              aspectRatio: ratio,
              driveFileId: typeof src.driveFileId === 'string' ? src.driveFileId : undefined,
            },
          ],
          showAudio: false,
          audioIcon: '🎵',
          audioText: '',
          isLiked: false,
          isBookmarked: false,
          likesCount: '180',
          commentsCount: '6',
          sharesCount: '2',
          showLikedBy: false,
          likedByColor: '#f59e0b',
          likedByText: '',
          caption: '',
          postDateISO: '2026-11-18',
          postDateText: '18 November 2026',
        });
      });
    }

    if (contents.length === 0) {
      contents = def.contents;
    }
  }

  const stories: StoryItem[] = Array.isArray(obj.stories)
    ? obj.stories.slice(0, MAX_STORY_ITEMS).map(normalizeStoryItem)
    : def.stories;

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : def.id,
    fontClass: (typeof obj.fontClass === 'string' ? obj.fontClass : def.fontClass) as FontClass,
    profileTheme: obj.profileTheme === 'dark' ? 'dark' : 'light',
    activePreviewTab: (['feeds', 'reels', 'tagged'].includes(String(obj.activePreviewTab))
      ? obj.activePreviewTab
      : 'feeds') as 'feeds' | 'reels' | 'tagged',
    autoSyncPosts: typeof obj.autoSyncPosts === 'boolean' ? obj.autoSyncPosts : def.autoSyncPosts,
    showFeedViews: typeof obj.showFeedViews === 'boolean' ? obj.showFeedViews : def.showFeedViews,
    feedGridRatio: obj.feedGridRatio === '1:1' ? '1:1' : '4:5',
    taggedGridRatio: obj.taggedGridRatio === '1:1' ? '1:1' : '4:5',
    phone: {
      osStyle:
        rawPhone.osStyle === 'android'
          ? 'android'
          : rawPhone.osStyle === 'none'
          ? 'none'
          : 'ios',
      androidNavStyle:
        rawPhone.androidNavStyle === 'gesture' ? 'gesture' : 'buttons',
      time: typeof rawPhone.time === 'string' ? rawPhone.time : def.phone.time,
      signalBars: Math.min(4, Math.max(1, Number(rawPhone.signalBars) || 4)),
      wifiMode: (['wifi', '5g', '4g'].includes(String(rawPhone.wifiMode))
        ? rawPhone.wifiMode
        : 'wifi') as 'wifi' | '5g' | '4g',
      batteryLevel: Math.min(100, Math.max(5, Number(rawPhone.batteryLevel) || 88)),
      showBatteryPercent:
        typeof rawPhone.showBatteryPercent === 'boolean'
          ? rawPhone.showBatteryPercent
          : def.phone.showBatteryPercent,
      bellBadge:
        typeof rawPhone.bellBadge === 'boolean' ? rawPhone.bellBadge : def.phone.bellBadge,
      notifCount:
        typeof rawPhone.notifCount === 'string' ? rawPhone.notifCount : def.phone.notifCount,
    },
    profile: {
      username:
        typeof rawProfile.username === 'string' ? rawProfile.username : def.profile.username,
      displayName:
        typeof rawProfile.displayName === 'string'
          ? rawProfile.displayName
          : def.profile.displayName,
      verified:
        typeof rawProfile.verified === 'boolean' ? rawProfile.verified : def.profile.verified,
      category:
        typeof rawProfile.category === 'string' ? rawProfile.category : def.profile.category,
      storyRing: storyRing as 'story' | 'close_friends' | 'none',
      avatar,
      avatarDriveFileId:
        typeof rawProfile.avatarDriveFileId === 'string'
          ? rawProfile.avatarDriveFileId
          : undefined,
      viewerAvatar,
      viewerAvatarDriveFileId:
        typeof rawProfile.viewerAvatarDriveFileId === 'string'
          ? rawProfile.viewerAvatarDriveFileId
          : undefined,
      viewerProfileId:
        typeof rawProfile.viewerProfileId === 'string'
          ? rawProfile.viewerProfileId
          : undefined,
      postsCount:
        typeof rawProfile.postsCount === 'string'
          ? rawProfile.postsCount
          : def.profile.postsCount,
      followersCount:
        typeof rawProfile.followersCount === 'string'
          ? rawProfile.followersCount
          : def.profile.followersCount,
      followingCount:
        typeof rawProfile.followingCount === 'string'
          ? rawProfile.followingCount
          : def.profile.followingCount,
      followStatus: (['follow', 'following', 'requested', 'private'].includes(
        String(rawProfile.followStatus)
      )
        ? rawProfile.followStatus
        : 'follow') as 'follow' | 'following' | 'requested' | 'private',
      bio: typeof rawProfile.bio === 'string' ? rawProfile.bio : def.profile.bio,
      link: typeof rawProfile.link === 'string' ? rawProfile.link : def.profile.link,
      mutualText:
        typeof rawProfile.mutualText === 'string'
          ? rawProfile.mutualText
          : def.profile.mutualText,
    },
    highlightsConfig: {
      show:
        typeof rawHlConfig.show === 'boolean' ? rawHlConfig.show : def.highlightsConfig.show,
      count: Math.min(4, Math.max(1, Number(rawHlConfig.count) || 4)),
      items: highlightsItems,
    },
    contents,
    stories,
  };
}

function mapLegacyFontFamilyToClass(fontFamily: unknown): FontClass {
  const s = String(fontFamily || '').toLowerCase();
  if (s.includes('jakarta')) return 'font-jakarta';
  if (s.includes('dm sans')) return 'font-dmsans';
  if (s.includes('outfit')) return 'font-outfit';
  if (s.includes('roboto')) return 'font-roboto';
  return 'font-inter';
}

export function normalizeLegacyFakePostWorkspace(
  ws: Record<string, unknown>,
  idx = 0
): IGProfileState {
  const base = getBlankProfileState(idx + 1);
  const rawPhotos = Array.isArray(ws.photos) ? ws.photos : [];
  const photos: PostSlideItem[] = rawPhotos.slice(0, MAX_POST_SLIDES).map((src, i) => ({
    id: `post_legacy_${Date.now()}_${i}`,
    img: isValidImageSrc(src)
      ? src
      : createDefaultPostSlideDataUrl(`Slide ${i + 1}`, 'Rasio 4:5', '#4f46e5', '#ec4899', '4:5'),
    aspectRatio: '4:5',
  }));

  const wifiRaw = String(ws.wifiMode || 'wifi').toLowerCase();
  const wifiMode = wifiRaw === '5g' ? '5g' : wifiRaw === 'lte' || wifiRaw === '4g' ? '4g' : 'wifi';

  return {
    ...base,
    id: `profile_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
    fontClass: mapLegacyFontFamilyToClass(ws.fontFamily),
    profileTheme: ws.igTheme === 'dark' ? 'dark' : 'light',
    phone: {
      ...base.phone,
      time: typeof ws.phoneTime === 'string' ? ws.phoneTime : base.phone.time,
      signalBars: Math.min(4, Math.max(1, Number(ws.signalBars) || 4)),
      wifiMode,
      batteryLevel: Math.min(100, Math.max(5, Number(ws.batteryLevel) || 88)),
    },
    profile: {
      ...base.profile,
      username: typeof ws.username === 'string' ? ws.username : base.profile.username,
      displayName:
        typeof ws.name === 'string' && ws.name
          ? ws.name
          : String(ws.username || base.profile.displayName),
      verified: Boolean(ws.verified),
      storyRing: 'story',
      avatar: isValidImageSrc(ws.avatar) ? ws.avatar : base.profile.avatar,
    },
    contents: [
      {
        id: `content_legacy_${Date.now()}_${idx}`,
        kind: 'feed',
        feedType: photos.length > 1 ? 'carousel' : 'single',
        pinned: false,
        showViews: true,
        views: '4,820',
        aspectRatio: '4:5',
        photos: photos.length > 0 ? photos : [createPostSlideItem(0, '4:5')],
        showAudio: typeof ws.showAudio === 'boolean' ? ws.showAudio : true,
        audioIcon: typeof ws.audioIcon === 'string' ? ws.audioIcon : '🎵',
        audioText: typeof ws.audioText === 'string' ? ws.audioText : '',
        isLiked: Boolean(ws.isLiked),
        isBookmarked: Boolean(ws.isBookmarked),
        likesCount: typeof ws.likesCount === 'string' ? ws.likesCount : '0',
        commentsCount: typeof ws.commentsCount === 'string' ? ws.commentsCount : '0',
        sharesCount: typeof ws.sharesCount === 'string' ? ws.sharesCount : '0',
        showLikedBy: typeof ws.showLikedBy === 'boolean' ? ws.showLikedBy : true,
        likedByColor: typeof ws.likedByColor === 'string' ? ws.likedByColor : '#6366f1',
        likedByText: typeof ws.likedByText === 'string' ? ws.likedByText : '',
        caption: typeof ws.caption === 'string' ? ws.caption : '',
        postDateISO: typeof ws.postDateISO === 'string' ? ws.postDateISO : '2026-11-18',
        postDateText:
          typeof ws.postDateText === 'string' ? ws.postDateText : '18 November 2026',
      },
    ],
  };
}

export function parseImportedJsonToProfiles(parsed: unknown): IGProfileState[] | null {
  if (Array.isArray(parsed)) {
    return parsed.map((item) => {
      const norm = normalizeProfileObject(item as Record<string, unknown>);
      norm.id = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      return norm;
    });
  }
  if (!parsed || typeof parsed !== 'object') return null;

  const obj = parsed as Record<string, unknown>;

  if (Array.isArray(obj.profiles)) {
    return obj.profiles.map((item) => {
      const norm = normalizeProfileObject(item as Record<string, unknown>);
      norm.id = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      return norm;
    });
  }

  if ('profile' in obj) {
    const norm = normalizeProfileObject(obj);
    norm.id = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return [norm];
  }

  if (
    obj.type === 'ALL_WORKSPACES' &&
    obj.data &&
    typeof obj.data === 'object' &&
    Array.isArray((obj.data as { workspaces?: unknown[] }).workspaces)
  ) {
    const list = (obj.data as { workspaces: Record<string, unknown>[] }).workspaces;
    return list.map((ws, i) => normalizeLegacyFakePostWorkspace(ws, i));
  }

  if (
    obj.type === 'SINGLE_WORKSPACE' &&
    obj.workspace &&
    typeof obj.workspace === 'object'
  ) {
    return [
      normalizeLegacyFakePostWorkspace(obj.workspace as Record<string, unknown>, 0),
    ];
  }

  return null;
}

export function normalizeProjectObject(
  raw: unknown,
  idx = 0
): ProjectWorkspace {
  const obj = (raw || {}) as Record<string, unknown>;
  const rawProfiles = Array.isArray(obj.profiles) ? obj.profiles : [];
  const profiles =
    rawProfiles.length > 0
      ? rawProfiles.map((p) =>
          normalizeProfileObject(p as Record<string, unknown>)
        )
      : [getNewProjectProfileState(1, `profile_proj_${idx}_0`)];
  const requestedActive =
    typeof obj.activeProfileId === 'string' ? obj.activeProfileId : '';
  const activeProf =
    profiles.find((p) => p.id === requestedActive) || profiles[0];

  return {
    id:
      typeof obj.id === 'string' && obj.id
        ? obj.id
        : `project_norm_${idx}`,
    name:
      typeof obj.name === 'string' && obj.name.trim()
        ? obj.name.trim()
        : idx === 0
        ? 'Proyek Utama'
        : `Proyek ${idx + 1}`,
    description: typeof obj.description === 'string' ? obj.description : '',
    accentColor:
      typeof obj.accentColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(obj.accentColor.trim())
        ? obj.accentColor.trim()
        : '#007AFF',
    createdAt:
      typeof obj.createdAt === 'string' && obj.createdAt
        ? obj.createdAt
        : '2026-11-18T00:00:00.000Z',
    updatedAt:
      typeof obj.updatedAt === 'string' && obj.updatedAt
        ? obj.updatedAt
        : '2026-11-18T00:00:00.000Z',
    activeProfileId: activeProf.id,
    profiles,
  };
}

export function parseImportedJsonToProjects(
  parsed: unknown,
  fallbackProjectName = 'Proyek Impor'
): ProjectWorkspace[] | null {
  if (!parsed) return null;

  if (typeof parsed === 'object' && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>;

    // v8 multi-project format
    if (Array.isArray(obj.projects) && obj.projects.length > 0) {
      return obj.projects.map((proj, idx) => {
        const norm = normalizeProjectObject(proj, idx);
        norm.id = `project_${Date.now()}_${idx}_${Math.random()
          .toString(36)
          .slice(2, 6)}`;
        return norm;
      });
    }

    // v8 single project wrapper
    if (obj.project && typeof obj.project === 'object') {
      const norm = normalizeProjectObject(obj.project, 0);
      norm.id = `project_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      return [norm];
    }
  }

  // Fallback: legacy single-workspace or single-profile backups -> wrap into a Proyek
  const profiles = parseImportedJsonToProfiles(parsed);
  if (!profiles || profiles.length === 0) return null;

  const nowIso = new Date().toISOString();
  return [
    {
      id: `project_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: fallbackProjectName,
      description: '',
      accentColor: '#007AFF',
      createdAt: nowIso,
      updatedAt: nowIso,
      activeProfileId: profiles[0].id,
      profiles,
    },
  ];
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '';
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const day = parseInt(parts[2], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  const monthName = months[monthIdx];
  const year = parts[0];
  if (!day || !monthName || !year) return isoDate;
  return `${day} ${monthName} ${year}`;
}

export function formatLikedByToHtml(text: string): string {
  if (!text) return '';
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(/\*([^*]+)\*/g, '<strong style="font-weight:700;">$1</strong>');
}

export function formatCleanIGLink(urlStr: string): string {
  if (!urlStr) return '';
  return urlStr.trim().replace(/^https?:\/\/(www\.)?/i, '');
}

export function escapeHtmlText(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatBioToHtml(text: string, isDark: boolean): string {
  if (!text) return '';
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const linkHex = isDark ? '#E0F1FF' : '#00376B';
  return escaped.replace(
    /([#@][\w.]+)/g,
    `<span style="color: ${linkHex}; font-weight: 500;">$1</span>`
  );
}

export function getPhoneFontClassName(fontClass: FontClass): string {
  const map: Record<FontClass, string> = {
    'font-inter': 'ig-font-inter',
    'font-sf': 'ig-font-sf',
    'font-jakarta': 'ig-font-jakarta',
    'font-roboto': 'ig-font-roboto',
    'font-poppins': 'ig-font-poppins',
    'font-montserrat': 'ig-font-montserrat',
    'font-dmsans': 'ig-font-dmsans',
    'font-outfit': 'ig-font-outfit',
    'font-space': 'ig-font-space',
    'font-playfair': 'ig-font-playfair',
  };
  return map[fontClass] || 'ig-font-inter';
}

export function getFontFamilyCssRule(fontClass: FontClass): string {
  const map: Record<FontClass, string> = {
    'font-sf':
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    'font-inter': "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    'font-jakarta': "'Plus Jakarta Sans', sans-serif",
    'font-poppins': "'Poppins', sans-serif",
    'font-roboto': "'Roboto', sans-serif",
    'font-montserrat': "'Montserrat', sans-serif",
    'font-outfit': "'Outfit', sans-serif",
    'font-dmsans': "'DM Sans', sans-serif",
    'font-space': "'Space Grotesk', sans-serif",
    'font-playfair': "'Playfair Display', serif",
  };
  return map[fontClass] || map['font-inter'];
}

export function hexToRgba(hex: string, opacityPercent = 100): string {
  const clean = (hex || '#FFFFFF').trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = Number.isFinite(num) ? (num >> 16) & 255 : 255;
  const g = Number.isFinite(num) ? (num >> 8) & 255 : 255;
  const b = Number.isFinite(num) ? num & 255 : 255;
  const a = Math.min(1, Math.max(0, opacityPercent / 100));
  return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(2))})`;
}
