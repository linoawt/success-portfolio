import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LinoStudiosSection } from './components/LinoStudiosSection';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeSection } from './components/ResumeSection';
import { SkillsSection } from './components/SkillsSection';
import { INQUIRY_DISCIPLINES, PROJECTS, RESUME_DATA } from './data/portfolioData';
import {
  buildResumePdfBytes,
  filterProjects,
  resolveInitialTheme,
  stepModalIndex,
  toggleThemeMode,
  type ProjectCategory,
  type ProjectItem,
  type SubmittedInquiry,
  type ThemeMode,
} from './utils/portfolioLogic';

const THEME_STORAGE_KEY = 'azibapu-theme';
const INQUIRIES_STORAGE_KEY = 'azibapu-inquiries';

function loadInitialTheme(): ThemeMode {
  try {
    return resolveInitialTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'dark';
  }
}

function loadSavedInquiries(): SubmittedInquiry[] {
  try {
    const raw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloaded'>('idle');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>(
    INQUIRY_DISCIPLINES[0]
  );
  const [recentInquiries, setRecentInquiries] = useState<SubmittedInquiry[]>(
    loadSavedInquiries
  );
  const orbRef = useRef<HTMLDivElement>(null);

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

  // Smooth compositor-only gradient spotlight tracking pointer movement (zero layout/paint thrashing)
  useEffect(() => {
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
        // Offset by half the 680px orb width/height to center on cursor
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
  }, []);

  // Reset download confirmation label after a brief pause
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

  const visibleProjects = useMemo(
    () => filterProjects(PROJECTS, activeCategory),
    [activeCategory]
  );

  const activeModalIndex = useMemo(() => {
    if (!activeProjectId) return -1;
    return visibleProjects.findIndex((p) => p.id === activeProjectId);
  }, [activeProjectId, visibleProjects]);

  const activeProject: ProjectItem | null =
    activeModalIndex >= 0 ? visibleProjects[activeModalIndex] : null;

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
    const pdfBytes = buildResumePdfBytes(RESUME_DATA);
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
  }, []);

  const handlePartnerInquiry = useCallback((discipline?: string) => {
    setSelectedDiscipline(discipline || 'Lino Studios Partnership');
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSubmitInquiry = useCallback((inquiry: SubmittedInquiry) => {
    setRecentInquiries((prev) => {
      const updated = [inquiry, ...prev].slice(0, 10);
      try {
        localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  return (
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

      <Navbar theme={theme} onToggleTheme={handleToggleTheme} />

      <main id="main-content">
        <HeroSection onDownloadResume={handleDownloadResume} />

        <MarqueeRibbon />

        <ProjectsSection
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          projects={visibleProjects}
          onOpenProject={handleOpenProject}
        />

        <LinoStudiosSection onPartnerInquiry={handlePartnerInquiry} />

        <SkillsSection />

        <ResumeSection
          onDownloadResume={handleDownloadResume}
          downloadStatus={downloadStatus}
        />

        <ContactSection
          selectedDiscipline={selectedDiscipline}
          onDisciplineChange={setSelectedDiscipline}
          recentInquiries={recentInquiries}
          onSubmitInquiry={handleSubmitInquiry}
        />
      </main>

      <Footer onDownloadResume={handleDownloadResume} />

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
  );
}
