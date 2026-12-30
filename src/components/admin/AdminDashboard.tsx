import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Database,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  Moon,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider, isAuthorizedAdmin } from '../../lib/firebase';
import {
  fetchAdminInquiries,
  fetchPublicPortfolio,
  seedDefaultPortfolioToFirestore,
} from '../../lib/portfolioStore';
import type { CmsInquiry, PublicPortfolioData } from '../../types/cms';
import type { ThemeMode } from '../../utils/portfolioLogic';
import { AzibapuLogoMark } from '../BrandIcons';
import { formatAdminError, StatusNotice } from './AdminShared';
import { ExperienceTab, ProjectsTab, SkillsTab, VenturesTab } from './CollectionTabs';
import { InboxTab } from './InboxTab';
import { SiteSettingsTab } from './SiteSettingsTab';

type AdminTab = 'overview' | 'inbox' | 'settings' | 'projects' | 'ventures' | 'skills' | 'experience';

interface AdminDashboardProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
}

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'inbox', label: 'Inbox' },
  { id: 'settings', label: 'Site & Hero' },
  { id: 'projects', label: 'Projects' },
  { id: 'ventures', label: 'Lino Ventures' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Resume' },
];

export function AdminDashboard({
  theme,
  onToggleTheme,
  onNavigateHome,
}: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('overview');
  const [portfolio, setPortfolio] = useState<PublicPortfolioData | null>(null);
  const [inquiries, setInquiries] = useState<CmsInquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const authorized = isAuthorizedAdmin(user);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [pubData, inboxData] = await Promise.all([
        fetchPublicPortfolio(),
        fetchAdminInquiries(),
      ]);
      setPortfolio(pubData);
      setInquiries(inboxData);
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authorized) {
      void loadAll();
    } else {
      setInquiries([]);
      setPortfolio(null);
    }
  }, [authorized, loadAll]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(formatAdminError(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSeedDefaults = async () => {
    if (
      !window.confirm(
        'Populate Firestore with the default portfolio content? Existing documents with matching IDs will be overwritten.'
      )
    ) {
      return;
    }
    setSeeding(true);
    setNotice(null);
    try {
      await seedDefaultPortfolioToFirestore();
      await loadAll();
      setNotice({
        type: 'success',
        text: 'Default portfolio content synced to Firestore. Every section is now editable.',
      });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setSeeding(false);
    }
  };

  const unreadCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="portfolio-canvas min-h-screen text-[var(--ink)]">
      {/* Top Studio Control Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 lg:px-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <AzibapuLogoMark className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-[var(--ink)]">
                Studio Control Console
              </p>
              <p className="truncate text-[11px] text-[var(--ink-subtle)]">
                Private Management Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>

            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Live Site</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--cta-fg)] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 lg:px-8 lg:py-12">
        {!authReady ? (
          <div className="flex min-h-[55vh] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-[var(--ink-subtle)]" />
          </div>
        ) : !user ? (
          /* Unauthenticated Owner Sign-In Gate */
          <div className="mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--hero-name-accent)]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="font-display mt-5 text-2xl font-bold tracking-tight text-[var(--ink)]">
              Authorized Access Only
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              Sign in with the verified owner Google account to manage live portfolio
              content, Lino Studios ventures, and private inquiries.
            </p>

            {authError && (
              <p
                role="alert"
                className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400"
              >
                {authError}
              </p>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={handleSignIn}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] disabled:opacity-60 cursor-pointer"
            >
              {authBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign in with Google</span>
              )}
            </button>
          </div>
        ) : !authorized ? (
          /* Signed-in but NOT the verified owner account */
          <div className="mx-auto max-w-md rounded-2xl border border-red-500/30 bg-[var(--surface-solid)] p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="font-display mt-5 text-2xl font-bold tracking-tight text-[var(--ink)]">
              Access Denied
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              You are signed in as <span className="font-medium text-[var(--ink)]">{user.email}</span>.
              Only the verified account <span className="font-medium text-[var(--ink)]">{ADMIN_EMAIL}</span>{' '}
              is permitted to access this workspace.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
          </div>
        ) : (
          /* Authenticated Verified Owner Workspace */
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-4">
              {TABS.map((t) => {
                const isActive = tab === t.id;
                const badge = t.id === 'inbox' && unreadCount > 0 ? ` (${unreadCount})` : '';
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`min-h-10 rounded-md border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-transparent bg-[var(--cta-bg)] text-[var(--cta-fg)]'
                        : 'border-[var(--border)] bg-[var(--surface-solid)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {t.label}
                    {badge}
                  </button>
                );
              })}
            </div>

            <StatusNotice notice={notice} />

            {loadingData || !portfolio ? (
              <div className="flex min-h-[35vh] items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-subtle)]" />
              </div>
            ) : (
              <>
                {tab === 'overview' && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                      {[
                        { label: 'New Messages', value: unreadCount },
                        { label: 'Projects', value: portfolio.projects.length },
                        { label: 'Ventures', value: portfolio.ventures.length },
                        { label: 'Skill Disciplines', value: portfolio.skills.length },
                        { label: 'Resume Roles', value: portfolio.experience.length },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-5"
                        >
                          <p className="text-xs font-medium text-[var(--ink-subtle)]">
                            {stat.label}
                          </p>
                          <p className="font-display mt-2 text-3xl font-bold text-[var(--ink)]">
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="max-w-xl">
                          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                            Live Database Status
                          </h2>
                          <p className="mt-1 text-sm text-[var(--ink-muted)]">
                            {portfolio.source === 'firestore'
                              ? 'Connected to live Firestore content. Every change you save updates the public portfolio immediately.'
                              : 'Firestore is currently empty and the public site is displaying default content. Seed once below to unlock editing on every item.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={seeding}
                          onClick={handleSeedDefaults}
                          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-xs font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] disabled:opacity-60 cursor-pointer"
                        >
                          {seeding ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Database className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>Seed Default Content</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'inbox' && (
                  <InboxTab inquiries={inquiries} onChanged={loadAll} />
                )}

                {tab === 'settings' && (
                  <SiteSettingsTab
                    initialSettings={portfolio.settings}
                    onSaved={loadAll}
                  />
                )}

                {tab === 'projects' && (
                  <ProjectsTab projects={portfolio.projects} onChanged={loadAll} />
                )}

                {tab === 'ventures' && (
                  <VenturesTab ventures={portfolio.ventures} onChanged={loadAll} />
                )}

                {tab === 'skills' && (
                  <SkillsTab skills={portfolio.skills} onChanged={loadAll} />
                )}

                {tab === 'experience' && (
                  <ExperienceTab experience={portfolio.experience} onChanged={loadAll} />
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
