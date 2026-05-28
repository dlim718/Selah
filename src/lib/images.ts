/**
 * Client-side image resize/compress, used so post photos can be stored inline
 * in a Firestore document without blowing past the 1 MiB-per-field limit.
 *
 * Long term these should live in Firebase Storage; this util buys us a working
 * mobile photo-upload flow without that migration.
 */

export interface ResizeOptions {
  /** Max length of the longest edge in pixels. Default 1080. */
  maxDimension?: number;
  /** JPEG quality between 0 and 1. Default 0.8. */
  quality?: number;
}

/** Decode a File and paint it onto a downscaled canvas. */
async function fileToResizedCanvas(
  file: File,
  options: ResizeOptions,
): Promise<{ canvas: HTMLCanvasElement; quality: number }> {
  const maxDimension = options.maxDimension ?? 1080;
  const quality = options.quality ?? 0.8;

  const originalDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image'));
    el.src = originalDataUrl;
  });

  const { width, height } = img;
  let targetW = width;
  let targetH = height;
  const longest = Math.max(width, height);
  if (longest > maxDimension) {
    const scale = maxDimension / longest;
    targetW = Math.round(width * scale);
    targetH = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported in this browser');
  ctx.drawImage(img, 0, 0, targetW, targetH);

  return { canvas, quality };
}

/**
 * Reads a File from disk, downscales it to fit within `maxDimension` on the
 * longest edge, re-encodes as JPEG, and returns a data URL.
 */
export async function fileToResizedDataUrl(
  file: File,
  options: ResizeOptions = {},
): Promise<string> {
  const { canvas, quality } = await fileToResizedCanvas(file, options);
  return canvas.toDataURL('image/jpeg', quality);
}

/** Same as fileToResizedDataUrl but returns a Blob (better for Storage uploads). */
export async function fileToResizedBlob(
  file: File,
  options: ResizeOptions = {},
): Promise<Blob> {
  const { canvas, quality } = await fileToResizedCanvas(file, options);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not encode image as JPEG'));
      },
      'image/jpeg',
      quality,
    );
  });
}

/** Approximate byte length of a base64 data URL's payload. */
export function dataUrlSizeBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  // base64 → bytes ratio: ~3 bytes per 4 chars, minus 1-2 for padding.
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

/**
 * Firestore caps a single field at 1 MiB (1,048,576 bytes). With other post
 * data also sharing the doc, we keep the photos array under ~900 KiB total.
 */
export const MAX_PHOTOS_TOTAL_BYTES = 900 * 1024;
