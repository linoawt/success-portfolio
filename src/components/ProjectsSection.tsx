import { ArrowUpRight } from 'lucide-react';
import { PROJECT_CATEGORIES } from '../data/portfolioData';
import type { ProjectCategory, ProjectItem } from '../utils/portfolioLogic';
import {
  DesignVectorIcon,
  IllustrationVectorIcon,
  SecurityVectorIcon,
  SoftwareVectorIcon,
} from './BrandIcons';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectsSectionProps {
  activeCategory: ProjectCategory;
  onSelectCategory: (category: ProjectCategory) => void;
  projects: ProjectItem[];
  onOpenProject: (project: ProjectItem) => void;
}

const CATEGORY_ICONS: Record<ProjectItem['category'], typeof SoftwareVectorIcon> = {
  Software: SoftwareVectorIcon,
  Cybersecurity: SecurityVectorIcon,
  'Graphic Design': DesignVectorIcon,
  Illustration: IllustrationVectorIcon,
};

export function ProjectsSection({
  activeCategory,
  onSelectCategory,
  projects,
  onOpenProject,
}: ProjectsSectionProps) {
  return (
    <section
      id="work"
      aria-labelledby="projects-heading"
      className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-28"
    >
      <div className="flex flex-col gap-6 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[var(--ink-subtle)]">Selected Works</p>
          <h2
            id="projects-heading"
            className="font-display headline-balance mt-2 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl"
          >
            Engineering, Security &amp; Visual Craft
          </h2>
        </div>

        {/* Interactive segmented filter controls */}
        <div
          role="tablist"
          aria-label="Filter projects by discipline"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1"
        >
          {PROJECT_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`min-h-9 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-fg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)]'
                }`}
              >
                {category === 'All' ? 'All Work' : category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Bento/editorial grid */}
      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
        {projects.map((project, idx) => {
          const CategoryIcon = CATEGORY_ICONS[project.category];
          return (
            <article
              key={project.id}
              style={{ animationDelay: `${idx * 45}ms` }}
              className="group animate-card-in flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm hover:border-[var(--border-strong)] transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenProject(project)}
                aria-label={`Inspect case study: ${project.title}`}
                className="flex h-full flex-col text-left cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-elevated)]">
                  <ProjectArtwork project={project} />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs text-[var(--ink-subtle)]">
                      <div className="flex items-center gap-2">
                        <CategoryIcon className="h-4 w-4 text-[var(--ink)] shrink-0" />
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{project.year}</span>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]"
                        aria-hidden="true"
                      />
                    </div>

                  <h3 className="font-display mt-3 text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border)]/70 pt-4 text-xs text-[var(--ink-subtle)]">
                  <span>{project.client}</span>
                  <span className="font-medium text-[var(--ink)] group-hover:underline">
                    View Case Study
                  </span>
                </div>
              </div>
            </button>
          </article>
          );
        })}
      </div>

      {projects.length === 0 && (
        <div className="mt-12 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-[var(--ink)]">
            No projects in this discipline yet.
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Select another discipline filter to explore available work.
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="mt-5 inline-flex min-h-10 items-center rounded-md bg-[var(--cta-bg)] px-5 py-2 text-xs font-medium text-[var(--cta-fg)] cursor-pointer"
          >
            Show All Work
          </button>
        </div>
      )}
    </section>
  );
}
