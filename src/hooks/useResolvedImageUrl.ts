import { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../lib/mediaStore';
import { isMediaRef } from '../utils/imageUpload';
import { normalizeSafeUrl } from '../utils/portfolioValidation';

/**
 * Resolves either a standard safe URL (/src/..., https://...) or an uploaded
 * Firestore media reference (`media:{id}`) into a ready-to-render <img> src.
 */
export function useResolvedImageUrl(rawUrl: string | undefined): {
  src: string;
  loading: boolean;
} {
  const [resolved, setResolved] = useState<string>(() => {
    if (!rawUrl || isMediaRef(rawUrl)) return '';
    return normalizeSafeUrl(rawUrl);
  });
  const [loading, setLoading] = useState<boolean>(() => isMediaRef(rawUrl));

  useEffect(() => {
    if (!rawUrl) {
      setResolved('');
      setLoading(false);
      return;
    }

    if (!isMediaRef(rawUrl)) {
      setResolved(normalizeSafeUrl(rawUrl));
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    resolveMediaUrl(rawUrl).then((url) => {
      if (active) {
        setResolved(url);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [rawUrl]);

  return { src: resolved, loading };
}
