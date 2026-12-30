import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { MARQUEE_ITEMS } from '../../data/portfolioData';
import { saveSiteSettings } from '../../lib/portfolioStore';
import type { SiteSettings } from '../../types/cms';
import { parseDelimitedList } from '../../utils/portfolioValidation';
import {
  FieldLabel,
  formatAdminError,
  INPUT_CLASS,
  StatusNotice,
  TEXTAREA_CLASS,
} from './AdminShared';
import { ImageUploadField } from './ImageUploadField';

interface SiteSettingsTabProps {
  initialSettings: SiteSettings;
  onSaved: () => Promise<void>;
}

export function SiteSettingsTab({ initialSettings, onSaved }: SiteSettingsTabProps) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [marqueeText, setMarqueeText] = useState(
    initialSettings.marqueeItems.join('\n')
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const update = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (notice) setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const payload: SiteSettings = {
        ...form,
        marqueeItems: parseDelimitedList(marqueeText, 'line', 60, 60),
      };
      await saveSiteSettings(payload);
      await onSaved();
      setNotice({
        type: 'success',
        text: 'Site profile, hero copy, and Lino Studios overview saved live.',
      });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <StatusNotice notice={notice} />

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
          Identity &amp; Hero Section
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-subtle)]">
          Changes update the header wordmark, highlighted hero name, bio, and portrait.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="set-first">First Name</FieldLabel>
            <input
              id="set-first"
              className={INPUT_CLASS}
              value={form.firstName}
              onChange={(e) => update('firstName', e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-middle" hint="Highlighted accent">
              Middle Name
            </FieldLabel>
            <input
              id="set-middle"
              className={INPUT_CLASS}
              value={form.accentMiddleName}
              onChange={(e) => update('accentMiddleName', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-last">Last Name</FieldLabel>
            <input
              id="set-last"
              className={INPUT_CLASS}
              value={form.lastName}
              onChange={(e) => update('lastName', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="set-brand">Navbar Brand Label</FieldLabel>
            <input
              id="set-brand"
              className={INPUT_CLASS}
              value={form.shortBrand}
              onChange={(e) => update('shortBrand', e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-email">Official Contact Email</FieldLabel>
            <input
              id="set-email"
              type="email"
              className={INPUT_CLASS}
              value={form.ownerEmail}
              onChange={(e) => update('ownerEmail', e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-eyebrow">Hero Role Eyebrow</FieldLabel>
            <input
              id="set-eyebrow"
              className={INPUT_CLASS}
              value={form.eyebrow}
              onChange={(e) => update('eyebrow', e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-tagline">Hero Editorial Tagline</FieldLabel>
            <input
              id="set-tagline"
              className={INPUT_CLASS}
              value={form.tagline}
              onChange={(e) => update('tagline', e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-location">Location</FieldLabel>
            <input
              id="set-location"
              className={INPUT_CLASS}
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-availability">Availability Note</FieldLabel>
            <input
              id="set-availability"
              className={INPUT_CLASS}
              value={form.availability}
              onChange={(e) => update('availability', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="mt-5">
          <FieldLabel htmlFor="set-bio">Hero Biography</FieldLabel>
          <textarea
            id="set-bio"
            rows={3}
            className={TEXTAREA_CLASS}
            value={form.bio}
            onChange={(e) => update('bio', e.target.value)}
            required
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ImageUploadField
              id="set-portrait"
              label="Portrait Photo"
              hint="JPG, PNG, or WebP · Portrait recommended"
              value={form.portraitUrl}
              onChange={(next) => update('portraitUrl', next)}
              prefix="portrait"
              maxDimension={1000}
              aspectClass="aspect-[4/5]"
            />
          </div>
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="set-marquee"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Moving Marquee Items
              </label>
              <button
                type="button"
                onClick={() => {
                  setMarqueeText(MARQUEE_ITEMS.join('\n'));
                  if (notice) setNotice(null);
                }}
                className="text-[11px] font-medium text-[var(--hero-name-accent)] hover:underline cursor-pointer"
              >
                Load full service list
              </button>
            </div>
            <textarea
              id="set-marquee"
              rows={8}
              className={TEXTAREA_CLASS}
              value={marqueeText}
              onChange={(e) => setMarqueeText(e.target.value)}
            />
            <p className="mt-1.5 text-[11px] text-[var(--ink-subtle)]">
              One item per line (up to 60). Duplicates are automatically skipped so the
              full list plays once before repeating.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
          Lino Studios &amp; Resume Summary
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="set-studio-name">Studio Name</FieldLabel>
            <input
              id="set-studio-name"
              className={INPUT_CLASS}
              value={form.studioName}
              onChange={(e) => update('studioName', e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-studio-role">Leadership Title</FieldLabel>
            <input
              id="set-studio-role"
              className={INPUT_CLASS}
              value={form.studioRole}
              onChange={(e) => update('studioRole', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="mt-5">
          <FieldLabel htmlFor="set-studio-desc">Studio Description</FieldLabel>
          <textarea
            id="set-studio-desc"
            rows={3}
            className={TEXTAREA_CLASS}
            value={form.studioDescription}
            onChange={(e) => update('studioDescription', e.target.value)}
            required
          />
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <FieldLabel htmlFor="set-studio-quote">Featured Quote</FieldLabel>
            <textarea
              id="set-studio-quote"
              rows={2}
              className={TEXTAREA_CLASS}
              value={form.studioQuote}
              onChange={(e) => update('studioQuote', e.target.value)}
              required
            />
          </div>
          <ImageUploadField
            id="set-studio-img"
            label="Lino Studios Workspace Photo"
            hint="JPG, PNG, or WebP · Landscape 16:10 recommended"
            value={form.studioImageUrl}
            onChange={(next) => update('studioImageUrl', next)}
            prefix="studio"
            maxDimension={1280}
            aspectClass="aspect-[16/10]"
          />
        </div>

        <div className="mt-5">
          <FieldLabel htmlFor="set-resume-summary">Resume PDF Executive Summary</FieldLabel>
          <textarea
            id="set-resume-summary"
            rows={3}
            className={TEXTAREA_CLASS}
            value={form.resumeSummary}
            onChange={(e) => update('resumeSummary', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-6 py-2.5 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Profile &amp; Studio Settings</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
