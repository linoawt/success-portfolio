export type IconKey = 'software' | 'security' | 'design' | 'illustration' | 'lino';
export type InquiryStatus = 'new' | 'read' | 'replied' | 'archived';
export type ProjectCategoryStrict =
  | 'Software'
  | 'Cybersecurity'
  | 'Graphic Design'
  | 'Illustration';
export type SvgVariantStrict = 'none' | 'security-matrix' | 'illustration-orbit';

export interface SiteSettings {
  firstName: string;
  accentMiddleName: string;
  lastName: string;
  shortBrand: string;
  eyebrow: string;
  tagline: string;
  bio: string;
  ownerEmail: string;
  location: string;
  availability: string;
  studioName: string;
  studioRole: string;
  studioDescription: string;
  studioQuote: string;
  resumeSummary: string;
  portraitUrl: string;
  studioImageUrl: string;
  marqueeItems: string[];
  updatedAt?: string;
}

export interface CmsProject {
  id: string;
  title: string;
  category: ProjectCategoryStrict;
  year: string;
  client: string;
  role: string;
  summary: string;
  overview: string;
  outcome: string;
  deliverables: string[];
  tools: string[];
  imageUrl: string;
  imageAlt: string;
  svgVariant: SvgVariantStrict;
  featured: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsSkill {
  id: string;
  index: string;
  title: string;
  summary: string;
  capabilities: string[];
  tooling: string;
  iconKey: IconKey;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsVenture {
  id: string;
  index: string;
  name: string;
  focus: string;
  description: string;
  disciplineTarget: string;
  iconKey: IconKey;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsExperience {
  id: string;
  title: string;
  organization: string;
  period: string;
  highlights: string[];
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsInquiry {
  id: string;
  name: string;
  email: string;
  discipline: string;
  message: string;
  status: InquiryStatus;
  adminNote: string;
  createdAtLabel: string;
  createdAtMs: number;
  updatedAtLabel?: string;
}

export interface PublicPortfolioData {
  settings: SiteSettings;
  projects: CmsProject[];
  skills: CmsSkill[];
  ventures: CmsVenture[];
  experience: CmsExperience[];
  source: 'firestore' | 'fallback';
}
