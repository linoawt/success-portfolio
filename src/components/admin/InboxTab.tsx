import { useState } from 'react';
import { Loader2, Mail, Save, Trash2 } from 'lucide-react';
import { deleteInquiry, updateInquiry } from '../../lib/portfolioStore';
import type { CmsInquiry, InquiryStatus } from '../../types/cms';
import {
  FieldLabel,
  formatAdminError,
  INPUT_CLASS,
  StatusNotice,
  TEXTAREA_CLASS,
} from './AdminShared';

const STATUS_OPTIONS: Array<'all' | InquiryStatus> = [
  'all',
  'new',
  'read',
  'replied',
  'archived',
];

const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: 'New',
  read: 'Read',
  replied: 'Replied',
  archived: 'Archived',
};

export function InboxTab({
  inquiries,
  onChanged,
}: {
  inquiries: CmsInquiry[];
  onChanged: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<'all' | InquiryStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(inquiries[0]?.id ?? null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>(
    inquiries[0]?.status ?? 'read'
  );
  const [draftNote, setDraftNote] = useState<string>(inquiries[0]?.adminNote ?? '');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filtered =
    filter === 'all' ? inquiries : inquiries.filter((i) => i.status === filter);
  const active =
    filtered.find((i) => i.id === selectedId) || filtered[0] || null;

  const selectItem = (item: CmsInquiry) => {
    setSelectedId(item.id);
    setDraftStatus(item.status);
    setDraftNote(item.adminNote);
    setNotice(null);
  };

  const handleSave = async () => {
    if (!active) return;
    setSaving(true);
    setNotice(null);
    try {
      await updateInquiry(active.id, { status: draftStatus, adminNote: draftNote });
      await onChanged();
      setNotice({ type: 'success', text: 'Inquiry status and private note saved.' });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: CmsInquiry) => {
    if (!window.confirm(`Delete message from ${item.name}?`)) return;
    setNotice(null);
    try {
      await deleteInquiry(item.id);
      await onChanged();
      setSelectedId(null);
      setNotice({ type: 'success', text: 'Inquiry deleted.' });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    }
  };

  const buildReplyHref = (item: CmsInquiry) => {
    const subject = encodeURIComponent(`Re: ${item.discipline}`);
    const body = encodeURIComponent(
      `Hi ${item.name},\n\nThank you for reaching out regarding ${item.discipline}.\n\n`
    );
    return `mailto:${item.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
            Private Contact Inbox ({inquiries.length})
          </h2>
          <p className="text-xs text-[var(--ink-subtle)]">
            Only readable by your verified owner account.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((opt) => {
            const isActive = filter === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`min-h-9 rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  isActive
                    ? 'border-transparent bg-[var(--cta-bg)] text-[var(--cta-fg)]'
                    : 'border-[var(--border-strong)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <StatusNotice notice={notice} />

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-10 text-center">
          <p className="font-display text-base font-semibold text-[var(--ink)]">
            No messages in this view
          </p>
          <p className="mt-1 text-xs text-[var(--ink-subtle)]">
            New contact form submissions from your portfolio will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] lg:col-span-5">
            {filtered.map((item) => {
              const isSelected = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectItem(item)}
                  className={`block w-full px-5 py-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--surface-elevated)]'
                      : 'hover:bg-[var(--surface)]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-display text-sm font-semibold text-[var(--ink)]">
                      {item.name}
                    </span>
                    <span className="shrink-0 font-mono-num text-[11px] uppercase tracking-wide text-[var(--hero-name-accent)]">
                      {STATUS_LABEL[item.status]}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                    {item.discipline}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--ink-subtle)]">
                    {item.createdAtLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {active && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-6 lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                    {active.name}
                  </h3>
                  <p className="mt-0.5 text-sm text-[var(--ink-muted)]">{active.email}</p>
                  <p className="mt-1 text-xs text-[var(--ink-subtle)]">
                    {active.discipline} · {active.createdAtLabel}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildReplyHref(active)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reply via Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(active)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[var(--ink-subtle)]">Message</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink)]">
                  {active.message}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-3">
                <div>
                  <FieldLabel htmlFor="inq-status">Status</FieldLabel>
                  <select
                    id="inq-status"
                    className={INPUT_CLASS}
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as InquiryStatus)}
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel htmlFor="inq-note">Private Admin Note</FieldLabel>
                  <textarea
                    id="inq-note"
                    rows={2}
                    className={TEXTAREA_CLASS}
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    placeholder="Internal follow-up notes..."
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-elevated)] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Update Status &amp; Note</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
