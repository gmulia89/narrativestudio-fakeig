export interface CompressedImageResult {
  dataUrl: string;
  blob: Blob;
  mimeType: string;
  byteSize: number;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca data gambar'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal mengonversi gambar'));
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/webp';
  const binary = atob(parts[1] || '');
  const len = binary.length;
  const arr = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    arr[i] = binary.charCodeAt(i);
  }
  return new Blob([arr], { type: mime });
}

export function encodeCanvasToWebp(
  canvas: HTMLCanvasElement,
  quality = 0.82
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    const tryMime = 'image/webp';
    canvas.toBlob(
      async (blob) => {
        if (blob && blob.type === 'image/webp') {
          const dataUrl = await blobToDataUrl(blob);
          resolve({
            dataUrl,
            blob,
            mimeType: 'image/webp',
            byteSize: blob.size,
          });
          return;
        }
        // Fallback if browser doesn't support WebP encoding
        canvas.toBlob(
          async (jpgBlob) => {
            if (!jpgBlob) {
              reject(new Error('Gagal mengompresi gambar dari kanvas'));
              return;
            }
            const dataUrl = await blobToDataUrl(jpgBlob);
            resolve({
              dataUrl,
              blob: jpgBlob,
              mimeType: jpgBlob.type || 'image/jpeg',
              byteSize: jpgBlob.size,
            });
          },
          'image/jpeg',
          0.84
        );
      },
      tryMime,
      quality
    );
  });
}

export async function compressImageElementDirectToWebp(
  img: HTMLImageElement,
  maxDimension = 720,
  quality = 0.82
): Promise<CompressedImageResult> {
  const ratio = Math.min(maxDimension / img.width, maxDimension / img.height, 1);
  const targetW = Math.max(1, Math.round(img.width * ratio));
  const targetH = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Kanvas browser tidak tersedia');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return encodeCanvasToWebp(canvas, quality);
}

export function formatBytesCompact(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
