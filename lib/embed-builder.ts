import type { IGProfileState, PreviewTab } from '@/types/profile';
import {
  createSolidPlaceholderDataUrl,
  escapeHtmlText,
  formatBioToHtml,
  formatCleanIGLink,
  getFontFamilyCssRule,
  isValidImageSrc,
} from './defaults';

export interface EmbedBuildOptions {
  frameStyle: 'phone' | 'card';
  heightMode: 'auto' | '720' | '790';
  defaultTab: PreviewTab;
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

  const storyGradientCss =
    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)';
  const closeFriendsGreenCss = 'linear-gradient(135deg, #1CD14F 0%, #28C946 100%)';

  let avatarRingStyle = `background: ${isDark ? '#262626' : '#dbdbdb'}; padding: 1px;`;
  let avatarInnerPadding = '0px';
  if (appState.profile.storyRing === 'story') {
    avatarRingStyle = `background: ${storyGradientCss}; padding: 2.5px;`;
    avatarInnerPadding = '2.5px';
  } else if (appState.profile.storyRing === 'close_friends') {
    avatarRingStyle = `background: ${closeFriendsGreenCss}; padding: 2.5px;`;
    avatarInnerPadding = '2.5px';
  }

  const barsCount = Math.min(4, Math.max(1, appState.phone.signalBars || 4));
  const signalBarsHtml = ['6px', '8px', '10px', '12px']
    .map(
      (h, i) =>
        `<span style="width:3px;height:${h};background-color:${fgHex};opacity:${
          i < barsCount ? '1' : '0.25'
        };border-radius:1px;display:inline-block;"></span>`
    )
    .join('');

  let wifiHtml = `<span style="font-size:10px;font-weight:700;">4G</span>`;
  if (appState.phone.wifiMode === 'wifi') {
    wifiHtml = `<svg style="width:15px;height:13px;" viewBox="0 0 24 24" fill="${fgHex}"><path d="M12 4.5C7 4.5 2.73 7.11 0 11c1.69 1.69 3.21 3.22 4.5 4.5 1.93-2.42 4.58-3.8 7.5-3.8s5.57 1.38 7.5 3.8c1.29-1.28 2.81-2.81 4.5-4.5-2.73-3.89-7-6.5-12-6.5zM12 14.2c-2.07 0-3.95.96-5.25 2.55L12 22l5.25-5.25c-1.3-1.59-3.18-2.55-5.25-2.55z"/></svg>`;
  } else if (appState.phone.wifiMode === '5g') {
    wifiHtml = `<span style="font-size:10px;font-weight:700;">5G</span>`;
  }

  const battLevel = Math.min(100, Math.max(5, appState.phone.batteryLevel || 88));
  const battTextHtml = appState.phone.showBatteryPercent
    ? `<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:800;color:${
        isDark ? '#000' : '#fff'
      };text-shadow:0 0 2px ${isDark ? '#fff' : '#000'};">${battLevel}</span>`
    : '';

  const statusBarHtml =
    frameStyle === 'phone'
      ? `
    <div style="height:42px;padding:0 22px;display:flex;align-items:center;justify-content:space-between;background:${bgHex};color:${fgHex};flex-shrink:0;">
      <div style="font-size:13.5px;font-weight:600;">${escapeHtmlText(
        appState.phone.time || '09:41'
      )}</div>
      <div style="display:flex;align-items:center;gap:6px;">
        <div style="display:flex;align-items:flex-end;gap:2px;height:12px;">${signalBarsHtml}</div>
        <div style="display:flex;align-items:center;">${wifiHtml}</div>
        <div style="display:flex;align-items:center;gap:2px;">
          <div style="position:relative;width:24px;height:12px;border:1.5px solid ${fgHex};border-radius:3.5px;padding:1.5px;display:flex;align-items:center;">
            <div style="width:${battLevel}%;height:100%;background:${fgHex};border-radius:1.5px;"></div>
            ${battTextHtml}
          </div>
        </div>
      </div>
    </div>`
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

  let followBtnStyle = `background:#0095F6;color:#ffffff;`;
  let followBtnContent = `<span>Follow</span>`;
  if (appState.profile.followStatus === 'following') {
    followBtnStyle = `background:${secBtnBg};color:${secBtnFg};`;
    followBtnContent = `<span>Following</span>`;
  } else if (appState.profile.followStatus === 'requested') {
    followBtnStyle = `background:${secBtnBg};color:${secBtnFg};`;
    followBtnContent = `<span>Requested</span>`;
  }

  let highlightsHtml = '';
  if (appState.highlightsConfig.show) {
    const hlCount = Math.min(4, Math.max(1, appState.highlightsConfig.count || 4));
    const hlItems = appState.highlightsConfig.items.slice(0, hlCount);
    const ringBorderHex = isDark ? '#363636' : '#dbdbdb';

    const circlesHtml = hlItems
      .map((item) => {
        let rStyle = `background:${ringBorderHex};padding:1.5px;`;
        if (item.ring === 'close_friends') rStyle = `background:${closeFriendsGreenCss};padding:2px;`;
        else if (item.ring === 'story') rStyle = `background:${storyGradientCss};padding:2px;`;
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:68px;">
            <div style="${rStyle}width:64px;height:64px;border-radius:999px;display:flex;align-items:center;justify-content:center;">
              <div style="background:${bgHex};padding:2px;width:100%;height:100%;border-radius:999px;display:flex;">
                <img src="${item.img}" alt="${escapeHtmlText(
          item.title
        )}" style="width:100%;height:100%;border-radius:999px;object-fit:cover;display:block;">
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

  const feedTileRatio = appState.feedGridRatio === '1:1' ? '1/1' : '4/5';
  const feedsItemsHtml =
    appState.feeds.length === 0
      ? `<div style="grid-column:span 3;padding:48px 20px;text-align:center;color:${subTextHex};font-size:13px;">No Posts Yet</div>`
      : appState.feeds
          .map((item) => {
            let badgeTopRight = '';
            if (item.pinned) {
              badgeTopRight = `<svg style="width:14px;height:14px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.6));" fill="currentColor" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>`;
            } else if (item.type === 'carousel') {
              badgeTopRight = `<svg style="width:14px;height:14px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.6));" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H9c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4 16H5V9H3v10c0 1.1.9 2 2 2h10v-2z"/></svg>`;
            } else if (item.type === 'reel') {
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
                <img src="${item.img}" alt="Feed" style="width:100%;height:100%;object-fit:cover;display:block;">
                <div style="position:absolute;top:6px;right:6px;">${badgeTopRight}</div>
                ${eyeHtml}
              </div>`;
          })
          .join('');

  const reelsItemsHtml =
    appState.reels.length === 0
      ? `<div style="grid-column:span 3;padding:48px 20px;text-align:center;color:${subTextHex};font-size:13px;">No Reels Yet</div>`
      : appState.reels
          .map(
            (item) => `
          <div style="position:relative;aspect-ratio:9/15;background:#e2e8f0;overflow:hidden;">
            <img src="${item.img}" alt="Reel" style="width:100%;height:100%;object-fit:cover;display:block;">
            <div style="position:absolute;inset:auto 0 0 0;height:34px;background:linear-gradient(to top,rgba(0,0,0,0.6),transparent);pointer-events:none;"></div>
            <div style="position:absolute;bottom:6px;left:7px;display:flex;align-items:center;gap:4px;color:#fff;font-size:11.5px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,0.85);">
              <svg style="width:12px;height:12px;" fill="currentColor" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>${escapeHtmlText(item.views || '0')}</span>
            </div>
          </div>`
          )
          .join('');

  const taggedTileRatio = appState.taggedGridRatio === '1:1' ? '1/1' : '4/5';
  const taggedItemsHtml =
    appState.tagged.length === 0
      ? `<div style="grid-column:span 3;padding:48px 20px;text-align:center;color:${subTextHex};font-size:13px;">No Tagged Photos Yet</div>`
      : appState.tagged
          .map(
            (item) => `
          <div style="position:relative;aspect-ratio:${taggedTileRatio};background:#e2e8f0;overflow:hidden;">
            <img src="${item.img}" alt="Tagged" style="width:100%;height:100%;object-fit:cover;display:block;">
          </div>`
          )
          .join('');

  const bottomNavHtml =
    frameStyle === 'phone'
      ? `
    <div style="background:${bgHex};color:${fgHex};border-top:1px solid ${borderHex};flex-shrink:0;">
      <div style="height:44px;padding:0 24px;display:flex;align-items:center;justify-content:space-between;">
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/></svg>
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
        <svg style="width:23px;height:23px;" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="3" y1="8" x2="21" y2="8"/><polygon points="10 11.5 15 14.5 10 17.5 10 11.5" fill="currentColor"/></svg>
        <div style="width:24px;height:24px;border-radius:999px;overflow:hidden;border:1.5px solid ${fgHex};">
          <img src="${validAvatar}" alt="Profile" style="width:100%;height:100%;object-fit:cover;display:block;">
        </div>
      </div>
      <div style="height:14px;display:flex;align-items:center;justify-content:center;padding-bottom:3px;">
        <div style="width:120px;height:4px;border-radius:999px;background:${fgHex};opacity:0.8;"></div>
      </div>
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
        <svg style="width:22px;height:22px;flex-shrink:0;" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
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
        <svg style="width:20px;height:20px;" fill="currentColor" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="19" cy="12" r="1.75"/></svg>
      </div>
    </div>

    <div class="ig-scroll-body">
      <div style="padding:8px 16px 10px;display:flex;align-items:center;gap:22px;">
        <div style="${avatarRingStyle}width:84px;height:84px;border-radius:999px;flex-shrink:0;display:flex;align-items:center;justify-content:center;">
          <div style="background:${bgHex};padding:${avatarInnerPadding};width:100%;height:100%;border-radius:999px;display:flex;">
            <img src="${validAvatar}" alt="Avatar" style="width:100%;height:100%;border-radius:999px;object-fit:cover;display:block;">
          </div>
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;font-size:14px;margin-bottom:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtmlText(
            appState.profile.displayName || ''
          )}</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);">
            <div>
              <div style="font-weight:700;font-size:15px;">${escapeHtmlText(
                appState.profile.postsCount || '0'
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
        <div style="background:${secBtnBg};color:${secBtnFg};flex:1;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;">Message</div>
        <div style="background:${secBtnBg};color:${secBtnFg};width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg style="width:16px;height:16px;" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
        </div>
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
