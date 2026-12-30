import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  LINO_VENTURES,
  MARQUEE_ITEMS,
  OWNER,
  PROJECTS,
  RESUME_DATA,
  SKILL_DISCIPLINES,
} from '../data/portfolioData';
import type {
  CmsExperience,
  CmsInquiry,
  CmsProject,
  CmsSkill,
  CmsVenture,
  IconKey,
  InquiryStatus,
  PublicPortfolioData,
  SiteSettings,
} from '../types/cms';
import {
  isInquiryStatus,
  isValidDocumentId,
  slugifyId,
  validateExperiencePayload,
  validateInquirySubmission,
  validateProjectPayload,
  validateSiteSettingsPayload,
  validateSkillPayload,
  validateVenturePayload,
} from '../utils/portfolioValidation';
import { db, handleFirestoreError, OperationType } from './firebase';

const SITE_SETTINGS_PATH = 'siteSettings/main';

function formatTimestamp(val: unknown): { label: string; ms: number } {
  if (val && typeof val === 'object' && 'toMillis' in val) {
    const ts = val as Timestamp;
    const ms = ts.toMillis();
    return {
      ms,
      label: new Date(ms).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
    };
  }
  return { ms: Date.now(), label: 'Just now' };
}

function mapSkillIconKey(title: string): IconKey {
  const lower = title.toLowerCase();
  if (lower.includes('cyber') || lower.includes('security')) return 'security';
  if (lower.includes('graphic') || lower.includes('design')) return 'design';
  if (lower.includes('illustration') || lower.includes('art')) return 'illustration';
  if (lower.includes('lino') || lower.includes('studio')) return 'lino';
  return 'software';
}

function mapVentureDisciplineTarget(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('brand') || lower.includes('editorial')) {
    return 'Graphic Design & Identity';
  }
  if (lower.includes('art') || lower.includes('illustration')) {
    return 'Digital Illustration';
  }
  return 'Software Development';
}

export function getDefaultSiteSettings(): SiteSettings {
  return {
    firstName: 'Azibapu',
    accentMiddleName: 'Success',
    lastName: 'Elijah',
    shortBrand: OWNER.shortBrand,
    eyebrow: `${OWNER.studioRole} · ${OWNER.location}`,
    tagline: 'Software, Security & Visual Direction',
    bio: 'I build resilient software, harden digital infrastructure, and craft enduring visual identities and illustrations. As founder and CEO of Lino Studios, I lead multidisciplinary ventures where engineering precision meets editorial design.',
    ownerEmail: OWNER.email,
    location: OWNER.location,
    availability: OWNER.availability,
    studioName: OWNER.studioName,
    studioRole: OWNER.studioRole,
    studioDescription:
      'Founded and directed by Azibapu Success Elijah, Lino Studios brings secure software engineering, distinguished brand architecture, and bespoke digital illustration together under one roof.',
    studioQuote:
      'Strong design earns attention, resilient engineering earns trust, and thoughtful security keeps what you build standing.',
    resumeSummary: RESUME_DATA.summary,
    portraitUrl: OWNER.portraitUrl,
    studioImageUrl: OWNER.studioImageUrl,
    marqueeItems: [...MARQUEE_ITEMS],
  };
}

export function getDefaultCmsProjects(): CmsProject[] {
  return PROJECTS.map((p, idx) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    year: p.year,
    client: p.client,
    role: p.role,
    summary: p.summary,
    overview: p.overview,
    outcome: p.outcome,
    deliverables: [...p.deliverables],
    tools: [...p.tools],
    imageUrl: p.imageUrl ?? '',
    imageAlt: p.imageAlt,
    svgVariant: p.svgVariant ?? 'none',
    featured: Boolean(p.featured),
    order: idx,
  }));
}

export function getDefaultCmsSkills(): CmsSkill[] {
  return SKILL_DISCIPLINES.map((s, idx) => ({
    id: slugifyId(s.title, 'skill'),
    index: s.index,
    title: s.title,
    summary: s.summary,
    capabilities: [...s.capabilities],
    tooling: s.tooling,
    iconKey: mapSkillIconKey(s.title),
    order: idx,
  }));
}

export function getDefaultCmsVentures(): CmsVenture[] {
  return LINO_VENTURES.map((v, idx) => ({
    id: slugifyId(v.name, 'venture'),
    index: v.index,
    name: v.name,
    focus: v.focus,
    description: v.description,
    disciplineTarget: mapVentureDisciplineTarget(v.name),
    iconKey: mapSkillIconKey(v.name),
    order: idx,
  }));
}

export function getDefaultCmsExperience(): CmsExperience[] {
  return RESUME_DATA.experience.map((e, idx) => ({
    id: slugifyId(`${e.title}-${e.organization}`, 'exp'),
    title: e.title,
    organization: e.organization,
    period: e.period,
    highlights: [...e.highlights],
    order: idx,
  }));
}

export function getDefaultPublicPortfolio(): PublicPortfolioData {
  return {
    settings: getDefaultSiteSettings(),
    projects: getDefaultCmsProjects(),
    skills: getDefaultCmsSkills(),
    ventures: getDefaultCmsVentures(),
    experience: getDefaultCmsExperience(),
    source: 'fallback',
  };
}

export async function fetchPublicPortfolio(): Promise<PublicPortfolioData> {
  const defaults = getDefaultPublicPortfolio();

  try {
    const [settingsSnap, projectsSnap, skillsSnap, venturesSnap, expSnap] =
      await Promise.all([
        getDoc(doc(db, 'siteSettings', 'main')),
        getDocs(query(collection(db, 'projects'), orderBy('order', 'asc'), limit(50))),
        getDocs(query(collection(db, 'skills'), orderBy('order', 'asc'), limit(20))),
        getDocs(query(collection(db, 'ventures'), orderBy('order', 'asc'), limit(20))),
        getDocs(query(collection(db, 'experience'), orderBy('order', 'asc'), limit(20))),
      ]);

    const anyLiveData =
      settingsSnap.exists() ||
      !projectsSnap.empty ||
      !skillsSnap.empty ||
      !venturesSnap.empty ||
      !expSnap.empty;

    const settings: SiteSettings = settingsSnap.exists()
      ? {
          ...defaults.settings,
          ...(settingsSnap.data() as Partial<SiteSettings>),
          updatedAt: formatTimestamp(settingsSnap.data().updatedAt).label,
        }
      : defaults.settings;

    const projects: CmsProject[] = projectsSnap.empty
      ? defaults.projects
      : projectsSnap.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            title: String(d.title ?? ''),
            category: d.category as CmsProject['category'],
            year: String(d.year ?? ''),
            client: String(d.client ?? ''),
            role: String(d.role ?? ''),
            summary: String(d.summary ?? ''),
            overview: String(d.overview ?? ''),
            outcome: String(d.outcome ?? ''),
            deliverables: Array.isArray(d.deliverables) ? d.deliverables.map(String) : [],
            tools: Array.isArray(d.tools) ? d.tools.map(String) : [],
            imageUrl: String(d.imageUrl ?? ''),
            imageAlt: String(d.imageAlt ?? ''),
            svgVariant: (d.svgVariant ?? 'none') as CmsProject['svgVariant'],
            featured: Boolean(d.featured),
            order: typeof d.order === 'number' ? d.order : 0,
            createdAt: formatTimestamp(d.createdAt).label,
            updatedAt: formatTimestamp(d.updatedAt).label,
          };
        });

    const skills: CmsSkill[] = skillsSnap.empty
      ? defaults.skills
      : skillsSnap.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            index: String(d.index ?? '01.'),
            title: String(d.title ?? ''),
            summary: String(d.summary ?? ''),
            capabilities: Array.isArray(d.capabilities) ? d.capabilities.map(String) : [],
            tooling: String(d.tooling ?? ''),
            iconKey: (d.iconKey ?? 'software') as IconKey,
            order: typeof d.order === 'number' ? d.order : 0,
          };
        });

    const ventures: CmsVenture[] = venturesSnap.empty
      ? defaults.ventures
      : venturesSnap.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            index: String(d.index ?? '01.'),
            name: String(d.name ?? ''),
            focus: String(d.focus ?? ''),
            description: String(d.description ?? ''),
            disciplineTarget: String(d.disciplineTarget ?? 'Lino Studios Partnership'),
            iconKey: (d.iconKey ?? 'lino') as IconKey,
            order: typeof d.order === 'number' ? d.order : 0,
          };
        });

    const experience: CmsExperience[] = expSnap.empty
      ? defaults.experience
      : expSnap.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            title: String(d.title ?? ''),
            organization: String(d.organization ?? ''),
            period: String(d.period ?? ''),
            highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
            order: typeof d.order === 'number' ? d.order : 0,
          };
        });

    return {
      settings,
      projects,
      skills,
      ventures,
      experience,
      source: anyLiveData ? 'firestore' : 'fallback',
    };
  } catch (error) {
    console.warn('Using bundled portfolio content while Firestore loads:', error);
    return defaults;
  }
}

export async function submitPublicInquiry(input: {
  name: string;
  email: string;
  discipline: string;
  message: string;
}): Promise<{ id: string; submittedAt: string; emailDispatched: boolean }> {
  const checked = validateInquirySubmission(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Please check the inquiry fields.');
  }

  const ref = doc(collection(db, 'inquiries'));
  try {
    await setDoc(ref, {
      name: checked.data.name,
      email: checked.data.email,
      discipline: checked.data.discipline,
      message: checked.data.message,
      status: 'new',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${ref.id}`);
  }

  // Best-effort server email relay notification (only delivers if mail provider key is configured)
  let emailDispatched = false;
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(checked.data),
    });
    if (response.ok) {
      const json = (await response.json()) as { sent?: boolean };
      emailDispatched = Boolean(json.sent);
    }
  } catch {
    // Firestore inbox save already succeeded; silently allow mailto fallback
  }

  return {
    id: ref.id,
    submittedAt: new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }),
    emailDispatched,
  };
}

// --- Admin Write / Read Operations (Protected by verified owner Firestore rules) ---

export async function saveSiteSettings(input: SiteSettings): Promise<void> {
  const checked = validateSiteSettingsPayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid site settings.');
  }
  const ref = doc(db, 'siteSettings', 'main');
  try {
    await setDoc(ref, {
      ...checked.data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SITE_SETTINGS_PATH);
  }
}

export async function createProject(
  input: Omit<CmsProject, 'id' | 'createdAt' | 'updatedAt'>,
  preferredId?: string
): Promise<string> {
  const checked = validateProjectPayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid project data.');
  }
  const idCandidate = preferredId && isValidDocumentId(preferredId)
    ? preferredId
    : `${slugifyId(checked.data.title, 'project')}-${Date.now().toString(36).slice(-4)}`;
  const ref = doc(db, 'projects', idCandidate);
  try {
    await setDoc(ref, {
      ...checked.data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `projects/${ref.id}`);
  }
}

export async function updateProject(
  id: string,
  input: Omit<CmsProject, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const checked = validateProjectPayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid project data.');
  }
  const ref = doc(db, 'projects', id);
  try {
    await updateDoc(ref, {
      ...checked.data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
  }
}

export async function createSkill(
  input: Omit<CmsSkill, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const checked = validateSkillPayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid skill data.');
  }
  const id = `${slugifyId(checked.data.title, 'skill')}-${Date.now().toString(36).slice(-4)}`;
  const ref = doc(db, 'skills', id);
  try {
    await setDoc(ref, {
      ...checked.data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `skills/${id}`);
  }
}

export async function updateSkill(
  id: string,
  input: Omit<CmsSkill, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const checked = validateSkillPayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid skill data.');
  }
  try {
    await updateDoc(doc(db, 'skills', id), {
      ...checked.data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `skills/${id}`);
  }
}

export async function deleteSkill(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
  }
}

export async function createVenture(
  input: Omit<CmsVenture, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const checked = validateVenturePayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid venture data.');
  }
  const id = `${slugifyId(checked.data.name, 'venture')}-${Date.now().toString(36).slice(-4)}`;
  const ref = doc(db, 'ventures', id);
  try {
    await setDoc(ref, {
      ...checked.data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `ventures/${id}`);
  }
}

export async function updateVenture(
  id: string,
  input: Omit<CmsVenture, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const checked = validateVenturePayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid venture data.');
  }
  try {
    await updateDoc(doc(db, 'ventures', id), {
      ...checked.data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `ventures/${id}`);
  }
}

export async function deleteVenture(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'ventures', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `ventures/${id}`);
  }
}

export async function createExperience(
  input: Omit<CmsExperience, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const checked = validateExperiencePayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid experience data.');
  }
  const id = `${slugifyId(checked.data.title, 'exp')}-${Date.now().toString(36).slice(-4)}`;
  const ref = doc(db, 'experience', id);
  try {
    await setDoc(ref, {
      ...checked.data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `experience/${id}`);
  }
}

export async function updateExperience(
  id: string,
  input: Omit<CmsExperience, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const checked = validateExperiencePayload(input);
  if (!checked.valid || !checked.data) {
    throw new Error(checked.error || 'Invalid experience data.');
  }
  try {
    await updateDoc(doc(db, 'experience', id), {
      ...checked.data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `experience/${id}`);
  }
}

export async function deleteExperience(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'experience', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `experience/${id}`);
  }
}

export async function fetchAdminInquiries(): Promise<CmsInquiry[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      const created = formatTimestamp(data.createdAt);
      const updated = formatTimestamp(data.updatedAt);
      const rawStatus = String(data.status ?? 'new');
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        discipline: String(data.discipline ?? ''),
        message: String(data.message ?? ''),
        status: isInquiryStatus(rawStatus) ? rawStatus : 'new',
        adminNote: String(data.adminNote ?? ''),
        createdAtLabel: created.label,
        createdAtMs: created.ms,
        updatedAtLabel: updated.label,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiry(
  id: string,
  updates: { status: InquiryStatus; adminNote: string }
): Promise<void> {
  if (!isInquiryStatus(updates.status)) {
    throw new Error('Invalid inquiry status.');
  }
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status: updates.status,
      adminNote: updates.adminNote.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
  }
}

/**
 * Explicit one-time admin action that populates Firestore with the initial
 * portfolio content so the owner can immediately edit everything from the CMS.
 */
export async function seedDefaultPortfolioToFirestore(): Promise<void> {
  const defaults = getDefaultPublicPortfolio();
  const batch = writeBatch(db);

  batch.set(doc(db, 'siteSettings', 'main'), {
    ...defaults.settings,
    updatedAt: serverTimestamp(),
  });

  defaults.projects.forEach((p) => {
    const { id, ...rest } = p;
    batch.set(doc(db, 'projects', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  defaults.skills.forEach((s) => {
    const { id, ...rest } = s;
    batch.set(doc(db, 'skills', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  defaults.ventures.forEach((v) => {
    const { id, ...rest } = v;
    batch.set(doc(db, 'ventures', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  defaults.experience.forEach((e) => {
    const { id, ...rest } = e;
    batch.set(doc(db, 'experience', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch:seedPortfolio');
  }
}
