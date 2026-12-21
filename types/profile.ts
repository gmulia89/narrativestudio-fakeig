export type StudioMode = 'profile' | 'post';
export type PhoneOsStyle = 'ios' | 'android';
export type AndroidNavStyle = 'buttons' | 'gesture';
export type StoryRingMode = 'story' | 'close_friends' | 'none';
export type HighlightRingMode = 'normal' | 'close_friends' | 'story';
export type FollowStatus = 'follow' | 'following' | 'requested';
export type WifiMode = 'wifi' | '5g' | '4g';
export type ProfileTheme = 'light' | 'dark';
export type PreviewTab = 'feeds' | 'reels' | 'tagged';
export type PostAspectRatio = '1:1' | '4:5';
export type FeedType = 'single' | 'carousel' | 'reel';

// 4 concise main editor categories (shared across Profile and Post modes)
export type EditorCategory = 'profil' | 'konten' | 'tampilan' | 'simpan';
export type ContentSubTab = 'feeds' | 'reels' | 'tagged';
export type SaveSubTab = 'drive' | 'embed';

export type FontClass =
  | 'font-inter'
  | 'font-sf'
  | 'font-jakarta'
  | 'font-roboto'
  | 'font-poppins'
  | 'font-montserrat'
  | 'font-dmsans'
  | 'font-outfit'
  | 'font-space'
  | 'font-playfair';

export interface HighlightItem {
  id: number | string;
  title: string;
  img: string;
  driveFileId?: string;
  ring: HighlightRingMode;
}

export interface FeedItem {
  id: number | string;
  img: string;
  driveFileId?: string;
  aspectRatio: PostAspectRatio;
  views: string;
  showViews: boolean;
  pinned: boolean;
  type: FeedType;
}

export interface ReelItem {
  id: number | string;
  img: string;
  driveFileId?: string;
  views: string;
}

export interface TaggedItem {
  id: number | string;
  img: string;
  driveFileId?: string;
  aspectRatio: PostAspectRatio;
}

export interface PostSlideItem {
  id: string;
  img: string;
  aspectRatio: PostAspectRatio;
  driveFileId?: string;
}

export interface IGPostState {
  showAudio: boolean;
  audioIcon: string;
  audioText: string;
  aspectRatio: PostAspectRatio;
  photos: PostSlideItem[];
  isLiked: boolean;
  isBookmarked: boolean;
  likesCount: string;
  commentsCount: string;
  sharesCount: string;
  showLikedBy: boolean;
  likedByColor: string;
  likedByText: string;
  caption: string;
  postDateISO: string;
  postDateText: string;
}

export interface PhoneStatusConfig {
  osStyle: PhoneOsStyle;
  androidNavStyle: AndroidNavStyle;
  time: string;
  signalBars: number;
  wifiMode: WifiMode;
  batteryLevel: number;
  showBatteryPercent: boolean;
  bellBadge: boolean;
  notifCount: string;
}

export interface ProfileIdentity {
  username: string;
  displayName: string;
  verified: boolean;
  category: string;
  storyRing: StoryRingMode;
  avatar: string;
  avatarDriveFileId?: string;
  viewerAvatar: string;
  viewerAvatarDriveFileId?: string;
  viewerProfileId?: string;
  postsCount: string;
  followersCount: string;
  followingCount: string;
  followStatus: FollowStatus;
  bio: string;
  link: string;
  mutualText: string;
}

export interface HighlightsConfig {
  show: boolean;
  count: number;
  items: HighlightItem[];
}

export interface IGProfileState {
  id: string;
  fontClass: FontClass;
  profileTheme: ProfileTheme;
  activePreviewTab: PreviewTab;
  autoSyncPosts: boolean;
  showFeedViews: boolean;
  feedGridRatio: PostAspectRatio;
  taggedGridRatio: PostAspectRatio;
  phone: PhoneStatusConfig;
  profile: ProfileIdentity;
  highlightsConfig: HighlightsConfig;
  feeds: FeedItem[];
  reels: ReelItem[];
  tagged: TaggedItem[];
  post: IGPostState;
}

export interface WorkspaceState {
  activeProfileId: string;
  profiles: IGProfileState[];
}

export type CropTargetType =
  | 'avatar'
  | 'viewer_avatar'
  | 'highlight'
  | 'feed'
  | 'reel'
  | 'tagged'
  | 'post';

export interface CropRequest {
  targetType: CropTargetType;
  targetIndex: number;
}

export type DriveAssetCategory =
  | 'Photo Profile'
  | 'Highlights'
  | 'Feeds'
  | 'Reels'
  | 'Tagged'
  | 'Posts';

export type DriveFolderName = DriveAssetCategory | 'Backups';

export interface DriveBackupFile {
  id: string;
  name: string;
  modifiedTime: string;
  size?: string;
}

export interface DriveAssetItem {
  id: string;
  name: string;
  category: DriveAssetCategory | 'Lainnya';
  modifiedTime: string;
  size?: string;
}

export interface DriveUploadResult {
  fileId: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  category: DriveAssetCategory;
}
