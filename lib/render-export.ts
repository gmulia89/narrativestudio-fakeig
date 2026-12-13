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
  scrollContainer: HTMLElement;
  scrollContent: HTMLElement;
  theme: ProfileTheme;
  username: string;
  format: ExportImageFormat;
}): Promise<RenderedImageResult> {
  const { captureArea, scrollContainer, scrollContent, theme, username, format } =
    options;
  const bgHex = theme === 'dark' ? '#000000' : '#ffffff';

  // Save responsive preview styles and temporarily lock crisp 375x790 export canvas
  const savedWidth = captureArea.style.width;
  const savedMaxWidth = captureArea.style.maxWidth;
  const savedHeight = captureArea.style.height;
  const savedBorder = captureArea.style.border;

  captureArea.style.width = '375px';
  captureArea.style.maxWidth = 'none';
  captureArea.style.height = '790px';
  captureArea.style.border = 'none';

  // Freeze exact scroll position
  const savedScrollTop = scrollContainer.scrollTop;
  scrollContainer.scrollTop = 0;
  scrollContainer.style.overflow = 'hidden';
  scrollContent.style.transform = `translateY(-${savedScrollTop}px)`;

  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );

  let dataUrl = '';
  try {
    const commonOpts = {
      width: 375,
      height: 790,
      pixelRatio: 2,
      backgroundColor: bgHex,
      cacheBust: false,
      skipFonts: true,
      filter: (node: HTMLElement) =>
        !(node instanceof HTMLElement && node.dataset?.exportIgnore === 'true'),
    };

    if (format === 'jpg') {
      dataUrl = await toJpeg(captureArea, {
        ...commonOpts,
        quality: 0.92,
      });
    } else {
      dataUrl = await toPng(captureArea, commonOpts);
    }
  } finally {
    scrollContent.style.transform = '';
    scrollContainer.style.overflow = '';
    scrollContainer.scrollTop = savedScrollTop;

    captureArea.style.width = savedWidth;
    captureArea.style.maxWidth = savedMaxWidth;
    captureArea.style.height = savedHeight;
    captureArea.style.border = savedBorder;
  }

  const cleanHandle = (username || 'narrative')
    .replace(/[^a-z0-9]/gi, '_')
    .toLowerCase();
  const ext = format === 'jpg' ? 'jpg' : 'png';
  const fileName = `ig_profile_${cleanHandle}_${Date.now()}.${ext}`;

  return {
    dataUrl,
    format,
    fileName,
  };
}
