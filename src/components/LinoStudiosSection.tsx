import { useEffect, useState } from 'react';
import { ArrowUpRight, Compass } from 'lucide-react';
import type { CmsVenture, IconKey, SiteSettings } from '../types/cms';
import { useResolvedImageUrl } from '../hooks/useResolvedImageUrl';
import {
  DesignVectorIcon,
  IllustrationVectorIcon,
  LinoStudioVectorIcon,
  SecurityVectorIcon,
  SoftwareVectorIcon,
} from './BrandIcons';

interface LinoStudiosSectionProps {
  settings: SiteSettings;
  ventures: CmsVenture[];
  onPartnerInquiry: (discipline?: string) => void;
}

const ICON_MAP: Record<IconKey, typeof SoftwareVectorIcon> = {
  software: SoftwareVectorIcon,
  security: SecurityVectorIcon,
  design: DesignVectorIcon,
  illustration: IllustrationVectorIcon,
  lino: LinoStudioVectorIcon,
};

export function LinoStudiosSection({
  settings,
  ventures,
  onPartnerInquiry,
}: LinoStudiosSectionProps) {
  const [studioImgError, setStudioImgError] = useState(false);
  const fullName = [settings.firstName, settings.accentMiddleName, settings.lastName]
    .filter(Boolean)
    .join(' ');
  const { src: safeStudioUrl } = useResolvedImageUrl(settings.studioImageUrl);

  useEffect(() => {
    setStudioImgError(false);
  }, [safeStudioUrl]);

  return (
    <section
      id="lino-studios"
      aria-labelledby="lino-heading"
      className="lino-inverted-band border-y border-[var(--lino-border)]"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-28">
        {/* Asymmetric Magazine Spread */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Editorial Left Narrative */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-[var(--lino-ink)]">
              <LinoStudioVectorIcon className="h-6 w-6" />
              <p className="text-xs font-semibold text-[var(--lino-ink-subtle)]">
                Leadership &amp; Creative Ventures
              </p>
            </div>
            <h2
              id="lino-heading"
              className="font-display headline-balance mt-3 text-4xl font-bold tracking-[-0.03em] text-[var(--lino-ink)] sm:text-5xl lg:text-6xl"
            >
              {settings.studioName}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[var(--lino-ink-muted)] text-pretty">
              {settings.studioDescription}
            </p>

            {/* Executive credit */}
            <div className="mt-7 border-t border-[var(--lino-border)] pt-5">
              <p className="font-display text-base font-semibold text-[var(--lino-ink)]">
                {fullName}
              </p>
              <p className="mt-0.5 text-sm text-[var(--lino-ink-subtle)]">
                {settings.studioRole}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onPartnerInquiry('Lino Studios Partnership')}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--lino-cta-bg)] px-6 py-2.5 text-sm font-semibold text-[var(--lino-cta-fg)] hover:bg-[var(--lino-cta-bg-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start a Studio Commission</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Offset Architectural Studio Visual + Inverted Quote Block */}
          <div className="lg:col-span-7">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 -bottom-3 hidden h-full w-full rounded-xl border border-[var(--lino-border-strong)] lg:block"
              />
              <div className="relative overflow-hidden rounded-xl border border-[var(--lino-border-strong)] bg-[var(--lino-card-contrast-bg)]">
                <div className="aspect-[16/10] w-full">
                  {studioImgError || !safeStudioUrl ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[var(--lino-card-contrast-bg)] p-8 text-[var(--lino-card-contrast-fg)]">
                      <Compass className="h-10 w-10 opacity-80" aria-hidden="true" />
                      <p className="font-display text-2xl font-semibold">
                        {settings.studioName}
                      </p>
                      <p className="text-sm opacity-75">
                        Engineering · Design · Visual Direction
                      </p>
                    </div>
                  ) : (
                    <img
                      src={safeStudioUrl}
                      alt={`Architectural workspace of ${settings.studioName}`}
                      referrerPolicy="no-referrer"
                      onError={() => setStudioImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                {/* High-contrast quote bar paired directly beneath the studio photo */}
                <div className="bg-[var(--lino-card-contrast-bg)] px-6 py-6 sm:px-8">
                  <blockquote className="font-serif-editorial text-lg italic leading-relaxed text-[var(--lino-card-contrast-fg)] sm:text-xl">
                    “{settings.studioQuote}”
                  </blockquote>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Studio Ventures — Alternating contrast pattern:
            Dark Mode: Dark Navy · White · Dark Navy
            Light Mode: White · Dark Navy · White */}
        <div className="mt-16 border-t border-[var(--lino-border)] pt-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h3 className="font-display text-xl font-semibold tracking-tight text-[var(--lino-ink)] sm:text-2xl">
              Core Studio Ventures
            </h3>
            <p className="text-xs text-[var(--lino-ink-subtle)]">
              Specialized practices operating under one studio leadership
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {ventures.map((venture, idx) => {
              const isOuterContrastCard = idx % 2 === 0;
              const VentureIcon = ICON_MAP[venture.iconKey] || SoftwareVectorIcon;

              return (
                <article
                  key={venture.id}
                  className={`group flex flex-col justify-between rounded-xl border p-6 transition-transform duration-200 hover:-translate-y-1 ${
                    isOuterContrastCard
                      ? 'border-transparent bg-[var(--lino-card-contrast-bg)] text-[var(--lino-card-contrast-fg)]'
                      : 'border-[var(--lino-border-strong)] bg-[var(--lino-surface)] text-[var(--lino-ink)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-lg border ${
                          isOuterContrastCard
                            ? 'border-current/20 bg-current/10'
                            : 'border-[var(--lino-border)] bg-[var(--lino-frame)]'
                        }`}
                      >
                        <VentureIcon className="h-6 w-6" />
                      </div>
                      <span
                        className={`font-mono-num text-xs ${
                          isOuterContrastCard
                            ? 'text-[var(--lino-card-contrast-muted)]'
                            : 'text-[var(--lino-ink-subtle)]'
                        }`}
                      >
                        {venture.index}
                      </span>
                    </div>

                    <h4 className="font-display mt-5 text-lg font-semibold tracking-tight">
                      {venture.name}
                    </h4>
                    <p
                      className={`mt-1 text-xs font-medium ${
                        isOuterContrastCard
                          ? 'text-[var(--lino-card-contrast-muted)]'
                          : 'text-[var(--lino-ink-subtle)]'
                      }`}
                    >
                      {venture.focus}
                    </p>
                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        isOuterContrastCard
                          ? 'text-[var(--lino-card-contrast-muted)]'
                          : 'text-[var(--lino-ink-muted)]'
                      }`}
                    >
                      {venture.description}
                    </p>
                  </div>

                  <div
                    className={`mt-6 border-t pt-4 ${
                      isOuterContrastCard
                        ? 'border-current/15'
                        : 'border-[var(--lino-border)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onPartnerInquiry(venture.disciplineTarget)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline cursor-pointer"
                    >
                      <span>Discuss this venture</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
