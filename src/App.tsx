import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LinoStudiosSection } from './components/LinoStudiosSection';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeSection } from './components/ResumeSection';
import { SkillsSection } from './components/SkillsSection';
import { INQUIRY_DISCIPLINES } from './data/portfolioData';
import { testConnection } from './lib/firebase';
import { fetchPublicPortfolio, getDefaultPublicPortfolio } from './lib/portfolioStore';
import type { PublicPortfolioData } from './types/cms';
import {
  buildResumePdfBytes,
  filterProjects,
  resolveInitialTheme,
  stepModalIndex,
  toggleThemeMode,
  type ProjectCategory,
  type ProjectItem,
  type ResumeData,
  type ThemeMode,
} from './utils/portfolioLogic';
import { isAdminRoute } from './utils/portfolioValidation';

const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({
    default: m.AdminDashboard,
  }))
);

const THEME_STORAGE_KEY = 'azibapu-theme';

function loadInitialTheme(): ThemeMode {
  try {
    return resolveInitialTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [portfolio, setPortfolio] = useState<PublicPortfolioData>(
    getDefaultPublicPortfolio
  );
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloaded'>('idle');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>(
    INQUIRY_DISCIPLINES[0]
  );
  const orbRef = useRef<HTMLDivElement>(null);

  const onAdminRoute = isAdminRoute(pathname);

  // Listen to browser navigation changes
  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Verify Firestore reachability once on startup
  useEffect(() => {
    void testConnection();
  }, []);

  // Load live portfolio content on public view (and refresh when leaving admin)
  useEffect(() => {
    if (onAdminRoute) return;
    let active = true;
    fetchPublicPortfolio().then((data) => {
      if (active) setPortfolio(data);
    });
    return () => {
      active = false;
    };
  }, [onAdminRoute]);

  // Sync `.dark` class on documentElement and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [theme]);

  // Smooth compositor-only gradient spotlight tracking pointer movement
  useEffect(() => {
    if (onAdminRoute) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.62;
    let targetY = window.innerHeight * 0.14;
    let currentX = targetX;
    let currentY = targetY;

    const applyTransform = (x: number, y: number) => {
      if (orbRef.current) {
        orbRef.current.style.transform = `translate3d(${(x - 180).toFixed(1)}px, ${(y - 180).toFixed(1)}px, 0)`;
      }
    };
    applyTransform(currentX, currentY);

    const step = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) {
        rafId = 0;
        return;
      }
      currentX += dx * 0.09;
      currentY += dy * 0.09;
      applyTransform(currentX, currentY);
      rafId = window.requestAnimationFrame(step);
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [onAdminRoute]);

  useEffect(() => {
    if (downloadStatus !== 'downloaded') return;
    const timer = window.setTimeout(() => setDownloadStatus('idle'), 3000);
    return () => window.clearTimeout(timer);
  }, [downloadStatus]);

  const handleToggleTheme = useCallback(() => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    setTheme((prev) => toggleThemeMode(prev));
    window.setTimeout(() => {
      root.classList.remove('theme-transition');
    }, 320);
  }, []);

  const navigateHome = useCallback(() => {
    window.history.pushState({}, '', '/');
    setPathname('/');
  }, []);

  const projectItems: ProjectItem[] = useMemo(
    () =>
      portfolio.projects.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        year: p.year,
        client: p.client,
        role: p.role,
        summary: p.summary,
        overview: p.overview,
        outcome: p.outcome,
        deliverables: p.deliverables,
        tools: p.tools,
        imageUrl: p.imageUrl || undefined,
        imageAlt: p.imageAlt,
        svgVariant: p.svgVariant === 'none' ? undefined : p.svgVariant,
        featured: p.featured,
        aspectClass: 'aspect-[4/3]',
      })),
    [portfolio.projects]
  );

  const visibleProjects = useMemo(
    () => filterProjects(projectItems, activeCategory),
    [projectItems, activeCategory]
  );

  const activeModalIndex = useMemo(() => {
    if (!activeProjectId) return -1;
    return visibleProjects.findIndex((p) => p.id === activeProjectId);
  }, [activeProjectId, visibleProjects]);

  const activeProject: ProjectItem | null =
    activeModalIndex >= 0 ? visibleProjects[activeModalIndex] : null;

  const liveResumeData: ResumeData = useMemo(() => {
    const s = portfolio.settings;
    const fullName = [s.firstName, s.accentMiddleName, s.lastName]
      .filter(Boolean)
      .join(' ')
      .toUpperCase();
    return {
      fullName,
      roleLine: portfolio.skills.map((sk) => sk.title).join(' · '),
      email: s.ownerEmail,
      company: s.studioRole,
      location: s.location,
      summary: s.resumeSummary,
      experience: portfolio.experience.map((e) => ({
        title: e.title,
        organization: e.organization,
        period: e.period,
        highlights: e.highlights,
      })),
      skillGroups: portfolio.skills.map((sk) => ({
        title: sk.title,
        items: sk.tooling.split('·').map((i) => i.trim()).filter(Boolean),
      })),
      selectedWorks: portfolio.projects.map((p) => ({
        title: p.title,
        category: p.category,
        year: p.year,
      })),
    };
  }, [portfolio]);

  const handleSelectCategory = useCallback((category: ProjectCategory) => {
    setActiveCategory(category);
    setActiveProjectId(null);
  }, []);

  const handleOpenProject = useCallback((project: ProjectItem) => {
    setActiveProjectId(project.id);
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveProjectId(null);
  }, []);

  const handlePrevProject = useCallback(() => {
    if (activeModalIndex < 0 || visibleProjects.length <= 1) return;
    const nextIdx = stepModalIndex(activeModalIndex, -1, visibleProjects.length);
    setActiveProjectId(visibleProjects[nextIdx].id);
  }, [activeModalIndex, visibleProjects]);

  const handleNextProject = useCallback(() => {
    if (activeModalIndex < 0 || visibleProjects.length <= 1) return;
    const nextIdx = stepModalIndex(activeModalIndex, 1, visibleProjects.length);
    setActiveProjectId(visibleProjects[nextIdx].id);
  }, [activeModalIndex, visibleProjects]);

  const handleDownloadResume = useCallback(() => {
    const pdfBytes = buildResumePdfBytes(liveResumeData);
    const buffer = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Azibapu_Success_Elijah_Resume.pdf';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadStatus('downloaded');
  }, [liveResumeData]);

  const handlePartnerInquiry = useCallback((discipline?: string) => {
    setSelectedDiscipline(discipline || 'Lino Studios Partnership');
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  if (onAdminRoute) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="portfolio-canvas flex min-h-screen items-center justify-center text-[var(--ink)]">
              <Loader2 className="h-7 w-7 animate-spin text-[var(--ink-subtle)]" />
            </div>
          }
        >
          <AdminDashboard
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onNavigateHome={navigateHome}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="portfolio-canvas relative isolate text-[var(--ink)]">
        {/* Compositor-only ambient navy gradient glow layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div ref={orbRef} className="ambient-glow-primary" />
          <div className="ambient-glow-secondary" />
        </div>

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[var(--cta-bg)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--cta-fg)]"
        >
          Skip to content
        </a>

        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          brandName={portfolio.settings.shortBrand}
        />

        <main id="main-content">
          <HeroSection
            settings={portfolio.settings}
            onDownloadResume={handleDownloadResume}
          />

          <MarqueeRibbon items={portfolio.settings.marqueeItems} />

          <ProjectsSection
            activeCategory={activeCategory}
            onSelectCategory={handleSelectCategory}
            projects={visibleProjects}
            onOpenProject={handleOpenProject}
          />

          <LinoStudiosSection
            settings={portfolio.settings}
            ventures={portfolio.ventures}
            onPartnerInquiry={handlePartnerInquiry}
          />

          <SkillsSection skills={portfolio.skills} />

          <ResumeSection
            studioName={portfolio.settings.studioName}
            experience={portfolio.experience}
            onDownloadResume={handleDownloadResume}
            downloadStatus={downloadStatus}
          />

          <ContactSection
            settings={portfolio.settings}
            selectedDiscipline={selectedDiscipline}
            onDisciplineChange={setSelectedDiscipline}
          />
        </main>

        <Footer
          settings={portfolio.settings}
          onDownloadResume={handleDownloadResume}
        />

        <ProjectModal
          project={activeProject}
          positionLabel={
            activeModalIndex >= 0
              ? `${activeModalIndex + 1} / ${visibleProjects.length}`
              : ''
          }
          canStep={visibleProjects.length > 1}
          onClose={handleCloseModal}
          onPrev={handlePrevProject}
          onNext={handleNextProject}
        />
      </div>
    </ErrorBoundary>
  );
}
