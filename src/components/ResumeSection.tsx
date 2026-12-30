import { Check, Download, FileText } from 'lucide-react';
import type { CmsExperience } from '../types/cms';

interface ResumeSectionProps {
  studioName: string;
  experience: CmsExperience[];
  onDownloadResume: () => void;
  downloadStatus: 'idle' | 'downloaded';
}

export function ResumeSection({
  studioName,
  experience,
  onDownloadResume,
  downloadStatus,
}: ResumeSectionProps) {
  return (
    <section
      id="resume"
      aria-labelledby="resume-heading"
      className="border-y border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left column: Headline & PDF Download CTA */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[var(--ink-subtle)]">Curriculum Vitae</p>
            <h2
              id="resume-heading"
              className="font-display headline-balance mt-2 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl"
            >
              Experience &amp; Downloadable Resume
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
              Download a concise, print-ready PDF detailing my executive leadership at{' '}
              {studioName}, technical stack, security practice, and selected visual work.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onDownloadResume}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {downloadStatus === 'downloaded' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Resume Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Resume (PDF)</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[var(--ink-subtle)]">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Azibapu_Success_Elijah_Resume.pdf · Live Synced</span>
            </div>
          </div>

          {/* Right column: Clean timeline of career experience */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {experience.map((role) => (
                <div key={role.id} className="py-6 first:pt-6 last:pb-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                      {role.title}
                    </h3>
                    <span className="font-mono-num text-xs text-[var(--ink-subtle)]">
                      {role.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--ink-subtle)]">{role.organization}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {role.highlights[0]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
