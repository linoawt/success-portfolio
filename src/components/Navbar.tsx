import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { OWNER } from '../data/portfolioData';
import type { ThemeMode } from '../utils/portfolioLogic';
import { AzibapuLogoMark } from './BrandIcons';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  brandName?: string;
}

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Lino Studios', href: '#lino-studios' },
  { label: 'Skills', href: '#skills' },
  { label: 'Resume', href: '#resume' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ theme, onToggleTheme, brandName }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-lg transition-colors duration-200 ${
        scrolled
          ? 'border-[var(--border)] bg-[var(--header-bg)]'
          : 'border-[var(--border)]/50 bg-[var(--header-bg)]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6 lg:px-8">
        {/* Brand monogram logo + wordmark */}
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <AzibapuLogoMark className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-display text-[17px] font-semibold tracking-tight text-[var(--ink)] group-hover:opacity-85 transition-opacity">
            {brandName || OWNER.shortBrand}
          </span>
        </a>

        {/* Primary navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[var(--ink)] transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Top-bar theme toggle switch + primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Dark Mode</span>
              </>
            )}
          </button>

          <a
            href="#contact"
            className="hidden md:inline-flex min-h-10 items-center justify-center rounded-md bg-[var(--cta-bg)] px-4 py-2 text-sm font-medium text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            Get in Touch
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-solid)] text-[var(--ink)] md:hidden hover:bg-[var(--surface-elevated)] transition-colors"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile Navigation"
          className="border-t border-[var(--border)] bg-[var(--surface-solid)] px-6 py-5 md:hidden animate-modal-in"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center border-b border-[var(--border)]/60 text-base font-medium text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-5">
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[var(--cta-bg)] px-5 py-2 text-sm font-medium text-[var(--cta-fg)] whitespace-nowrap shrink-0"
            >
              Get in Touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
