import type { CmsSkill, IconKey } from '../types/cms';
import {
  DesignVectorIcon,
  IllustrationVectorIcon,
  LinoStudioVectorIcon,
  SecurityVectorIcon,
  SoftwareVectorIcon,
} from './BrandIcons';

interface SkillsSectionProps {
  skills: CmsSkill[];
}

const ICON_MAP: Record<IconKey, typeof SoftwareVectorIcon> = {
  software: SoftwareVectorIcon,
  security: SecurityVectorIcon,
  design: DesignVectorIcon,
  illustration: IllustrationVectorIcon,
  lino: LinoStudioVectorIcon,
};

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-28"
    >
      <div className="max-w-2xl border-b border-[var(--border)] pb-8">
        <p className="text-xs font-medium text-[var(--ink-subtle)]">Capabilities</p>
        <h2
          id="skills-heading"
          className="font-display headline-balance mt-2 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl"
        >
          Core Disciplines, One Integrated Practice
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          Bridging engineering rigor, defensive security mindset, and graphic artistry
          allows every project to move cleanly from concept sketch to hardened release.
        </p>
      </div>

      {/* 2x2 architectural grid with bespoke vector discipline icons */}
      <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
        {skills.map((discipline) => {
          const IconComponent = ICON_MAP[discipline.iconKey] || SoftwareVectorIcon;
          return (
            <div
              key={discipline.id}
              className="flex flex-col justify-between border-b border-[var(--border)] pb-10"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] backdrop-blur-sm">
                      <IconComponent className="h-7 w-7" />
                    </div>
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
                      {discipline.title}
                    </h3>
                  </div>
                  <span className="font-mono-num text-sm text-[var(--ink-subtle)]">
                    {discipline.index}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {discipline.summary}
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-[var(--ink)]">
                  {discipline.capabilities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--hero-name-accent)]"
                      />
                      <span className="leading-relaxed text-[var(--ink-muted)]">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-[var(--ink-subtle)]">
                {discipline.tooling}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
