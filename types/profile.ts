export type StudioMode =
  | 'workspace'
  | 'profiles'
  | 'profile_view'
  | 'content'
  | 'comment'
  | 'story';
export type InfoBackupTab = 'guide' | 'storage' | 'json';
export type PhoneOsStyle = 'ios' | 'android' | 'none';
export type AndroidNavStyle = 'buttons' | 'gesture';
export type StoryRingMode = 'story' | 'close_friends' | 'none';
export type HighlightRingMode = 'normal' | 'close_friends' | 'story';
export type FollowStatus = 'follow' | 'following' | 'requested' | 'private';
export type WifiMode = 'wifi' | '5g' | '4g';
export type ProfileTheme = 'light' | 'dark';
export type PreviewTab = 'feeds' | 'reels' | 'tagged';
export type PostAspectRatio = '1:1' | '4:5';
export type ContentAspectRatio = '1:1' | '4:5' | '9:15';
export type ContentKind = 'feed' | 'reel' | 'tagged';
export type FeedType = 'single' | 'carousel' | 'reel';

// Story types
export type StoryBackgroundMode = 'image' | 'gradient' | 'solid';
export type StoryTextStyle =
  | 'clean'
  | 'bubble_dark'
  | 'bubble_light'
  | 'accent'
  | 'custom';
export type StoryStickerType = 'none' | 'location' | 'mention' | 'hashtag' | 'time';
export type StoryViewerMode = 'viewer' | 'owner';

// Mobile 4-column bottom nav modes
export type MobileViewMode = 'list' | 'edit' | 'preview';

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

export interface PostSlideItem {
  id: string;
  img: string;
  aspectRatio: ContentAspectRatio;
  driveFileId?: string;
}

export type CommentAuthorSource = 'database' | 'manual';

export interface CommentReplyItem {
  id: string;
  source: CommentAuthorSource;
  profileId?: string;
  username: string;
  avatar: string;
  verified: boolean;
  isAuthor: boolean;
  text: string;
  timeAgo: string;
  likesCount: string;
  isLiked: boolean;
}

export interface CommentItem extends CommentReplyItem {
  isPinned: boolean;
  replies: CommentReplyItem[];
}

export interface ContentItem {
  id: string;
  kind: ContentKind;
  feedType: FeedType;
  pinned: boolean;
  showViews: boolean;
  views: string;
  aspectRatio: ContentAspectRatio;
  photos: PostSlideItem[];
  showAudio: boolean;
  audioIcon: string;
  audioText: string;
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
  comments?: CommentItem[];
  commentComposerProfileId?: string;
  commentComposerDraft?: string;
}

export interface StoryTextOverlay {
  id: string;
  text: string;
  style: StoryTextStyle;
  color: string;
  bgColor?: string;
  bgOpacity?: number;
  fontClass?: FontClass | '';
  size: 'sm' | 'md' | 'lg';
  fontSizePx?: number;
  align: 'left' | 'center' | 'right';
  rotationDeg?: number;
  xPercent: number;
  yPercent: number;
}

export interface StoryItem {
  id: string;
  label: string;
  backgroundMode: StoryBackgroundMode;
  backgroundValue: string;
  img: string;
  driveFileId?: string;
  progressIndex: number;
  progressTotal: number;
  timeAgo: string;
  isCloseFriends: boolean;
  showMusic: boolean;
  musicTitle: string;
  musicArtist: string;
  textOverlays: StoryTextOverlay[];
  stickerType: StoryStickerType;
  stickerText: string;
  viewerMode: StoryViewerMode;
  viewsCount: string;
  replyPlaceholder: string;
  isLiked: boolean;
  showBottomOsBar: boolean;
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
  contents: ContentItem[];
  stories: StoryItem[];
}

export interface WorkspaceState {
  activeProfileId: string;
  profiles: IGProfileState[];
}

export interface ProjectWorkspace {
  id: string;
  name: string;
  description?: string;
  accentColor?: string;
  createdAt: string;
  updatedAt: string;
  activeProfileId: string;
  profiles: IGProfileState[];
}

export interface StudioRootState {
  activeProjectId: string;
  projects: ProjectWorkspace[];
}

export type CropTargetType =
  | 'avatar'
  | 'viewer_avatar'
  | 'highlight'
  | 'feed'
  | 'reel'
  | 'tagged'
  | 'post'
  | 'story';

export interface CropRequest {
  targetType: CropTargetType;
  targetIndex: number;
  contentId?: string;
  storyId?: string;
}

export type DriveAssetCategory =
  | 'Photo Profile'
  | 'Highlights'
  | 'Feeds'
  | 'Reels'
  | 'Tagged'
  | 'Stories';

export type DriveFolderName = DriveAssetCategory | 'Backups' | 'Hasil Render JPG';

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

export interface DriveReorganizeResult {
  movedFiles: number;
  mergedFolders: number;
  removedFolders: number;
  details: string[];
}

export type CloudSyncState =
  | 'offline'
  | 'pulling'
  | 'pending'
  | 'syncing'
  | 'synced'
  | 'needs_relogin'
  | 'error';

