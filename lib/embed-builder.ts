import type {
  ContentItem,
  IGProfileState,
  PhoneStatusConfig,
  PreviewTab,
  StoryItem,
} from '@/types/profile';
import {
  createSolidPlaceholderDataUrl,
  escapeHtmlText,
  formatBioToHtml,
  formatCleanIGLink,
  formatLikedByToHtml,
  getContentCoverImage,
  getContentsByKind,
  getFontFamilyCssRule,
  hexToRgba,
  isValidImageSrc,
} from './defaults';

export interface EmbedBuildOptions {
  frameStyle: 'phone' | 'card';
  heightMode: 'auto' | '720' | '790';
  defaultTab: PreviewTab;
}

function buildEmbedOsStatusBarHtml(
  phone: PhoneStatusConfig,
  bgHex: string,
  fgHex: string,
  compact = false
): string {
  if (phone.osStyle === 'none') return '';
  const osStyle = phone.osStyle === 'android' ? 'android' : 'ios';
  const barsCount = Math.min(4, Math.max(1, phone.signalBars || 4));
  const battLevel = Math.min(100, Math.max(5, phone.batteryLevel || 88));
  const timeStr = escapeHtmlText(phone.time || '09:41');
  const uid = Math.random().toString(36).slice(2, 7);

  if (osStyle === 'android') {
    const triFillWidth = (barsCount / 4) * 11 + 1.5;
    const battFillHeight = Math.max(1.5, (10.2 * battLevel) / 100);
    const battFillY = 2.9 + (10.2 - battFillHeight);
    const andrBattColor = battLevel <= 15 ? '#EA4335' : fgHex;
    const netHtml =
      phone.wifiMode === 'wifi'
        ? `<svg width="15" height="12" viewBox="0 0 16 12" fill="none" style="display:block;"><circle cx="8" cy="9.5" r="1.15" fill="${fgHex}"/><path d="M5.1 7.6a4.2 4.2 0 0 1 5.8 0" stroke="${fgHex}" stroke-width="1.55" stroke-linecap="round"/><path d="M2.7 5.2a7.6 7.6 0 0 1 10.6 0" stroke="${fgHex}" stroke-width="1.55" stroke-linecap="round"/><path d="M0.6 2.9a10.8 10.8 0 0 1 14.8 0" stroke="${fgHex}" stroke-width="1.55" stroke-linecap="round"/></svg>`
        : `<span style="font-size:10.5px;font-weight:700;line-height:1;">${
            phone.wifiMode === '5g' ? '5G' : 'LTE'
          }</span>`;

    return `
      <div style="height:${compact ? 36 : 40}px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;background:${bgHex};color:${fgHex};flex-shrink:0;">
        <div style="font-size:13px;font-weight:500;line-height:1;">${timeStr}</div>
        <div style="display:flex;align-items:center;gap:5px;">
          ${netHtml}
          <svg width="13" height="12" viewBox="0 0 14 13" style="display:block;">
            <defs><clipPath id="emb-sig-${uid}"><rect x="0" y="0" width="${triFillWidth}" height="13"/></clipPath></defs>
            <path d="M1.5 11.5 12.5 1.2v10.3H1.5Z" fill="${fgHex}" fill-opacity="0.28"/>
            <path d="M1.5 11.5 12.5 1.2v10.3H1.5Z" fill="${fgHex}" clip-path="url(#emb-sig-${uid})"/>
          </svg>
          <div style="display:flex;align-items:center;gap:3px;">
            ${
              phone.showBatteryPercent
                ? `<span style="font-size:11px;font-weight:500;line-height:1;">${battLevel}%</span>`
                : ''
            }
            <svg width="9" height="14" viewBox="0 0 10 15" style="display:block;">
              <rect x="3.2" y="0.6" width="3.6" height="1.5" rx="0.5" fill="${fgHex}" fill-opacity="0.45"/>
              <rect x="1.2" y="2.2" width="7.6" height="11.8" rx="1.5" fill="${fgHex}" fill-opacity="0.28"/>
              <rect x="1.2" y="${battFillY}" width="7.6" height="${battFillHeight}" rx="1.2" fill="${andrBattColor}"/>
            </svg>
          </div>
        </div>
      </div>`;
  }

  const iosBattFillW = (22.5 * battLevel) / 100;
  const iosBattColor = battLevel <= 15 ? '#FF3B30' : fgHex;
  const iosBarsSvg = [
    { x: 0.5, y: 6.5, h: 4.5 },
    { x: 4.8, y: 4.6, h: 6.4 },
    { x: 9.1, y: 2.5, h: 8.5 },
    { x: 13.4, y: 0.4, h: 10.6 },
  ]
    .map(
      (b, idx) =>
        `<rect x="${b.x}" y="${b.y}" width="3" height="${b.h}" rx="1.1" fill="${fgHex}" fill-opacity="${
          idx < barsCount ? '1' : '0.28'
        }"/>`
    )
    .join('');

  const iosNetHtml =
    phone.wifiMode === 'wifi'
      ? `<svg width="16" height="12" viewBox="0 0 16 12" fill="none" style="display:block;"><circle cx="8" cy="10.2" r="1.25" fill="${fgHex}"/><path d="M5.15 7.7a4.1 4.1 0 0 1 5.7 0" stroke="${fgHex}" stroke-width="1.55" stroke-linecap="round"/><path d="M2.8 5.2a7.5 7.5 0 0 1 10.4 0" stroke="${fgHex}" stroke-width="1.55" stroke-linecap="round"/><path d="M0.75 2.8a10.6 10.6 0 0 1 14.5 0" stroke="${fgHex}" stroke-width="1.55" stroke-linecap="round"/></svg>`
      : `<span style="font-size:11px;font-weight:700;line-height:1;">${
          phone.wifiMode === '5g' ? '5G' : 'LTE'
        }</span>`;

  const iosBattSvg = phone.showBatteryPercent
    ? `<svg width="27" height="13" viewBox="0 0 27 13" style="display:block;">
        <defs>
          <clipPath id="emb-ios-sh-${uid}"><rect x="0.5" y="0.5" width="22.5" height="12" rx="3.8"/></clipPath>
          <clipPath id="emb-ios-fl-${uid}"><rect x="0.5" y="0.5" width="${iosBattFillW}" height="12"/></clipPath>
        </defs>
        <rect x="0.5" y="0.5" width="22.5" height="12" rx="3.8" fill="${fgHex}" fill-opacity="0.34"/>
        <rect x="0.5" y="0.5" width="${iosBattFillW}" height="12" fill="${iosBattColor}" clip-path="url(#emb-ios-sh-${uid})"/>
        <text x="11.75" y="6.8" text-anchor="middle" dominant-baseline="central" font-size="8.6" font-weight="700" font-family="-apple-system, BlinkMacSystemFont, sans-serif" fill="${fgHex}">${battLevel}</text>
        <text x="11.75" y="6.8" text-anchor="middle" dominant-baseline="central" font-size="8.6" font-weight="700" font-family="-apple-system, BlinkMacSystemFont, sans-serif" fill="${bgHex}" clip-path="url(#emb-ios-fl-${uid})">${battLevel}</text>
        <path d="M24.2 4.3v4.4a1.65 1.65 0 0 0 1.25-1.55V5.85a1.65 1.65 0 0 0-1.25-1.55Z" fill="${fgHex}" fill-opacity="0.4"/>
      </svg>`
    : `<svg width="27" height="13" viewBox="0 0 27 13" style="display:block;">
        <rect x="0.75" y="0.75" width="22" height="11.5" rx="3.6" fill="none" stroke="${fgHex}" stroke-opacity="0.38" stroke-width="1.15"/>
        <rect x="2.3" y="2.3" width="${Math.max(2, (18.9 * battLevel) / 100)}" height="8.4" rx="2" fill="${iosBattColor}"/>
        <path d="M24.2 4.3v4.4a1.65 1.65 0 0 0 1.25-1.55V5.85a1.65 1.65 0 0 0-1.25-1.55Z" fill="${fgHex}" fill-opacity="0.4"/>
      </svg>`;

  return `
    <div style="height:${compact ? 40 : 44}px;padding:0 22px;display:flex;align-items:center;justify-content:space-between;background:${bgHex};color:${fgHex};flex-shrink:0;">
      <div style="font-size:15px;font-weight:600;letter-spacing:-0.02em;line-height:1;">${timeStr}</div>
      <div style="display:flex;align-items:center;gap:5.5px;">
        <svg width="18" height="11" viewBox="0 0 18 11" style="display:block;">${iosBarsSvg}</svg>
        ${iosNetHtml}
        ${iosBattSvg}
      </div>
    </div>`;
}

function buildEmbedOsBottomBarHtml(
  phone: PhoneStatusConfig,
  bgHex: string,
  fgHex: string,
  borderHex: string
): string {
  if (phone.osStyle === 'none') return '';
  if (phone.osStyle === 'android') {
    if (phone.androidNavStyle === 'gesture') {
      return `<div style="height:18px;background:${bgHex};display:flex;align-items:center;justify-content:center;flex-shrink:0;"><div style="width:96px;height:3.5px;border-radius:999px;background:${fgHex};opacity:0.62;"></div></div>`;
    }
    return `
      <div style="height:36px;padding:0 56px;background:${bgHex};border-top:1px solid ${borderHex};display:flex;align-items:center;justify-content:space-between;flex-shrink:0;">
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" style="opacity:0.65;"><rect x="1.5" y="1.5" width="11" height="11" rx="2.3" stroke="${fgHex}" stroke-width="1.6"/></svg>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style="opacity:0.65;"><circle cx="7" cy="7" r="5.3" stroke="${fgHex}" stroke-width="1.6"/></svg>
        <svg width="13" height="14" viewBox="0 0 14 14" fill="none" style="opacity:0.65;"><path d="M10.8 2.2 3.2 7l7.6 4.8V2.2Z" stroke="${fgHex}" stroke-width="1.6" stroke-linejoin="round"/></svg>
      </div>`;
  }
  return `<div style="height:20px;background:${bgHex};display:flex;align-items:center;justify-content:center;padding:4px 0 6px;flex-shrink:0;"><div style="width:126px;height:4.5px;border-radius:999px;background:${fgHex};opacity:0.85;"></div></div>`;
}

export function buildStandaloneHtmlString(
  appState: IGProfileState,
  options: EmbedBuildOptions
): string {
  const isDark = appState.profileTheme === 'dark';
  const bgHex = isDark ? '#000000' : '#ffffff';
  const fgHex = isDark ? '#ffffff' : '#000000';
  const borderHex = isDark ? '#262626' : '#e2e8f0';
  const subTextHex = isDark ? '#a3a3a3' : '#737373';
  const linkHex = isDark ? '#E0F1FF' : '#00376B';
  const secBtnBg = isDark ? '#262626' : '#EFEFEF';
  const secBtnFg = isDark ? '#ffffff' : '#000000';

  const { frameStyle, heightMode, defaultTab } = options;
  const fontFamilyRule = getFontFamilyCssRule(appState.fontClass);

  const validAvatar = isValidImageSrc(appState.profile.avatar)
    ? appState.profile.avatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');
  const validViewerAvatar = isValidImageSrc(appState.profile.viewerAvatar)
    ? appState.profile.viewerAvatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');

  const storyGradientCss =
    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)';
  const closeFriendsGreenCss = 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)';

  const avatarRingBg =
    appState.profile.storyRing === 'story'
      ? storyGradientCss
      : appState.profile.storyRing === 'close_friends'
      ? closeFriendsGreenCss
      : isDark
      ? '#262626'
      : '#dbdbdb';
  const avatarRingPx = appState.profile.storyRing === 'none' ? 1 : 3;
  const avatarGapPx = appState.profile.storyRing === 'none' ? 0 : 2;

  const statusBarHtml =
    frameStyle === 'phone'
      ? buildEmbedOsStatusBarHtml(appState.phone, bgHex, fgHex, false)
      : '';

  let bellBadgeHtml = '';
  if (appState.phone.bellBadge) {
    const cnt = (appState.phone.notifCount || '').trim();
    if (cnt) {
      bellBadgeHtml = `<span style="position:absolute;top:-5px;right:-5px;min-width:16px;height:16px;padding:0 3px;border-radius:999px;background:#FF3040;color:#fff;border:2px solid ${bgHex};font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center;">${escapeHtmlText(
        cnt
      )}</span>`;
    } else {
      bellBadgeHtml = `<span style="position:absolute;top:0;right:0;width:9px;height:9px;border-radius:999px;background:#FF3040;border:2px solid ${bgHex};"></span>`;
    }
  }

  const verifiedSvg = appState.profile.verified
    ? `<span style="color:#0095F6;display:inline-flex;flex-shrink:0;">
        <svg style="width:16px;height:16px;" viewBox="0 0 40 40" fill="currentColor">
          <path d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z" fill-rule="evenodd"/>
        </svg>
      </span>`
    : '';

  const isPrivateProfile = appState.profile.followStatus === 'private';
  const isRequestedProfile = appState.profile.followStatus === 'requested';
  const isLockedPrivate = isPrivateProfile || isRequestedProfile;
  const isFollowingProfile = appState.profile.followStatus === 'following';

  let followBtnStyle = `background:#0095F6;color:#ffffff;`;
  let followBtnContent = `<span>Follow</span>`;
  if (isFollowingProfile) {
    followBtnStyle = `background:${secBtnBg};color:${secBtnFg};`;
    followBtnContent = `<span>Following</span><svg style="width:14px;height:14px;" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>`;
  } else if (isRequestedProfile) {
    followBtnStyle = `background:${secBtnBg};color:${secBtnFg};`;
    followBtnContent = `<span>Requested</span>`;
  }

  let highlightsHtml = '';
  if (appState.highlightsConfig.show && !isLockedPrivate) {
    const hlCount = Math.min(4, Math.max(1, appState.highlightsConfig.count || 4));
    const hlItems = appState.highlightsConfig.items.slice(0, hlCount);
    const ringBorderHex = isDark ? '#363636' : '#dbdbdb';

    const circlesHtml = hlItems
      .map((item) => {
        const hlRingBg =
          item.ring === 'close_friends'
            ? closeFriendsGreenCss
            : item.ring === 'story'
            ? storyGradientCss
            : ringBorderHex;
        const hlRingPx = item.ring === 'normal' ? 1 : 2;
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:68px;">
            <div style="position:relative;background:${hlRingBg};width:64px;height:64px;border-radius:999px;flex-shrink:0;">
              <div style="position:absolute;inset:${hlRingPx}px;background:${bgHex};border-radius:999px;overflow:hidden;">
                <div style="position:absolute;inset:2px;border-radius:999px;overflow:hidden;">
                  <img src="${item.img}" alt="${escapeHtmlText(
          item.title
        )}" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;">
                </div>
              </div>
            </div>
            <span style="font-size:11px;max-width:68px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;">${escapeHtmlText(
              item.title || 'Highlight'
            )}</span>
          </div>`;
      })
      .join('');

    highlightsHtml = `<div style="padding:10px 18px;display:flex;justify-content:${
      hlCount === 4 ? 'space-between' : 'space-around'
    };align-items:center;">${circlesHtml}</div>`;
  }

  const feedItems = getContentsByKind(appState, 'feed');
  const reelItems = getContentsByKind(appState, 'reel');
  const taggedItems = getContentsByKind(appState, 'tagged');
  const effectivePostsCount = appState.autoSyncPosts
    ? String(feedItems.length)
    : appState.profile.postsCount || '0';

  const privateLockHtml = `<div style="grid-column:span 3;padding:56px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
    <div style="width:62px;height:62px;border-radius:999px;border:1.8px solid ${fgHex};opacity:0.85;display:flex;align-items:center;justify-content:center;margin-bottom:14px;">
      <svg style="width:28px;height:28px;" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
    </div>
    <div style="font-weight:700;font-size:15px;letter-spacing:-0.01em;">This Profile is Private.</div>
    <div style="color:${subTextHex};font-size:12.5px;line-height:1.4;margin-top:4px;max-width:230px;">Follow to see their Photos and Videos.</div>
  </div>`;

  const feedTileRatio = appState.feedGridRatio === '1:1' ? '1/1' : '4/5';
  const feedsItemsHtml = isLockedPrivate
    ? privateLockHtml
    : feedItems.length === 0
    ? `<div style="grid-column:span 3;padding:48px 20px;text-align:center;color:${subTextHex};font-size:13px;">No Posts Yet</div>`
    : feedItems
          .map((item) => {
            let badgeTopRight = '';
            if (item.pinned) {
              badgeTopRight = `<svg style="width:14px;height:14px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.6));" fill="currentColor" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>`;
            } else if (item.feedType === 'carousel' || item.photos.length > 1) {
              badgeTopRight = `<svg style="width:14px;height:14px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.6));" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H9c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4 16H5V9H3v10c0 1.1.9 2 2 2h10v-2z"/></svg>`;
            } else if (item.feedType === 'reel') {
              badgeTopRight = `<svg style="width:14px;height:14px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.6));" fill="currentColor" viewBox="0 0 24 24"><path d="M17 3H7a4 4 0 00-4 4v10a4 4 0 004 4h10a4 4 0 004-4V7a4 4 0 00-4-4zm-7 12.5v-7l6 3.5-6 3.5z"/></svg>`;
            }

            const showEye =
              appState.showFeedViews !== false &&
              item.showViews !== false &&
              item.views &&
              item.views.trim() !== '';
            const eyeHtml = showEye
              ? `
              <div style="position:absolute;inset:auto 0 0 0;height:28px;background:linear-gradient(to top,rgba(0,0,0,0.55),transparent);pointer-events:none;"></div>
              <div style="position:absolute;bottom:5px;left:6px;display:flex;align-items:center;gap:4px;color:#fff;font-size:11px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,0.85);">
                <svg style="width:13px;height:13px;" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><circle cx="12" cy="12" r="3"/></svg>
                <span>${escapeHtmlText(item.views)}</span>
              </div>`
              : '';

            return `
              <div style="position:relative;aspect-ratio:${feedTileRatio};background:#e2e8f0;overflow:hidden;">
                <img src="${getContentCoverImage(item)}" alt="Feed" style="width:100%;height:100%;object-fit:cover;display:block;">
                <div style="position:absolute;top:6px;right:6px;">${badgeTopRight}</div>
                ${eyeHtml}
              </div>`;
          })
          .join('');

  const reelsItemsHtml = isLockedPrivate
    ? privateLockHtml
    : reelItems.length === 0
    ? `<div style="grid-column:span 3;padding:48px 20px;text-align:center;color:${subTextHex};font-size:13px;">No Reels Yet</div>`
    : reelItems
          .map(
            (item) => `
          <div style="position:relative;aspect-ratio:9/15;background:#e2e8f0;overflow:hidden;">
            <img src="${getContentCoverImage(item)}" alt="Reel" style="width:100%;height:100%;object-fit:cover;display:block;">
            <div style="position:absolute;inset:auto 0 0 0;height:34px;background:linear-gradient(to top,rgba(0,0,0,0.6),transparent);pointer-events:none;"></div>
            <div style="position:absolute;bottom:6px;left:7px;display:flex;align-items:center;gap:4px;color:#fff;font-size:11.5px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,0.85);">
              <svg style="width:12px;height:12px;" fill="currentColor" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>${escapeHtmlText(item.views || '0')}</span>
            </div>
          </div>`
          )
          .join('');

  const taggedTileRatio = appState.taggedGridRatio === '1:1' ? '1/1' : '4/5';
  const taggedItemsHtml = isLockedPrivate
    ? privateLockHtml
    : taggedItems.length === 0
    ? `<div style="grid-column:span 3;padding:48px 20px;text-align:center;color:${subTextHex};font-size:13px;">No Tagged Photos Yet</div>`
    : taggedItems
          .map(
            (item) => `
          <div style="position:relative;aspect-ratio:${taggedTileRatio};background:#e2e8f0;overflow:hidden;">
            <img src="${getContentCoverImage(item)}" alt="Tagged" style="width:100%;height:100%;object-fit:cover;display:block;">
          </div>`
          )
          .join('');

  const bottomNavHtml =
    frameStyle === 'phone'
      ? `
    <div style="background:${bgHex};color:${fgHex};border-top:1px solid ${borderHex};flex-shrink:0;">
      <div style="height:44px;padding:0 24px;display:flex;align-items:center;justify-content:space-between;">
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="1.95" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5.2v-6.2H9.2V21H4a1 1 0 0 1-1-1v-9.8Z"/></svg>
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5.2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4.5"/><line x1="3" y1="8.2" x2="21" y2="8.2"/><line x1="8.5" y1="3" x2="10.8" y2="8.2"/><line x1="14.2" y1="3" x2="16.5" y2="8.2"/><polygon points="10.2 11.5 15.2 14.5 10.2 17.5 10.2 11.5" fill="currentColor"/></svg>
        <div style="width:24px;height:24px;border-radius:999px;overflow:hidden;border:1.5px solid ${fgHex};">
          <img src="${validViewerAvatar}" alt="Profile" style="width:100%;height:100%;object-fit:cover;display:block;">
        </div>
      </div>
      ${buildEmbedOsBottomBarHtml(appState.phone, bgHex, fgHex, borderHex)}
    </div>`
      : '';

  const containerHeightCss =
    heightMode === 'auto' ? 'height:auto;' : `height:${heightMode}px;`;
  const scrollAreaCss =
    heightMode === 'auto' ? 'overflow:visible;' : 'flex:1;overflow-y:auto;';
  const outerBezelCss =
    frameStyle === 'phone'
      ? 'border-radius:38px;box-shadow:0 20px 45px -10px rgba(15,23,42,0.28), 0 0 0 8px #1e293b;'
      : `border-radius:18px;border:1px solid ${borderHex};box-shadow:0 10px 25px -5px rgba(15,23,42,0.1);`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtmlText(appState.profile.displayName || appState.profile.username)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Inter:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&family=Playfair+Display:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: transparent;
    font-family: ${fontFamilyRule};
    display: flex;
    justify-content: center;
    padding: 12px;
    -webkit-font-smoothing: antialiased;
  }
  .ig-embed-shell {
    width: 100%;
    max-width: 375px;
    ${containerHeightCss}
    background: ${bgHex};
    color: ${fgHex};
    ${outerBezelCss}
    display: flex;
    flex-direction: column;
    overflow: hidden;
    position: relative;
    user-select: none;
  }
  .ig-scroll-body::-webkit-scrollbar { display: none; }
  .ig-scroll-body { -ms-overflow-style: none; scrollbar-width: none; ${scrollAreaCss} }
  .ig-tab-btn {
    background: transparent;
    border: none;
    border-bottom: 1.5px solid transparent;
    color: ${fgHex};
    opacity: 0.4;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: opacity 0.15s ease, border-color 0.15s ease;
  }
  .ig-tab-btn.active {
    border-bottom-color: ${fgHex};
    opacity: 1;
  }
  .ig-grid {
    display: none;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5px;
  }
  .ig-grid.active {
    display: grid;
  }
</style>
</head>
<body>
  <div class="ig-embed-shell">
    ${statusBarHtml}
    <div style="height:44px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;background:${bgHex};color:${fgHex};flex-shrink:0;">
      <div style="display:flex;align-items:center;gap:12px;min-width:0;">
        ${
          appState.phone.osStyle === 'android'
            ? `<svg style="width:22px;height:22px;flex-shrink:0;" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`
            : `<svg style="width:23px;height:23px;flex-shrink:0;" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M15.5 19 8.5 12l7-7"/></svg>`
        }
        <div style="display:flex;align-items:center;gap:4px;overflow:hidden;">
          <span style="font-weight:700;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtmlText(
            appState.profile.username || 'memoryofwind'
          )}</span>
          ${verifiedSvg}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:15px;flex-shrink:0;">
        <div style="position:relative;">
          <svg style="width:22px;height:22px;" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
          ${bellBadgeHtml}
        </div>
        ${
          appState.phone.osStyle === 'android'
            ? `<svg style="width:20px;height:20px;" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="18.5" r="1.75"/></svg>`
            : `<svg style="width:20px;height:20px;" fill="currentColor" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="18.5" cy="12" r="1.65"/></svg>`
        }
      </div>
    </div>

    <div class="ig-scroll-body">
      <div style="padding:8px 16px 10px;display:flex;align-items:center;gap:22px;">
        <div style="position:relative;background:${avatarRingBg};width:84px;height:84px;border-radius:999px;flex-shrink:0;">
          <div style="position:absolute;inset:${avatarRingPx}px;background:${
            avatarGapPx > 0 ? bgHex : 'transparent'
          };border-radius:999px;overflow:hidden;">
            <div style="position:absolute;inset:${avatarGapPx}px;border-radius:999px;overflow:hidden;">
              <img src="${validAvatar}" alt="Avatar" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;">
            </div>
          </div>
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;font-size:14px;margin-bottom:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtmlText(
            appState.profile.displayName || ''
          )}</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);">
            <div>
              <div style="font-weight:700;font-size:15px;">${escapeHtmlText(
                effectivePostsCount
              )}</div>
              <div style="font-size:12px;opacity:0.8;">posts</div>
            </div>
            <div>
              <div style="font-weight:700;font-size:15px;">${escapeHtmlText(
                appState.profile.followersCount || '0'
              )}</div>
              <div style="font-size:12px;opacity:0.8;">followers</div>
            </div>
            <div>
              <div style="font-weight:700;font-size:15px;">${escapeHtmlText(
                appState.profile.followingCount || '0'
              )}</div>
              <div style="font-size:12px;opacity:0.8;">following</div>
            </div>
          </div>
        </div>
      </div>

      <div style="padding:0 16px;font-size:13px;line-height:1.36;">
        ${
          appState.profile.category
            ? `<div style="color:${subTextHex};font-size:12.5px;margin-bottom:2px;">${escapeHtmlText(
                appState.profile.category
              )}</div>`
            : ''
        }
        <div style="white-space:pre-line;word-break:break-word;">${formatBioToHtml(
          appState.profile.bio,
          isDark
        )}</div>
        ${
          appState.profile.link
            ? `<div style="padding-top:4px;display:flex;align-items:center;gap:5px;color:${linkHex};font-weight:600;">
                <svg style="width:14px;height:14px;flex-shrink:0;transform:rotate(-45deg);" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtmlText(
                  formatCleanIGLink(appState.profile.link)
                )}</span>
              </div>`
            : ''
        }
        ${
          appState.profile.mutualText
            ? `<div style="padding-top:8px;display:flex;align-items:center;gap:7px;font-size:11.5px;">
                <span style="opacity:0.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Followed by <strong style="opacity:1;">${escapeHtmlText(
                  appState.profile.mutualText
                )}</strong></span>
              </div>`
            : ''
        }
      </div>

      <div style="padding:12px 16px 8px;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;">
        <div style="${followBtnStyle}flex:1;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:4px;">${followBtnContent}</div>
        ${
          !isLockedPrivate
            ? `<div style="background:${secBtnBg};color:${secBtnFg};flex:1;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;">Message</div>`
            : ''
        }
        ${
          !isLockedPrivate && !isFollowingProfile
            ? `<div style="background:${secBtnBg};color:${secBtnFg};width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg style="width:16px;height:16px;" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
        </div>`
            : ''
        }
      </div>

      ${highlightsHtml}

      <div style="margin-top:4px;display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid ${borderHex};background:${bgHex};position:sticky;top:0;z-index:10;">
        <button type="button" class="ig-tab-btn ${
          defaultTab === 'feeds' ? 'active' : ''
        }" onclick="switchIgTab('feeds')" id="btn-tab-feeds" title="Feeds">
          <svg style="width:22px;height:22px;" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="1"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
        </button>
        <button type="button" class="ig-tab-btn ${
          defaultTab === 'reels' ? 'active' : ''
        }" onclick="switchIgTab('reels')" id="btn-tab-reels" title="Reels">
          <svg style="width:22px;height:22px;" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="3" y1="8" x2="21" y2="8"/><line x1="8" y1="3" x2="10.5" y2="8"/><line x1="14" y1="3" x2="16.5" y2="8"/><polygon points="10 11.5 15 14.5 10 17.5 10 11.5" fill="currentColor"/></svg>
        </button>
        <button type="button" class="ig-tab-btn ${
          defaultTab === 'tagged' ? 'active' : ''
        }" onclick="switchIgTab('tagged')" id="btn-tab-tagged" title="Tagged">
          <svg style="width:22px;height:22px;" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 3l-2 2h4l-2-2z"/><circle cx="12" cy="10" r="3"/><path stroke-linecap="round" stroke-linejoin="round" d="M7 18a5 5 0 0 1 10 0"/></svg>
        </button>
      </div>

      <div id="grid-feeds" class="ig-grid ${
        defaultTab === 'feeds' ? 'active' : ''
      }">${feedsItemsHtml}</div>
      <div id="grid-reels" class="ig-grid ${
        defaultTab === 'reels' ? 'active' : ''
      }">${reelsItemsHtml}</div>
      <div id="grid-tagged" class="ig-grid ${
        defaultTab === 'tagged' ? 'active' : ''
      }">${taggedItemsHtml}</div>
    </div>

    ${bottomNavHtml}
  </div>

  <script>
    function switchIgTab(tab) {
      var tabs = ['feeds', 'reels', 'tagged'];
      for (var i = 0; i < tabs.length; i++) {
        var t = tabs[i];
        var btn = document.getElementById('btn-tab-' + t);
        var grid = document.getElementById('grid-' + t);
        if (t === tab) {
          btn.classList.add('active');
          grid.classList.add('active');
        } else {
          btn.classList.remove('active');
          grid.classList.remove('active');
        }
      }
    }
  </script>
</body>
</html>`;
}

export function buildStandalonePostHtmlString(
  appState: IGProfileState,
  post: ContentItem,
  options: Pick<EmbedBuildOptions, 'frameStyle'>
): string {
  const isDark = appState.profileTheme === 'dark';
  const bgHex = isDark ? '#000000' : '#ffffff';
  const fgHex = isDark ? '#f5f5f5' : '#0f172a';
  const borderHex = isDark ? '#262626' : '#e2e8f0';
  const fontFamilyRule = getFontFamilyCssRule(appState.fontClass);

  const validAvatar = isValidImageSrc(appState.profile.avatar)
    ? appState.profile.avatar
    : createSolidPlaceholderDataUrl(240, 240, '#CBD5E1');

  const storyGradientCss =
    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)';
  const closeFriendsGreenCss = 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)';

  const avatarRingBg =
    appState.profile.storyRing === 'story'
      ? storyGradientCss
      : appState.profile.storyRing === 'close_friends'
      ? closeFriendsGreenCss
      : isDark
      ? '#262626'
      : '#dbdbdb';
  const avatarRingPx = appState.profile.storyRing === 'none' ? 1 : 2;
  const avatarGapPx = appState.profile.storyRing === 'none' ? 0 : 2;

  const statusBarHtml =
    options.frameStyle === 'phone'
      ? buildEmbedOsStatusBarHtml(appState.phone, bgHex, fgHex, true)
      : '';

  const verifiedSvg = appState.profile.verified
    ? `<svg style="width:14px;height:14px;color:#0095F6;flex-shrink:0;" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1.9 14.7L6 12.6l1.5-1.5 2.6 2.6 6.4-6.4 1.5 1.5-7.9 7.9z"/></svg>`
    : '';

  const audioHtml = post.showAudio
    ? `<div style="display:flex;align-items:center;gap:4px;font-size:11px;opacity:0.8;margin-top:2px;">
        <span>${escapeHtmlText(post.audioIcon || '')}</span>
        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtmlText(
          post.audioText || ''
        )}</span>
      </div>`
    : '';

  const aspectRatioCss =
    post.aspectRatio === '1:1' ? '1 / 1' : post.aspectRatio === '9:15' ? '9 / 15' : '4 / 5';
  const slidesHtml =
    post.photos.length === 0
      ? `<div style="min-width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:12px;">Belum ada foto</div>`
      : post.photos
          .map(
            (slide, idx) =>
              `<div style="min-width:100%;height:100%;"><img src="${slide.img}" alt="Slide ${
                idx + 1
              }" style="width:100%;height:100%;object-fit:cover;display:block;"></div>`
          )
          .join('');

  const dotsHtml =
    post.photos.length > 1
      ? `<div style="padding-top:10px;display:flex;justify-content:center;gap:6px;" id="postDots">${post.photos
          .map(
            (_, idx) =>
              `<button type="button" onclick="goSlide(${idx})" class="ig-dot" style="width:6px;height:6px;border-radius:999px;border:none;cursor:pointer;background:${
                idx === 0 ? '#0095F6' : fgHex
              };opacity:${idx === 0 ? '1' : '0.25'};"></button>`
          )
          .join('')}</div>`
      : '';

  const likedByHtml =
    post.showLikedBy && post.likedByText.trim()
      ? `<div style="display:flex;align-items:center;gap:8px;padding-top:2px;">
          <div style="width:16px;height:16px;border-radius:999px;background:${escapeHtmlText(
            post.likedByColor || '#6366f1'
          )};border:1px solid rgba(0,0,0,0.1);flex-shrink:0;"></div>
          <div style="font-size:12.5px;line-height:1.35;">${formatLikedByToHtml(
            post.likedByText
          )}</div>
        </div>`
      : '';

  const outerBezelCss =
    options.frameStyle === 'phone'
      ? 'border-radius:36px;box-shadow:0 20px 45px -10px rgba(15,23,42,0.28), 0 0 0 8px #1e293b;'
      : `border-radius:18px;border:1px solid ${borderHex};box-shadow:0 10px 25px -5px rgba(15,23,42,0.1);`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtmlText(appState.profile.username || 'post')}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Inter:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&family=Playfair+Display:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: transparent; font-family: ${fontFamilyRule}; display: flex; justify-content: center; padding: 12px; -webkit-font-smoothing: antialiased; }
  .ig-post-shell { width: 100%; max-width: 375px; background: ${bgHex}; color: ${fgHex}; ${outerBezelCss} overflow: hidden; user-select: none; }
</style>
</head>
<body>
  <div class="ig-post-shell">
    ${statusBarHtml}
    <div style="padding:10px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid ${borderHex};">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
        <div style="position:relative;background:${avatarRingBg};width:36px;height:36px;border-radius:999px;flex-shrink:0;">
          <div style="position:absolute;inset:${avatarRingPx}px;background:${
            avatarGapPx > 0 ? bgHex : 'transparent'
          };border-radius:999px;overflow:hidden;">
            <div style="position:absolute;inset:${avatarGapPx}px;border-radius:999px;overflow:hidden;">
              <img src="${validAvatar}" alt="Avatar" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;">
            </div>
          </div>
        </div>
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:4px;">
            <span style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtmlText(
              appState.profile.username || 'username'
            )}</span>
            ${verifiedSvg}
          </div>
          ${audioHtml}
        </div>
      </div>
      ${
        appState.phone.osStyle === 'android'
          ? `<svg style="width:20px;height:20px;opacity:0.8;" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="18.5" r="1.75"/></svg>`
          : `<svg style="width:20px;height:20px;opacity:0.8;" fill="currentColor" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="18.5" cy="12" r="1.65"/></svg>`
      }
    </div>

    <div style="position:relative;width:100%;aspect-ratio:${aspectRatioCss};overflow:hidden;background:#f1f5f9;">
      <div id="postTrack" style="display:flex;width:100%;height:100%;transition:transform 0.3s ease;">${slidesHtml}</div>
      ${
        post.photos.length > 1
          ? `<div id="postPill" style="position:absolute;top:12px;right:12px;height:24px;padding:0 10px;border-radius:999px;background:rgba(0,0,0,0.75);color:#fff;font-size:11px;font-weight:600;display:flex;align-items:center;">1/${post.photos.length}</div>
             <button type="button" onclick="moveSlide(-1)" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:999px;border:none;background:rgba(0,0,0,0.5);color:#fff;cursor:pointer;">‹</button>
             <button type="button" onclick="moveSlide(1)" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:999px;border:none;background:rgba(0,0,0,0.5);color:#fff;cursor:pointer;">›</button>`
          : ''
      }
    </div>

    ${dotsHtml}

    <div style="padding:10px 14px 8px;display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:16px;">
        <button type="button" onclick="toggleHeart()" id="btnHeart" style="background:none;border:none;color:inherit;display:flex;align-items:center;gap:6px;cursor:pointer;">
          <svg id="heartIcon" style="width:23px;height:23px;color:${
            post.isLiked ? '#f43f5e' : 'inherit'
          };" fill="${post.isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
          <span style="font-size:13px;font-weight:600;">${escapeHtmlText(post.likesCount)}</span>
        </button>
        <div style="display:flex;align-items:center;gap:6px;">
          <svg style="width:22px;height:22px;" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z"/></svg>
          <span style="font-size:13px;font-weight:600;">${escapeHtmlText(post.commentsCount)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <svg style="width:22px;height:22px;" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          <span style="font-size:13px;font-weight:600;">${escapeHtmlText(post.sharesCount)}</span>
        </div>
      </div>
      <button type="button" onclick="toggleSave()" style="background:none;border:none;color:inherit;cursor:pointer;">
        <svg id="saveIcon" style="width:22px;height:22px;" fill="${
          post.isBookmarked ? 'currentColor' : 'none'
        }" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
      </button>
    </div>

    <div style="padding:0 14px 18px;font-size:13px;display:flex;flex-direction:column;gap:6px;">
      ${likedByHtml}
      <div style="line-height:1.4;word-break:break-word;">
        <strong style="font-weight:700;margin-right:6px;">${escapeHtmlText(
          appState.profile.username || 'username'
        )}</strong>
        <span style="white-space:pre-line;">${formatBioToHtml(post.caption, isDark)}</span>
      </div>
      <div style="font-size:11px;opacity:0.55;font-weight:500;">${escapeHtmlText(
        post.postDateText
      )}</div>
    </div>
    ${
      options.frameStyle === 'phone'
        ? buildEmbedOsBottomBarHtml(appState.phone, bgHex, fgHex, borderHex)
        : ''
    }
  </div>
  <script>
    var slide = 0;
    var total = ${post.photos.length};
    function goSlide(idx) {
      if (total <= 0) return;
      slide = Math.max(0, Math.min(total - 1, idx));
      document.getElementById('postTrack').style.transform = 'translateX(-' + (slide * 100) + '%)';
      var pill = document.getElementById('postPill');
      if (pill) pill.textContent = (slide + 1) + '/' + total;
      var dots = document.querySelectorAll('.ig-dot');
      for (var i = 0; i < dots.length; i++) {
        dots[i].style.background = i === slide ? '#0095F6' : '${fgHex}';
        dots[i].style.opacity = i === slide ? '1' : '0.25';
      }
    }
    function moveSlide(d) { goSlide(slide + d); }
    var liked = ${post.isLiked ? 'true' : 'false'};
    function toggleHeart() {
      liked = !liked;
      var el = document.getElementById('heartIcon');
      el.setAttribute('fill', liked ? 'currentColor' : 'none');
      el.style.color = liked ? '#f43f5e' : 'inherit';
    }
    var saved = ${post.isBookmarked ? 'true' : 'false'};
    function toggleSave() {
      saved = !saved;
      document.getElementById('saveIcon').setAttribute('fill', saved ? 'currentColor' : 'none');
    }
  </script>
</body>
</html>`;
}

export function buildStandaloneStoryHtmlString(
  appState: IGProfileState,
  story: StoryItem,
  options: Pick<EmbedBuildOptions, 'frameStyle'>
): string {
  const fontFamilyRule = getFontFamilyCssRule(appState.fontClass);
  const validAvatar = isValidImageSrc(appState.profile.avatar)
    ? appState.profile.avatar
    : createSolidPlaceholderDataUrl(120, 120, '#CBD5E1');
  const validStoryImg = isValidImageSrc(story.img)
    ? story.img
    : createSolidPlaceholderDataUrl(540, 960, '#1C1C1E');

  const segTotal = Math.max(1, Math.min(8, story.progressTotal || 1));
  const segIndex = Math.max(1, Math.min(segTotal, story.progressIndex || 1));
  const progressBarsHtml = Array.from({ length: segTotal })
    .map(
      (_, idx) =>
        `<div style="flex:1;height:2.5px;border-radius:999px;background:rgba(255,255,255,0.35);overflow:hidden;"><div style="height:100%;width:${
          idx < segIndex ? '100%' : '0%'
        };background:#ffffff;"></div></div>`
    )
    .join('');

  const bgCss =
    story.backgroundMode === 'solid'
      ? `background:${escapeHtmlText(story.backgroundValue || '#1C1C1E')};`
      : story.backgroundMode === 'gradient'
      ? `background:${escapeHtmlText(
          story.backgroundValue || 'linear-gradient(155deg,#4f46e5,#ec4899)'
        )};`
      : 'background:#000000;';

  const overlaysHtml = story.textOverlays
    .filter((ov) => ov.text.trim())
    .map((ov) => {
      const sizePx =
        typeof ov.fontSizePx === 'number' && ov.fontSizePx > 0
          ? ov.fontSizePx
          : ov.size === 'sm'
          ? 12
          : ov.size === 'lg'
          ? 18
          : 14;
      const rotation = typeof ov.rotationDeg === 'number' ? ov.rotationDeg : 0;
      const fontRule = getFontFamilyCssRule(
        ov.fontClass || appState.fontClass
      );
      const textColor = escapeHtmlText(
        ov.color || (ov.style === 'bubble_light' ? '#1C1C1E' : '#FFFFFF')
      );

      let boxCss = `color:${textColor};text-shadow:0 1px 4px rgba(0,0,0,0.75);padding:4px 8px;`;
      if (ov.style === 'bubble_dark') {
        boxCss = `background:rgba(0,0,0,0.75);color:${textColor};padding:8px 14px;border-radius:12px;`;
      } else if (ov.style === 'bubble_light') {
        boxCss = `background:rgba(255,255,255,0.95);color:${textColor};padding:8px 14px;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,0.12);`;
      } else if (ov.style === 'accent') {
        boxCss = `background:#007AFF;color:${textColor};padding:8px 14px;border-radius:12px;`;
      } else if (ov.style === 'custom') {
        const opacity = typeof ov.bgOpacity === 'number' ? ov.bgOpacity : 85;
        const rgba = hexToRgba(ov.bgColor || '#000000', opacity);
        const pad = opacity > 0 ? '8px 14px' : '4px 8px';
        const shadow =
          opacity > 35 ? '' : 'text-shadow:0 1px 4px rgba(0,0,0,0.75);';
        boxCss = `background:${rgba};color:${textColor};padding:${pad};border-radius:12px;${shadow}`;
      }

      return `<div style="position:absolute;left:${ov.xPercent}%;top:${ov.yPercent}%;transform:translate(-50%,-50%) rotate(${rotation}deg);max-width:88%;font-family:${escapeHtmlText(
        fontRule
      )};font-weight:600;font-size:${sizePx}px;line-height:1.32;text-align:${
        ov.align || 'center'
      };white-space:pre-line;word-break:break-word;${boxCss}">${escapeHtmlText(
        ov.text
      )}</div>`;
    })
    .join('');

  const stickerHtml =
    story.stickerType !== 'none' && story.stickerText.trim()
      ? `<div style="position:absolute;left:50%;bottom:20px;transform:translateX(-50%);padding:6px 12px;border-radius:12px;background:rgba(255,255,255,0.95);color:#1C1C1E;font-size:12px;font-weight:700;white-space:nowrap;">${escapeHtmlText(
          story.stickerType === 'mention' && !story.stickerText.startsWith('@')
            ? `@${story.stickerText}`
            : story.stickerType === 'hashtag' && !story.stickerText.startsWith('#')
            ? `#${story.stickerText}`
            : story.stickerText
        )}</div>`
      : '';

  const outerBezelCss =
    options.frameStyle === 'phone'
      ? 'border-radius:36px;box-shadow:0 20px 45px -10px rgba(15,23,42,0.38), 0 0 0 8px #1e293b;'
      : 'border-radius:20px;border:1px solid rgba(0,0,0,0.12);';

  const statusBarHtml =
    options.frameStyle === 'phone'
      ? buildEmbedOsStatusBarHtml(appState.phone, '#000000', '#FFFFFF', true)
      : '';
  const bottomOsHtml =
    options.frameStyle === 'phone' && story.showBottomOsBar
      ? buildEmbedOsBottomBarHtml(appState.phone, '#000000', '#FFFFFF', '#1f1f1f')
      : '';

  const bottomActionHtml =
    story.viewerMode === 'owner'
      ? `<div style="display:flex;align-items:center;justify-content:space-between;color:#fff;font-size:12px;font-weight:600;padding:4px 2px;">
          <span>${escapeHtmlText(story.viewsCount || '0')} Tayangan</span>
          <span>•••</span>
        </div>`
      : `<div style="display:flex;align-items:center;gap:10px;color:#fff;">
          <div style="flex:1;height:40px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.55);background:rgba(0,0,0,0.2);display:flex;align-items:center;font-size:12.5px;color:rgba(255,255,255,0.85);">${escapeHtmlText(
            story.replyPlaceholder || 'Kirim pesan...'
          )}</div>
          <span style="font-size:20px;color:${story.isLiked ? '#FF3B30' : '#fff'};">${
            story.isLiked ? '♥' : '♡'
          }</span>
        </div>`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtmlText(story.label || appState.profile.username || 'story')}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: transparent; font-family: ${fontFamilyRule}; display: flex; justify-content: center; padding: 12px; -webkit-font-smoothing: antialiased; }
  .ig-story-shell { width: 100%; max-width: 360px; background: #000; color: #fff; ${outerBezelCss} overflow: hidden; user-select: none; }
</style>
</head>
<body>
  <div class="ig-story-shell">
    ${statusBarHtml}
    <div style="position:relative;width:100%;aspect-ratio:9/16;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;${bgCss}">
      ${
        story.backgroundMode === 'image'
          ? `<img src="${validStoryImg}" alt="Story" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;">`
          : ''
      }
      <div style="position:absolute;inset:0 0 auto 0;height:110px;background:linear-gradient(to bottom,rgba(0,0,0,0.6),transparent);pointer-events:none;"></div>
      <div style="position:absolute;inset:auto 0 0 0;height:110px;background:linear-gradient(to top,rgba(0,0,0,0.65),transparent);pointer-events:none;"></div>
      <div style="position:relative;z-index:2;padding:10px 12px 0;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;gap:4px;">${progressBarsHtml}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <img src="${validAvatar}" alt="Avatar" style="width:32px;height:32px;border-radius:999px;object-fit:cover;border:${
              story.isCloseFriends ? '2px solid #34C759' : '1px solid rgba(255,255,255,0.6)'
            };flex-shrink:0;">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;">
                <span>${escapeHtmlText(appState.profile.username || 'username')}</span>
                <span style="opacity:0.75;font-weight:500;">${escapeHtmlText(
                  story.timeAgo
                )}</span>
              </div>
              ${
                story.showMusic && (story.musicTitle || story.musicArtist)
                  ? `<div style="font-size:10.5px;opacity:0.9;">♪ ${escapeHtmlText(
                      [story.musicTitle, story.musicArtist].filter(Boolean).join(' • ')
                    )}</div>`
                  : ''
              }
            </div>
          </div>
          ${
            story.isCloseFriends
              ? '<span style="background:#34C759;color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;">★</span>'
              : ''
          }
        </div>
      </div>
      <div style="position:relative;z-index:2;flex:1;">
        ${overlaysHtml}
        ${stickerHtml}
      </div>
      <div style="position:relative;z-index:2;padding:0 12px 12px;">
        ${bottomActionHtml}
      </div>
    </div>
    ${bottomOsHtml}
  </div>
</body>
</html>`;
}
