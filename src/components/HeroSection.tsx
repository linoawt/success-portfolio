import { useState } from 'react';
import { ArrowDownRight, Download, User } from 'lucide-react';
import { OWNER } from '../data/portfolioData';
import {
  DesignVectorIcon,
  IllustrationVectorIcon,
  LinoStudioVectorIcon,
  SecurityVectorIcon,
  SoftwareVectorIcon,
} from './BrandIcons';

interface HeroSectionProps {
  onDownloadResume: () => void;
}

const HIGHLIGHTS = [
  { label: 'Leadership', value: 'CEO, Lino Studios', Icon: LinoStudioVectorIcon },
  { label: 'Engineering', value: 'Software Development', Icon: SoftwareVectorIcon },
  { label: 'Protection', value: 'Cybersecurity Architecture', Icon: SecurityVectorIcon },
  { label: 'Craft', value: 'Graphic Design & Illustration', Icon: IllustrationVectorIcon },
];

export function HeroSection({ onDownloadResume }: HeroSectionProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-6 pt-8 pb-12 lg:px-8 lg:pt-12 lg:pb-16"
    >
      {/* Split-screen editorial hero */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-7 lg:py-2">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-subtle)] sm:text-sm">
              <DesignVectorIcon className="h-4.5 w-4.5 text-[var(--ink)] shrink-0" />
              <span>
                {OWNER.studioRole} · {OWNER.location}
              </span>
            </p>
            <p className="font-serif-editorial mt-5 text-lg italic text-[var(--ink-muted)]">
              Software, Security &amp; Visual Direction
            </p>
            <h1 className="font-display headline-balance mt-2.5 text-[clamp(2.5rem,4.9vw,4.15rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[var(--ink)]">
              Azibapu{' '}
              <span className="hero-accent-name">Success</span>{' '}
              Elijah
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] lg:text-[17px]">
              I build resilient software, harden digital infrastructure, and craft
              enduring visual identities and illustrations. As founder and CEO of{' '}
              <span className="font-semibold text-[var(--ink)]">Lino Studios</span>,
              I lead multidisciplinary ventures where engineering precision meets
              editorial design.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#work"
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-6 py-2.5 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Selected Work</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onDownloadResume}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] backdrop-blur-sm hover:bg-[var(--surface-elevated)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Resume</span>
            </button>
          </div>
        </div>

        {/* Matching-height portrait column */}
        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[340px] max-h-[460px] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] sm:min-h-[420px] lg:min-h-[420px] lg:max-h-[460px]">
            {portraitFailed ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0A162E] to-[#12264B] p-8 text-[#F1F5FA]">
                <User className="h-12 w-12 opacity-75" aria-hidden="true" />
                <p className="font-display text-lg font-semibold">{OWNER.fullName}</p>
                <p className="text-xs text-[#A3B5D1]">{OWNER.studioRole}</p>
              </div>
            ) : (
              <img
                src={OWNER.portraitUrl}
                alt="Editorial studio portrait of Azibapu Success Elijah wearing a deep navy blazer over a soft white shirt"
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="h-full w-full object-cover object-[50%_18%]"
              />
            )}
          </div>
        </div>
      </div>

      {/* Full-width editorial summary strip with bespoke vector emblems */}
      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-[var(--border)] pt-6 lg:grid-cols-4">
        {HIGHLIGHTS.map(({ label, value, Icon }) => (
          <div key={label} className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]">
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-[var(--ink-subtle)]">{label}</dt>
              <dd className="mt-0.5 font-display text-sm font-semibold text-[var(--ink)] sm:text-base">
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
