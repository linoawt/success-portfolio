import { OWNER } from '../data/portfolioData';

interface FooterProps {
  onDownloadResume: () => void;
}

export function Footer({ onDownloadResume }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="font-display text-base font-semibold text-[var(--ink)]">
            {OWNER.fullName}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-subtle)]">
            {OWNER.studioRole}, {OWNER.studioName} · {OWNER.email}
          </p>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[var(--ink-muted)]"
        >
          <a href="#work" className="hover:text-[var(--ink)] transition-colors">
            Work
          </a>
          <a href="#lino-studios" className="hover:text-[var(--ink)] transition-colors">
            Lino Studios
          </a>
          <a href="#skills" className="hover:text-[var(--ink)] transition-colors">
            Skills
          </a>
          <button
            type="button"
            onClick={onDownloadResume}
            className="hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            Resume PDF
          </button>
          <a href="#contact" className="hover:text-[var(--ink)] transition-colors">
            Contact
          </a>
        </nav>

        <p className="text-xs text-[var(--ink-subtle)]">© 2026 {OWNER.studioName}</p>
      </div>
    </footer>
  );
}
