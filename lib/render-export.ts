import { toJpeg } from 'html-to-image';
import type { ProfileTheme } from '@/types/profile';

export type ExportImageFormat = 'jpg';

export interface RenderedImageResult {
  dataUrl: string;
  format: ExportImageFormat;
  fileName: string;
}

const fontDataUrlCache = new Map<string, string>();
const stylesheetTextCache = new Map<string, string>();

function normalizeFontFamily(font: string): string {
  return font.trim().replace(/["']/g, '').toLowerCase();
}

function collectUsedFontFamilies(root: HTMLElement): Set<string> {
  const used = new Set<string>();
  const walk = (el: HTMLElement) => {
    const family = el.style.fontFamily || getComputedStyle(el).fontFamily;
    family.split(',').forEach((name) => {
      const normalized = normalizeFontFamily(name);
      if (normalized) used.add(normalized);
    });
    Array.from(el.children).forEach((child) => {
      if (child instanceof HTMLElement) walk(child);
    });
  };
  walk(root);
  return used;
}

async function fetchUrlAsDataUrl(url: string): Promise<string | null> {
  const cached = fontDataUrlCache.get(url);
  if (cached) return cached;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    if (dataUrl) {
      fontDataUrlCache.set(url, dataUrl);
      return dataUrl;
    }
    return null;
  } catch {
    return null;
  }
}

async function inlineFontUrls(cssRuleText: string, baseUrl: string | null): Promise<string> {
  const matches = cssRuleText.match(/url\([^)]+\)/g);
  if (!matches) return cssRuleText;
  let result = cssRuleText;
  for (const rawMatch of matches) {
    const inner = rawMatch.replace(/^url\(["']?|["']?\)$/g, '').trim();
    if (!inner || inner.startsWith('data:')) continue;
    let resolvedUrl = inner;
    try {
      resolvedUrl = baseUrl ? new URL(inner, baseUrl).href : inner;
    } catch {
      continue;
    }
    const dataUrl = await fetchUrlAsDataUrl(resolvedUrl);
    if (dataUrl) {
      result = result.replace(rawMatch, `url("${dataUrl}")`);
    }
  }
  return result;
}

async function buildSafeFontEmbedCSS(root: HTMLElement): Promise<string> {
  const usedFonts = collectUsedFontFamilies(root);
  if (usedFonts.size === 0) return '';

  const candidateRules: Array<{ cssText: string; baseUrl: string | null }> = [];
  const sheets = Array.from(document.styleSheets);

  for (const sheet of sheets) {
    try {
      const rules = Array.from(sheet.cssRules || []);
      for (const rule of rules) {
        if (rule instanceof CSSFontFaceRule) {
          const family = normalizeFontFamily(rule.style.getPropertyValue('font-family'));
          const src = rule.style.getPropertyValue('src');
          if (family && src && usedFonts.has(family)) {
            candidateRules.push({ cssText: rule.cssText, baseUrl: sheet.href });
          }
        }
      }
    } catch {
      // Cross-origin stylesheet blocked cssRules access — fetch text safely instead
      if (sheet.href && sheet.href.startsWith('https://fonts.googleapis.com/')) {
        let cssText = stylesheetTextCache.get(sheet.href) ?? '';
        if (!cssText) {
          try {
            const res = await fetch(sheet.href, { mode: 'cors' });
            if (res.ok) {
              cssText = await res.text();
              stylesheetTextCache.set(sheet.href, cssText);
            }
          } catch {
            cssText = '';
          }
        }
        const blocks = cssText.match(/@font-face\s*\{[^}]*\}/gi) || [];
        for (const block of blocks) {
          const familyMatch = block.match(/font-family\s*:\s*([^;]+);/i);
          const family = familyMatch ? normalizeFontFamily(familyMatch[1]) : '';
          if (family && usedFonts.has(family)) {
            candidateRules.push({ cssText: block, baseUrl: sheet.href });
          }
        }
      }
    }
  }

  if (candidateRules.length === 0) return '';

  const embedded = await Promise.all(
    candidateRules.map((item) => inlineFontUrls(item.cssText, item.baseUrl))
  );
  return embedded.join('\n');
}

export async function renderPhoneViewportImage(options: {
  captureArea: HTMLElement;
  scrollContainer?: HTMLElement | null;
  scrollContent?: HTMLElement | null;
  theme: ProfileTheme;
  username: string;
  filePrefix?: 'ig_profile' | 'ig_post' | 'ig_story' | 'ig_comment';
  fixedHeight?: number | 'auto';
}): Promise<RenderedImageResult> {
  const {
    captureArea,
    scrollContainer,
    scrollContent,
    theme,
    username,
    filePrefix = 'ig_profile',
    fixedHeight = 790,
  } = options;
  const bgHex = theme === 'dark' ? '#000000' : '#ffffff';

  // Save responsive preview styles and temporarily lock crisp 375px export canvas
  const savedWidth = captureArea.style.width;
  const savedMaxWidth = captureArea.style.maxWidth;
  const savedHeight = captureArea.style.height;
  const savedBorder = captureArea.style.border;
  const savedBorderRadius = captureArea.style.borderRadius;
  const savedBoxShadow = captureArea.style.boxShadow;

  captureArea.style.width = '375px';
  captureArea.style.maxWidth = 'none';
  captureArea.style.height = fixedHeight === 'auto' ? 'auto' : `${fixedHeight}px`;
  captureArea.style.border = 'none';
  captureArea.style.borderRadius = '0px';
  captureArea.style.boxShadow = 'none';

  // Freeze exact scroll position when exporting scrollable profile view
  const savedScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
  if (scrollContainer && scrollContent) {
    scrollContainer.scrollTop = 0;
    scrollContainer.style.overflow = 'hidden';
    scrollContent.style.transform = `translateY(-${savedScrollTop}px)`;
  }

  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );

  const measuredHeight =
    fixedHeight === 'auto'
      ? Math.max(300, Math.round(captureArea.getBoundingClientRect().height))
      : fixedHeight;

  let dataUrl = '';
  try {
    const fontEmbedCSS = await buildSafeFontEmbedCSS(captureArea).catch(() => '');
    const baseOpts = {
      width: 375,
      height: measuredHeight,
      pixelRatio: 2,
      backgroundColor: bgHex,
      cacheBust: false,
      quality: 0.93,
      filter: (node: HTMLElement) =>
        !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
    };

    try {
      dataUrl = await toJpeg(captureArea, {
        ...baseOpts,
        fontEmbedCSS,
      });
    } catch {
      dataUrl = await toJpeg(captureArea, {
        ...baseOpts,
        skipFonts: true,
      });
    }
  } finally {
    if (scrollContainer && scrollContent) {
      scrollContent.style.transform = '';
      scrollContainer.style.overflow = '';
      scrollContainer.scrollTop = savedScrollTop;
    }

    captureArea.style.width = savedWidth;
    captureArea.style.maxWidth = savedMaxWidth;
    captureArea.style.height = savedHeight;
    captureArea.style.border = savedBorder;
    captureArea.style.borderRadius = savedBorderRadius;
    captureArea.style.boxShadow = savedBoxShadow;
  }

  const cleanHandle = (username || 'narrative')
    .replace(/[^a-z0-9]/gi, '_')
    .toLowerCase();
  const fileName = `${filePrefix}_${cleanHandle}_${Date.now()}.jpg`;

  return {
    dataUrl,
    format: 'jpg',
    fileName,
  };
}
