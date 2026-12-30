import { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { useResolvedImageUrl } from '../../hooks/useResolvedImageUrl';
import { deletePortfolioImage, uploadPortfolioImage } from '../../lib/mediaStore';
import { formatFileSize, isMediaRef } from '../../utils/imageUpload';
import { formatAdminError } from './AdminShared';

interface ImageUploadFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (nextValue: string) => void;
  prefix: string;
  maxDimension?: number;
  aspectClass?: string;
}

export function ImageUploadField({
  id,
  label,
  hint,
  value,
  onChange,
  prefix,
  maxDimension = 1200,
  aspectClass = 'aspect-[16/10]',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { src, loading: resolving } = useResolvedImageUrl(value);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return;
    setError('');
    setUploadMeta('');
    setUploading(true);
    const previousRef = value;

    try {
      const uploaded = await uploadPortfolioImage(file, prefix, maxDimension);
      onChange(uploaded.ref);
      setUploadMeta(
        `Uploaded · ${uploaded.width}×${uploaded.height}px · ${formatFileSize(uploaded.sizeBytes)}`
      );
      // Clean up the previously uploaded media doc if we replaced one
      if (isMediaRef(previousRef) && previousRef !== uploaded.ref) {
        void deletePortfolioImage(previousRef);
      }
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    const previousRef = value;
    onChange('');
    setUploadMeta('');
    setError('');
    if (isMediaRef(previousRef)) {
      void deletePortfolioImage(previousRef);
    }
  };

  const openPicker = () => {
    if (!uploading) {
      inputRef.current?.click();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-[var(--ink)]">
          {label}
        </label>
        <span className="text-[11px] text-[var(--ink-subtle)]">
          {hint || 'JPG, PNG, or WebP · Auto-optimized'}
        </span>
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => void handleFile(e.target.files?.[0])}
        className="sr-only"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`overflow-hidden rounded-xl border transition-colors ${
          dragging
            ? 'border-[var(--hero-name-accent)] bg-[var(--surface-elevated)]'
            : 'border-dashed border-[var(--border-strong)] bg-[var(--canvas)]'
        }`}
      >
        {value ? (
          <div className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center">
            <div
              className={`relative w-full shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] sm:w-44 ${aspectClass}`}
            >
              {resolving ? (
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-[var(--ink-subtle)]" />
                </div>
              ) : src ? (
                <img
                  src={src}
                  alt={label}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[var(--ink-subtle)]">
                  <ImageIcon className="h-5 w-5" aria-hidden="true" />
                  <span className="text-[11px]">Preview unavailable</span>
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--scrim)]">
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-medium text-[var(--ink)]">
                {uploading
                  ? 'Optimizing and uploading image...'
                  : uploadMeta || (isMediaRef(value) ? 'Custom uploaded image ready' : 'Current image loaded')}
              </p>
              <p className="text-[11px] leading-relaxed text-[var(--ink-subtle)]">
                Drag and drop a new photo here or choose a file from your device. Save your
                settings or project below to publish changes live.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={openPicker}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] disabled:opacity-60 cursor-pointer"
                >
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{uploading ? 'Uploading...' : 'Replace Image'}</span>
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleRemove}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-60 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={openPicker}
            className="flex w-full flex-col items-center justify-center gap-2 px-4 py-8 text-center transition-colors hover:bg-[var(--surface)] disabled:opacity-60 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-[var(--hero-name-accent)]" />
            ) : (
              <UploadCloud className="h-6 w-6 text-[var(--ink-subtle)]" aria-hidden="true" />
            )}
            <span className="text-xs font-semibold text-[var(--ink)]">
              {uploading ? 'Optimizing & uploading...' : 'Click to upload or drag & drop'}
            </span>
            <span className="text-[11px] text-[var(--ink-subtle)]">
              JPG, PNG, or WebP up to 15 MB (automatically compressed for fast loading)
            </span>
          </button>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="text-xs font-medium text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
