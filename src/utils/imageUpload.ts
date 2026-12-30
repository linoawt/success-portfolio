export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export const ALLOWED_IMAGE_TYPES: readonly AllowedImageMime[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
];
export const MAX_RAW_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB pre-compression limit
export const MAX_STORED_IMAGE_BYTES = 500_000; // comfortably under 560 KB rule ceiling

const MEDIA_REF_PREFIX = 'media:';
const MEDIA_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const SAFE_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function isMediaRef(value: string | null | undefined): boolean {
  if (!value || !value.startsWith(MEDIA_REF_PREFIX)) return false;
  return MEDIA_ID_RE.test(value.slice(MEDIA_REF_PREFIX.length));
}

export function extractMediaId(value: string | null | undefined): string | null {
  if (!isMediaRef(value)) return null;
  return (value as string).slice(MEDIA_REF_PREFIX.length);
}

export function makeMediaRef(id: string): string {
  return `${MEDIA_REF_PREFIX}${id}`;
}

export function isSafeRasterDataUrl(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.length >= 32 && value.length <= 750000 && SAFE_DATA_URL_RE.test(value);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateImageFileMeta(file: {
  type: string;
  size: number;
  name: string;
}): { valid: boolean; error?: string } {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a JPG, PNG, or WebP image.',
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'The selected image file appears to be empty.' };
  }
  if (file.size > MAX_RAW_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'Image is too large (max 15 MB before automatic optimization).',
    };
  }
  return { valid: true };
}

export function computeResizeDimensions(
  naturalWidth: number,
  naturalHeight: number,
  maxDimension: number
): { width: number; height: number } {
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    return { width: 1, height: 1 };
  }
  const longest = Math.max(naturalWidth, naturalHeight);
  if (longest <= maxDimension) {
    return { width: Math.round(naturalWidth), height: Math.round(naturalHeight) };
  }
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(naturalWidth * scale)),
    height: Math.max(1, Math.round(naturalHeight * scale)),
  };
}

export function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return 0;
  const b64 = dataUrl.slice(commaIdx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

export interface OptimizedImageResult {
  dataUrl: string;
  contentType: AllowedImageMime;
  fileName: string;
  width: number;
  height: number;
  sizeBytes: number;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file. Please try another JPG, PNG, or WebP.'));
    };
    img.src = objectUrl;
  });
}

function canvasToDataUrl(
  canvas: HTMLCanvasElement,
  mime: AllowedImageMime,
  quality: number,
  preserveAlpha: boolean
): string {
  try {
    const url = canvas.toDataURL(mime, quality);
    if (url.startsWith(`data:${mime};base64,`)) {
      return url;
    }
  } catch {
    // Fallback handled below
  }
  return canvas.toDataURL(preserveAlpha ? 'image/png' : 'image/jpeg', preserveAlpha ? undefined : quality);
}

/**
 * Resizes and compresses a user-selected raster image in the browser so it stays
 * crisp on high-DPI screens while fitting safely inside Firestore media limits.
 * Preserves alpha transparency for PNG/WebP cutouts.
 */
export async function optimizeImageForUpload(
  file: File,
  maxDimension = 1200
): Promise<OptimizedImageResult> {
  const check = validateImageFileMeta(file);
  if (!check.valid) {
    throw new Error(check.error || 'Unsupported image file.');
  }

  const img = await loadImageElement(file);
  const preserveAlpha = file.type === 'image/png' || file.type === 'image/webp';
  const safeName = (file.name || 'upload.webp').replace(/[^\w.\- ]+/g, '_').slice(0, 150) || 'upload.webp';

  // Prefer WebP for best quality-to-size ratio (supports alpha transparency);
  // fall back to PNG if alpha is required, otherwise JPEG.
  const targetMime: AllowedImageMime = 'image/webp';
  const dimAttempts = [maxDimension, 1000, 820, 640];
  const qualityAttempts = [0.84, 0.74, 0.62, 0.5];

  for (const dim of dimAttempts) {
    const { width, height } = computeResizeDimensions(img.naturalWidth, img.naturalHeight, dim);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of qualityAttempts) {
      const dataUrl = canvasToDataUrl(canvas, targetMime, quality, preserveAlpha);
      const sizeBytes = estimateBase64Bytes(dataUrl);
      const resolvedMime: AllowedImageMime = dataUrl.startsWith('data:image/webp;')
        ? 'image/webp'
        : dataUrl.startsWith('data:image/png;')
          ? 'image/png'
          : 'image/jpeg';

      if (sizeBytes <= MAX_STORED_IMAGE_BYTES && isSafeRasterDataUrl(dataUrl)) {
        return {
          dataUrl,
          contentType: resolvedMime,
          fileName: safeName,
          width,
          height,
          sizeBytes,
        };
      }
    }
  }

  throw new Error(
    'This image is too complex to compress under 500 KB. Please try a slightly smaller photo or crop it first.'
  );
}
