import { toJpeg, toPng } from 'html-to-image';
import type { ProfileTheme } from '@/types/profile';

export type ExportImageFormat = 'png' | 'jpg';

export interface RenderedImageResult {
  dataUrl: string;
  format: ExportImageFormat;
  fileName: string;
}

export async function renderPhoneViewportImage(options: {
  captureArea: HTMLElement;
  scrollContainer?: HTMLElement | null;
  scrollContent?: HTMLElement | null;
  theme: ProfileTheme;
  username: string;
  format: ExportImageFormat;
  filePrefix?: 'ig_profile' | 'ig_post' | 'ig_story';
  fixedHeight?: number | 'auto';
}): Promise<RenderedImageResult> {
  const {
    captureArea,
    scrollContainer,
    scrollContent,
    theme,
    username,
    format,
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
    const baseOpts = {
      width: 375,
      height: measuredHeight,
      pixelRatio: 2,
      backgroundColor: bgHex,
      cacheBust: false,
      filter: (node: HTMLElement) =>
        !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
    };

    const runCapture = async (skipFonts: boolean) => {
      const opts = { ...baseOpts, skipFonts };
      if (format === 'jpg') {
        return toJpeg(captureArea, { ...opts, quality: 0.93 });
      }
      return toPng(captureArea, opts);
    };

    try {
      dataUrl = await runCapture(false);
    } catch {
      dataUrl = await runCapture(true);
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
  const ext = format === 'jpg' ? 'jpg' : 'png';
  const fileName = `${filePrefix}_${cleanHandle}_${Date.now()}.${ext}`;

  return {
    dataUrl,
    format,
    fileName,
  };
}
