import type {
  FeedItem,
  FontClass,
  IGProfileState,
  PostAspectRatio,
  ReelItem,
  TaggedItem,
} from '@/types/profile';

export const WORKSPACE_STORAGE_KEY = 'narrative_fake_ig_workspace_v1';
export const LEGACY_STORAGE_KEYS = [
  'ig_profile_generator_workspace_v5',
  'ig_profile_generator_workspace_v4',
];
export const MAX_MEDIA_ITEMS = 12;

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

export function createSolidPlaceholderDataUrl(
  width = 300,
  height = 300,
  hexColor = '#CBD5E1'
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${hexColor}"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function isValidImageSrc(str: unknown): str is string {
  return (
    typeof str === 'string' &&
    (str.startsWith('data:image/') || str.startsWith('blob:'))
  );
}

export function createFeedItem(
  idx: number,
  ratio: PostAspectRatio = '4:5',
  deterministicId?: string
): FeedItem {
  const defaultViews = ['18.4K', '12.1K', '9,420'];
  const height = ratio === '1:1' ? 320 : 400;
  return {
    id:
      deterministicId ||
      `feed_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    img: createSolidPlaceholderDataUrl(320, height, PLAIN_COLORS[idx % PLAIN_COLORS.length]),
    aspectRatio: ratio,
    views: idx < 3 ? defaultViews[idx] : '4,820',
    showViews: true,
    pinned: idx === 0,
    type: idx === 0 ? 'carousel' : idx === 2 ? 'reel' : 'single',
  };
}

export function createReelItem(idx: number, deterministicId?: string): ReelItem {
  const defaultViews = [
    '124K',
    '89.2K',
    '45.1K',
    '210K',
    '19.8K',
    '64.3K',
    '32.0K',
    '15.7K',
    '102K',
    '54.1K',
    '77.9K',
    '18.2K',
  ];
  return {
    id:
      deterministicId ||
      `reel_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    img: createSolidPlaceholderDataUrl(270, 450, PLAIN_COLORS[(idx + 3) % PLAIN_COLORS.length]),
    views: defaultViews[idx % defaultViews.length],
  };
}

export function createTaggedItem(
  idx: number,
  ratio: PostAspectRatio = '4:5',
  deterministicId?: string
): TaggedItem {
  const height = ratio === '1:1' ? 320 : 400;
  return {
    id:
      deterministicId ||
      `tagged_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    img: createSolidPlaceholderDataUrl(
      320,
      height,
      PLAIN_COLORS[(idx + 6) % PLAIN_COLORS.length]
    ),
    aspectRatio: ratio,
  };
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
    feeds: [createFeedItem(0), createFeedItem(1), createFeedItem(2)],
    reels: [createReelItem(0)],
    tagged: [createTaggedItem(0), createTaggedItem(1)],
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

  const feeds: FeedItem[] = [0, 1, 2].map((idx) => ({
    id: `feed_blank_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    img: createSolidPlaceholderDataUrl(320, 400, PLAIN_COLORS[idx % PLAIN_COLORS.length]),
    aspectRatio: '4:5',
    views: '1,240',
    showViews: false,
    pinned: false,
    type: 'single',
  }));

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
      postsCount: '3',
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
    feeds,
    reels: [],
    tagged: [],
  };
}

export function normalizeProfileObject(raw: Partial<IGProfileState> | Record<string, unknown>): IGProfileState {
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

  const rawFeeds = Array.isArray(obj.feeds) ? obj.feeds : def.feeds;
  const feeds: FeedItem[] = rawFeeds.slice(0, MAX_MEDIA_ITEMS).map((f, i) => {
    const src = (f || {}) as Record<string, unknown>;
    const ratio: PostAspectRatio = src.aspectRatio === '1:1' ? '1:1' : '4:5';
    return {
      id: (src.id as string | number) || `feed_${i}_${Date.now()}`,
      img: isValidImageSrc(src.img)
        ? src.img
        : createSolidPlaceholderDataUrl(320, ratio === '1:1' ? 320 : 400, PLAIN_COLORS[i % PLAIN_COLORS.length]),
      driveFileId: typeof src.driveFileId === 'string' ? src.driveFileId : undefined,
      aspectRatio: ratio,
      views: typeof src.views === 'string' ? src.views : '4,820',
      showViews: typeof src.showViews === 'boolean' ? src.showViews : true,
      pinned: Boolean(src.pinned),
      type: (['single', 'carousel', 'reel'].includes(String(src.type))
        ? src.type
        : 'single') as 'single' | 'carousel' | 'reel',
    };
  });

  const rawReels = Array.isArray(obj.reels) ? obj.reels : def.reels;
  const reels: ReelItem[] = rawReels.slice(0, MAX_MEDIA_ITEMS).map((r, i) => {
    const src = (r || {}) as Record<string, unknown>;
    return {
      id: (src.id as string | number) || `reel_${i}_${Date.now()}`,
      img: isValidImageSrc(src.img)
        ? src.img
        : createSolidPlaceholderDataUrl(270, 450, PLAIN_COLORS[(i + 3) % PLAIN_COLORS.length]),
      driveFileId: typeof src.driveFileId === 'string' ? src.driveFileId : undefined,
      views: typeof src.views === 'string' ? src.views : '45.1K',
    };
  });

  const rawTagged = Array.isArray(obj.tagged) ? obj.tagged : def.tagged;
  const tagged: TaggedItem[] = rawTagged.slice(0, MAX_MEDIA_ITEMS).map((t, i) => {
    const src = (t || {}) as Record<string, unknown>;
    const ratio: PostAspectRatio = src.aspectRatio === '1:1' ? '1:1' : '4:5';
    return {
      id: (src.id as string | number) || `tagged_${i}_${Date.now()}`,
      img: isValidImageSrc(src.img)
        ? src.img
        : createSolidPlaceholderDataUrl(320, ratio === '1:1' ? 320 : 400, PLAIN_COLORS[(i + 6) % PLAIN_COLORS.length]),
      driveFileId: typeof src.driveFileId === 'string' ? src.driveFileId : undefined,
      aspectRatio: ratio,
    };
  });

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
      followStatus: (['follow', 'following', 'requested'].includes(
        String(rawProfile.followStatus)
      )
        ? rawProfile.followStatus
        : 'follow') as 'follow' | 'following' | 'requested',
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
    feeds,
    reels,
    tagged,
  };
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
