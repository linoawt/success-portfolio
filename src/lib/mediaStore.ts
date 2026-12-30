import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  extractMediaId,
  isSafeRasterDataUrl,
  makeMediaRef,
  optimizeImageForUpload,
  type OptimizedImageResult,
} from '../utils/imageUpload';
import { normalizeSafeUrl } from '../utils/portfolioValidation';
import { db, handleFirestoreError, OperationType } from './firebase';

const memoryCache = new Map<string, string>();
const inflightRequests = new Map<string, Promise<string>>();

export interface UploadedMediaResult extends OptimizedImageResult {
  ref: string;
  id: string;
}

export function primeMediaCache(ref: string, dataUrl: string): void {
  const id = extractMediaId(ref);
  if (id && isSafeRasterDataUrl(dataUrl)) {
    memoryCache.set(id, dataUrl);
  }
}

export async function uploadPortfolioImage(
  file: File,
  prefix = 'img',
  maxDimension = 1200
): Promise<UploadedMediaResult> {
  const optimized = await optimizeImageForUpload(file, maxDimension);
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'img';
  const rand = Math.random().toString(36).slice(2, 8);
  const id = `${safePrefix}-${Date.now().toString(36)}-${rand}`;
  const mediaRef = doc(db, 'media', id);

  try {
    await setDoc(mediaRef, {
      dataUrl: optimized.dataUrl,
      contentType: optimized.contentType,
      fileName: optimized.fileName,
      width: optimized.width,
      height: optimized.height,
      sizeBytes: optimized.sizeBytes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${id}`);
  }

  const ref = makeMediaRef(id);
  memoryCache.set(id, optimized.dataUrl);
  return { ...optimized, ref, id };
}

export async function deletePortfolioImage(ref: string | undefined): Promise<void> {
  const id = extractMediaId(ref);
  if (!id) return;
  memoryCache.delete(id);
  try {
    await deleteDoc(doc(db, 'media', id));
  } catch (error) {
    console.warn('Could not clean up previous media asset:', error);
  }
}

export async function resolveMediaUrl(rawUrl: string | undefined): Promise<string> {
  if (!rawUrl) return '';
  const id = extractMediaId(rawUrl);
  if (!id) {
    return normalizeSafeUrl(rawUrl);
  }

  const cached = memoryCache.get(id);
  if (cached) return cached;

  const existing = inflightRequests.get(id);
  if (existing) return existing;

  const request = getDoc(doc(db, 'media', id))
    .then((snap) => {
      if (!snap.exists()) return '';
      const dataUrl = snap.data()?.dataUrl;
      if (isSafeRasterDataUrl(dataUrl)) {
        memoryCache.set(id, dataUrl);
        return dataUrl;
      }
      return '';
    })
    .catch((err) => {
      console.warn('Failed to resolve uploaded media asset:', id, err);
      return '';
    })
    .finally(() => {
      inflightRequests.delete(id);
    });

  inflightRequests.set(id, request);
  return request;
}
