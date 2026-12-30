import { useEffect, useState } from 'react';
import { ArrowDownRight, Download, User } from 'lucide-react';
import type { SiteSettings } from '../types/cms';
import { useResolvedImageUrl } from '../hooks/useResolvedImageUrl';
import {
  DesignVectorIcon,
  IllustrationVectorIcon,
  LinoStudioVectorIcon,
  SecurityVectorIcon,
  SoftwareVectorIcon,
} from './BrandIcons';

interface HeroSectionProps {
  settings: SiteSettings;
  onDownloadResume: () => void;
}

export function HeroSection({ settings, onDownloadResume }: HeroSectionProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const fullName = [settings.firstName, settings.accentMiddleName, settings.lastName]
    .filter(Boolean)
    .join(' ');
  const { src: safePortraitUrl } = useResolvedImageUrl(settings.portraitUrl);

  useEffect(() => {
    setPortraitFailed(false);
  }, [safePortraitUrl]);

  const highlights = [
    { label: 'Leadership', value: `CEO, ${settings.studioName}`, Icon: LinoStudioVectorIcon },
    { label: 'Engineering', value: 'Software Development', Icon: SoftwareVectorIcon },
    { label: 'Protection', value: 'Cybersecurity Architecture', Icon: SecurityVectorIcon },
    { label: 'Craft', value: 'Graphic Design & Illustration', Icon: IllustrationVectorIcon },
  ];

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl overflow-x-clip px-6 pt-8 pb-12 sm:overflow-x-visible lg:px-8 lg:pt-12 lg:pb-16"
    >
      {/* Split-screen editorial hero */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-7 lg:py-2">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-subtle)] sm:text-sm">
              <DesignVectorIcon className="h-4.5 w-4.5 text-[var(--ink)] shrink-0" />
              <span>{settings.eyebrow}</span>
            </p>
            <p className="font-serif-editorial mt-5 text-lg italic text-[var(--ink-muted)]">
              {settings.tagline}
            </p>
            <h1 className="font-display headline-balance mt-2.5 text-[clamp(2.5rem,4.9vw,4.15rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[var(--ink)]">
              {settings.firstName}{' '}
              {settings.accentMiddleName ? (
                <>
                  <span className="hero-accent-name">{settings.accentMiddleName}</span>{' '}
                </>
              ) : null}
              {settings.lastName}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] lg:text-[17px]">
              {settings.bio}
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

        {/* Matching-height portrait column with orbital backdrop & floating neon icons */}
        <div className="hero-orbit-stage flex items-center justify-center py-6 lg:col-span-5 lg:py-4">
          <div className="relative flex h-[356px] w-full max-w-[342px] items-center justify-center sm:h-[448px] sm:max-w-[448px] lg:h-[456px] lg:max-w-[456px]">
            {/* Slatted geometric disc backdrop inspired by editorial orbital composition */}
            <div
              aria-hidden="true"
              className="hero-slatted-disc pointer-events-none absolute top-1/2 left-1/2 h-[292px] w-[292px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[382px] sm:w-[382px] lg:h-[396px] lg:w-[396px]"
            />

            {/* Soft luminous aura directly behind the portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[268px] w-[268px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80 blur-3xl sm:h-[350px] sm:w-[350px]"
              style={{ background: 'var(--hero-portrait-glow)' }}
            />

            {/* Slowly rotating outer dashed orbital ring */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 420"
              fill="none"
              className="animate-hero-orbit pointer-events-none absolute top-1/2 left-1/2 h-[328px] w-[328px] -translate-x-1/2 -translate-y-1/2 sm:h-[438px] sm:w-[438px] lg:h-[450px] lg:w-[450px]"
            >
              <circle
                cx="210"
                cy="210"
                r="196"
                stroke="var(--hero-orbit-stroke)"
                strokeWidth="1.25"
                strokeDasharray="7 9"
              />
            </svg>

            {/* Static glowing neon arc accent along the upper-left curve */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 420"
              fill="none"
              className="hero-orbit-arc pointer-events-none absolute top-1/2 left-1/2 h-[328px] w-[328px] -translate-x-1/2 -translate-y-1/2 sm:h-[438px] sm:w-[438px] lg:h-[450px] lg:w-[450px]"
            >
              <path
                d="M46 150 A182 182 0 0 1 172 34"
                stroke="var(--hero-arc-stroke)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M372 280 A182 182 0 0 1 254 386"
                stroke="var(--hero-arc-stroke)"
                strokeWidth="2.4"
                strokeOpacity="0.65"
                strokeLinecap="round"
              />
            </svg>

            {/* Subtle floating hollow accent ring positioned clear of the portrait edge */}
            <span
              aria-hidden="true"
              className="animate-float-dot pointer-events-none absolute top-[7%] right-[2%] h-7 w-7 rounded-full border border-[var(--hero-arc-stroke)] opacity-80 sm:top-[10%] sm:right-[1%] sm:h-9 sm:w-9 lg:top-[10%] lg:right-0"
              style={{ boxShadow: '0 0 14px -2px var(--hero-arc-glow)' }}
            />

            {/* Borderless transparent portrait layer so cutout PNGs blend directly over the orbital pattern */}
            <div className="hero-portrait-cutout relative z-10 flex h-[340px] w-[300px] items-end justify-center sm:h-[420px] sm:w-[376px] lg:h-[448px] lg:w-[400px]">
              {portraitFailed || !safePortraitUrl ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-[var(--ink)]">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[var(--hero-orbit-stroke)] bg-[var(--hero-portrait-glow)]">
                    <User className="h-9 w-9 opacity-85" aria-hidden="true" />
                  </div>
                  <p className="font-display text-lg font-semibold text-center">{fullName}</p>
                  <p className="text-xs text-[var(--ink-muted)] text-center">{settings.studioRole}</p>
                </div>
              ) : (
                <img
                  src={safePortraitUrl}
                  alt={`Editorial studio portrait of ${fullName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="h-full w-full select-none object-contain object-bottom"
                />
              )}
            </div>

            {/* Floating Neon Badge 1 — Software Development (Upper Left) */}
            <div
              title="Software Development"
              className="neon-float-badge neon-tone-cyan animate-float-a absolute top-[12%] left-0 z-20 flex items-center gap-1.5 rounded-xl px-2.5 py-2 sm:top-[14%] sm:left-0 sm:gap-2 sm:px-3 sm:py-2.5 lg:-left-4"
            >
              <SoftwareVectorIcon className="neon-icon-svg h-4.5 w-4.5 shrink-0 sm:h-6 sm:w-6" />
              <span className="neon-float-badge-label font-mono-num text-[11px] font-medium leading-none tracking-tight sm:text-xs">
                Code
              </span>
            </div>

            {/* Floating Neon Badge 2 — Cybersecurity (Mid Right) */}
            <div
              title="Cybersecurity Architecture"
              className="neon-float-badge neon-tone-teal animate-float-b absolute top-[30%] right-0 z-20 flex items-center gap-1.5 rounded-xl px-2.5 py-2 sm:top-[31%] sm:right-0 sm:gap-2 sm:px-3 sm:py-2.5 lg:-right-5"
            >
              <SecurityVectorIcon className="neon-icon-svg h-4.5 w-4.5 shrink-0 sm:h-6 sm:w-6" />
              <span className="neon-float-badge-label font-mono-num text-[11px] font-medium leading-none tracking-tight sm:text-xs">
                Security
              </span>
            </div>

            {/* Floating Neon Badge 3 — Graphic Design (Lower Left) */}
            <div
              title="Graphic Design & Brand Systems"
              className="neon-float-badge neon-tone-blue animate-float-c absolute bottom-[17%] left-0 z-20 flex items-center gap-1.5 rounded-xl px-2.5 py-2 sm:bottom-[18%] sm:left-0 sm:gap-2 sm:px-3 sm:py-2.5 lg:-left-4"
            >
              <DesignVectorIcon className="neon-icon-svg h-4.5 w-4.5 shrink-0 sm:h-6 sm:w-6" />
              <span className="neon-float-badge-label font-mono-num text-[11px] font-medium leading-none tracking-tight sm:text-xs">
                Design
              </span>
            </div>

            {/* Floating Neon Badge 4 — Digital Illustration (Bottom Right) */}
            <div
              title="Digital Illustration"
              className="neon-float-badge neon-tone-violet animate-float-d absolute right-0 bottom-[7%] z-20 flex items-center gap-1.5 rounded-xl px-2.5 py-2 sm:right-0 sm:bottom-[8%] sm:gap-2 sm:px-3 sm:py-2.5 lg:-right-4"
            >
              <IllustrationVectorIcon className="neon-icon-svg h-4.5 w-4.5 shrink-0 sm:h-6 sm:w-6" />
              <span className="neon-float-badge-label font-mono-num text-[11px] font-medium leading-none tracking-tight sm:text-xs">
                Illustration
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width editorial summary strip with bespoke vector emblems */}
      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-[var(--border)] pt-6 lg:grid-cols-4">
        {highlights.map(({ label, value, Icon }) => (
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
