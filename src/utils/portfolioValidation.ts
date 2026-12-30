import type {
  CmsExperience,
  CmsProject,
  CmsSkill,
  CmsVenture,
  IconKey,
  InquiryStatus,
  ProjectCategoryStrict,
  SiteSettings,
  SvgVariantStrict,
} from '../types/cms';

export const ADMIN_ROUTE_PATH = '/studio-vault-7k9p2m';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const YEAR_RE = /^[0-9]{4}(-[0-9]{4})?$/;
const DOC_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const HTTP_URL_RE = /^https?:\/\/[^\s]+$/;
const REL_PATH_RE = /^\/[a-zA-Z0-9_./-]+$/;
const MEDIA_REF_RE = /^media:[a-zA-Z0-9_-]{1,128}$/;

const VALID_CATEGORIES: readonly ProjectCategoryStrict[] = [
  'Software',
  'Cybersecurity',
  'Graphic Design',
  'Illustration',
];
const VALID_SVG_VARIANTS: readonly SvgVariantStrict[] = [
  'none',
  'security-matrix',
  'illustration-orbit',
];
const VALID_ICON_KEYS: readonly IconKey[] = [
  'software',
  'security',
  'design',
  'illustration',
  'lino',
];
const VALID_INQUIRY_STATUSES: readonly InquiryStatus[] = [
  'new',
  'read',
  'replied',
  'archived',
];

export function isAdminRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === ADMIN_ROUTE_PATH;
}

export function isValidDocumentId(id: string): boolean {
  return DOC_ID_RE.test(id);
}

export function slugifyId(input: string, fallbackPrefix = 'item'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned.length >= 2) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function isSafeAssetUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed === '') return true;
  if (trimmed.length > 600) return false;
  if (trimmed.includes('..') || trimmed.startsWith('//')) return false;
  return HTTP_URL_RE.test(trimmed) || MEDIA_REF_RE.test(trimmed) || REL_PATH_RE.test(trimmed);
}

export function normalizeSafeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!isSafeAssetUrl(trimmed)) return '';
  return trimmed;
}

export function isInquiryStatus(value: string): value is InquiryStatus {
  return (VALID_INQUIRY_STATUSES as readonly string[]).includes(value);
}

export function parseDelimitedList(
  raw: string,
  separator: 'line' | 'comma',
  maxItems: number,
  maxItemLength: number
): string[] {
  const parts =
    separator === 'line' ? raw.split(/\r?\n/) : raw.split(',');
  return parts
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, maxItems)
    .map((item) => item.slice(0, maxItemLength));
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function clampOrder(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(999, Math.round(val)));
}

export interface ValidationOutcome<T> {
  valid: boolean;
  error?: string;
  data?: T;
}

export function validateSiteSettingsPayload(
  input: SiteSettings
): ValidationOutcome<SiteSettings> {
  const email = input.ownerEmail.trim();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return { valid: false, error: 'Owner email must be a valid email address.' };
  }
  const portraitUrl = input.portraitUrl.trim();
  if (!isSafeAssetUrl(portraitUrl)) {
    return {
      valid: false,
      error: 'Portrait URL must be empty, start with https://, http://, or a safe / path.',
    };
  }
  const studioImageUrl = input.studioImageUrl.trim();
  if (!isSafeAssetUrl(studioImageUrl)) {
    return {
      valid: false,
      error: 'Studio image URL must be empty, start with https://, http://, or a safe / path.',
    };
  }

  const data: SiteSettings = {
    firstName: clampString(input.firstName, 60),
    accentMiddleName: clampString(input.accentMiddleName, 60),
    lastName: clampString(input.lastName, 60),
    shortBrand: clampString(input.shortBrand, 60),
    eyebrow: clampString(input.eyebrow, 140),
    tagline: clampString(input.tagline, 140),
    bio: clampString(input.bio, 900),
    ownerEmail: email,
    location: clampString(input.location, 120),
    availability: clampString(input.availability, 180),
    studioName: clampString(input.studioName, 80),
    studioRole: clampString(input.studioRole, 120),
    studioDescription: clampString(input.studioDescription, 900),
    studioQuote: clampString(input.studioQuote, 360),
    resumeSummary: clampString(input.resumeSummary, 900),
    portraitUrl,
    studioImageUrl,
    marqueeItems: input.marqueeItems
      .map((item) => clampString(item, 60))
      .filter(Boolean)
      .slice(0, 60),
  };

  if (
    !data.firstName ||
    !data.lastName ||
    !data.shortBrand ||
    !data.eyebrow ||
    !data.tagline ||
    !data.bio ||
    !data.location ||
    !data.availability ||
    !data.studioName ||
    !data.studioRole ||
    !data.studioDescription ||
    !data.studioQuote ||
    !data.resumeSummary
  ) {
    return { valid: false, error: 'All profile and studio text fields are required.' };
  }

  return { valid: true, data };
}

export function validateProjectPayload(
  input: Omit<CmsProject, 'id' | 'createdAt' | 'updatedAt'>
): ValidationOutcome<Omit<CmsProject, 'id' | 'createdAt' | 'updatedAt'>> {
  const title = clampString(input.title, 120);
  if (title.length < 2) {
    return { valid: false, error: 'Project title must be at least 2 characters.' };
  }
  if (!VALID_CATEGORIES.includes(input.category)) {
    return { valid: false, error: 'Select a valid project category.' };
  }
  const year = input.year.trim();
  if (!YEAR_RE.test(year)) {
    return { valid: false, error: 'Year must be YYYY or YYYY-YYYY (e.g. 2026).' };
  }
  const imageUrl = input.imageUrl.trim();
  if (!isSafeAssetUrl(imageUrl)) {
    return {
      valid: false,
      error: 'Image URL must be empty, start with https://, http://, or a safe / path.',
    };
  }
  if (!VALID_SVG_VARIANTS.includes(input.svgVariant)) {
    return { valid: false, error: 'Select a valid artwork variant.' };
  }

  const data: Omit<CmsProject, 'id' | 'createdAt' | 'updatedAt'> = {
    title,
    category: input.category,
    year,
    client: clampString(input.client, 120),
    role: clampString(input.role, 120),
    summary: clampString(input.summary, 360),
    overview: clampString(input.overview, 1400),
    outcome: clampString(input.outcome, 600),
    deliverables: input.deliverables
      .map((d) => clampString(d, 80))
      .filter(Boolean)
      .slice(0, 12),
    tools: input.tools
      .map((t) => clampString(t, 60))
      .filter(Boolean)
      .slice(0, 15),
    imageUrl,
    imageAlt: clampString(input.imageAlt, 280),
    svgVariant: input.svgVariant,
    featured: Boolean(input.featured),
    order: clampOrder(input.order),
  };

  if (!data.client || !data.role || !data.summary || !data.overview || !data.outcome) {
    return { valid: false, error: 'Client, role, summary, overview, and outcome are required.' };
  }

  return { valid: true, data };
}

export function validateSkillPayload(
  input: Omit<CmsSkill, 'id' | 'createdAt' | 'updatedAt'>
): ValidationOutcome<Omit<CmsSkill, 'id' | 'createdAt' | 'updatedAt'>> {
  const title = clampString(input.title, 80);
  if (title.length < 2) {
    return { valid: false, error: 'Skill title must be at least 2 characters.' };
  }
  if (!VALID_ICON_KEYS.includes(input.iconKey)) {
    return { valid: false, error: 'Select a valid vector icon.' };
  }
  const data: Omit<CmsSkill, 'id' | 'createdAt' | 'updatedAt'> = {
    index: clampString(input.index, 10),
    title,
    summary: clampString(input.summary, 360),
    capabilities: input.capabilities
      .map((c) => clampString(c, 160))
      .filter(Boolean)
      .slice(0, 12),
    tooling: clampString(input.tooling, 300),
    iconKey: input.iconKey,
    order: clampOrder(input.order),
  };
  if (!data.index || !data.summary || !data.tooling) {
    return { valid: false, error: 'Index, summary, and tooling are required.' };
  }
  return { valid: true, data };
}

export function validateVenturePayload(
  input: Omit<CmsVenture, 'id' | 'createdAt' | 'updatedAt'>
): ValidationOutcome<Omit<CmsVenture, 'id' | 'createdAt' | 'updatedAt'>> {
  const name = clampString(input.name, 80);
  if (name.length < 2) {
    return { valid: false, error: 'Venture name must be at least 2 characters.' };
  }
  if (!VALID_ICON_KEYS.includes(input.iconKey)) {
    return { valid: false, error: 'Select a valid vector icon.' };
  }
  const data: Omit<CmsVenture, 'id' | 'createdAt' | 'updatedAt'> = {
    index: clampString(input.index, 10),
    name,
    focus: clampString(input.focus, 100),
    description: clampString(input.description, 450),
    disciplineTarget: clampString(input.disciplineTarget, 80),
    iconKey: input.iconKey,
    order: clampOrder(input.order),
  };
  if (!data.index || !data.focus || !data.description || !data.disciplineTarget) {
    return { valid: false, error: 'Index, focus, description, and inquiry target are required.' };
  }
  return { valid: true, data };
}

export function validateExperiencePayload(
  input: Omit<CmsExperience, 'id' | 'createdAt' | 'updatedAt'>
): ValidationOutcome<Omit<CmsExperience, 'id' | 'createdAt' | 'updatedAt'>> {
  const title = clampString(input.title, 120);
  if (title.length < 2) {
    return { valid: false, error: 'Role title must be at least 2 characters.' };
  }
  const data: Omit<CmsExperience, 'id' | 'createdAt' | 'updatedAt'> = {
    title,
    organization: clampString(input.organization, 120),
    period: clampString(input.period, 60),
    highlights: input.highlights
      .map((h) => clampString(h, 320))
      .filter(Boolean)
      .slice(0, 10),
    order: clampOrder(input.order),
  };
  if (!data.organization || !data.period || data.highlights.length === 0) {
    return {
      valid: false,
      error: 'Organization, period, and at least one highlight are required.',
    };
  }
  return { valid: true, data };
}

export function validateInquirySubmission(input: {
  name: string;
  email: string;
  discipline: string;
  message: string;
}): ValidationOutcome<{
  name: string;
  email: string;
  discipline: string;
  message: string;
}> {
  const name = clampString(input.name, 120);
  const email = input.email.trim();
  const discipline = clampString(input.discipline, 120);
  const message = clampString(input.message, 4000);

  if (name.length < 2) {
    return { valid: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (discipline.length < 2) {
    return { valid: false, error: 'Please select an inquiry focus.' };
  }
  if (message.length < 12) {
    return { valid: false, error: 'Please share a brief project note (at least 12 characters).' };
  }
  return { valid: true, data: { name, email, discipline, message } };
}
