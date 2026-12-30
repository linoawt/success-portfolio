import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function FieldLabel({
  htmlFor,
  children,
  hint,
}: {
  htmlFor: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-[var(--ink)]">
        {children}
      </label>
      {hint ? (
        <span className="text-[11px] text-[var(--ink-subtle)]">{hint}</span>
      ) : null}
    </div>
  );
}

export const INPUT_CLASS =
  'mt-1.5 block min-h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--hero-name-accent)] focus:outline-none';

export const TEXTAREA_CLASS =
  'mt-1.5 block w-full resize-y rounded-md border border-[var(--border-strong)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--hero-name-accent)] focus:outline-none';

export function StatusNotice({
  notice,
}: {
  notice: { type: 'success' | 'error'; text: string } | null;
}) {
  if (!notice) return null;
  const isError = notice.type === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs font-medium ${
        isError
          ? 'border-red-500/35 bg-red-500/10 text-red-600 dark:text-red-400'
          : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="leading-relaxed">{notice.text}</span>
    </div>
  );
}

export function formatAdminError(error: unknown): string {
  if (error instanceof Error) {
    if (error.message.startsWith('{')) {
      try {
        const parsed = JSON.parse(error.message) as { error?: string };
        if (parsed.error) return parsed.error;
      } catch {
        // Fallback below
      }
    }
    return error.message;
  }
  return 'Operation failed. Please check your entries and try again.';
}
