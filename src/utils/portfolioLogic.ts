export type ThemeMode = 'dark' | 'light';

export type ProjectCategory =
  | 'All'
  | 'Software'
  | 'Cybersecurity'
  | 'Graphic Design'
  | 'Illustration';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  client: string;
  role: string;
  summary: string;
  overview: string;
  outcome: string;
  deliverables: string[];
  tools: string[];
  imageUrl?: string;
  imageAlt: string;
  svgVariant?: 'security-matrix' | 'illustration-orbit';
  featured?: boolean;
  aspectClass?: string;
}

export interface ContactFormInput {
  name: string;
  email: string;
  discipline: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export interface SubmittedInquiry extends ContactFormInput {
  id: string;
  submittedAt: string;
}

export interface ResumeData {
  fullName: string;
  roleLine: string;
  email: string;
  company: string;
  location: string;
  summary: string;
  experience: Array<{
    title: string;
    organization: string;
    period: string;
    highlights: string[];
  }>;
  skillGroups: Array<{
    title: string;
    items: string[];
  }>;
  selectedWorks: Array<{
    title: string;
    category: string;
    year: string;
  }>;
}

export function resolveInitialTheme(savedValue: string | null | undefined): ThemeMode {
  return savedValue === 'light' || savedValue === 'dark' ? savedValue : 'dark';
}

export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function filterProjects(
  projects: readonly ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  if (category === 'All') {
    return [...projects];
  }
  return projects.filter((project) => project.category === category);
}

export function stepModalIndex(
  currentIndex: number,
  direction: -1 | 1,
  length: number
): number {
  if (length <= 0) {
    return 0;
  }
  return (currentIndex + direction + length) % length;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedDiscipline = input.discipline.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!trimmedDiscipline) {
    errors.discipline = 'Please select an inquiry focus.';
  }

  if (trimmedMessage.length < 12) {
    errors.message = 'Please share a brief project note (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatMailtoHref(
  recipient: string,
  input: Pick<ContactFormInput, 'name' | 'discipline' | 'message'>
): string {
  const subject = encodeURIComponent(
    `${input.discipline || 'Portfolio Inquiry'} — ${input.name.trim() || 'New Contact'}`
  );
  const body = encodeURIComponent(input.message.trim());
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapTextLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

/**
 * Generates a valid single-page PDF 1.4 resume document styled in deep navy
 * and crisp white tones using standard Helvetica fonts (zero runtime deps).
 */
export function buildResumePdfBytes(data: ResumeData): Uint8Array {
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 48;
  const contentWidth = pageWidth - marginX * 2;
  const ops: string[] = [];

  // Deep navy header band
  ops.push('0.039 0.086 0.180 rg');
  ops.push(`0 ${pageHeight - 122} ${pageWidth} 122 re f`);

  // Subtle accent rule below header
  ops.push('0.114 0.306 0.847 rg');
  ops.push(`0 ${pageHeight - 125} ${pageWidth} 3 re f`);

  // Header name
  ops.push('0.96 0.97 0.99 rg');
  ops.push('BT');
  ops.push('/F2 22 Tf');
  ops.push(`1 0 0 1 ${marginX} ${pageHeight - 54} Tm`);
  ops.push(`(${escapePdfText(data.fullName)}) Tj`);
  ops.push('ET');

  // Header role line
  ops.push('0.76 0.83 0.94 rg');
  ops.push('BT');
  ops.push('/F1 10.5 Tf');
  ops.push(`1 0 0 1 ${marginX} ${pageHeight - 76} Tm`);
  ops.push(`(${escapePdfText(data.roleLine)}) Tj`);
  ops.push('ET');

  // Contact row in header
  ops.push('0.92 0.95 0.98 rg');
  ops.push('BT');
  ops.push('/F1 9.5 Tf');
  ops.push(`1 0 0 1 ${marginX} ${pageHeight - 100} Tm`);
  ops.push(
    `(${escapePdfText(`${data.email}  |  ${data.company}  |  ${data.location}`)}) Tj`
  );
  ops.push('ET');

  let y = pageHeight - 156;

  const drawSectionHeading = (title: string) => {
    ops.push('0.039 0.086 0.180 rg');
    ops.push('BT');
    ops.push('/F2 11 Tf');
    ops.push(`1 0 0 1 ${marginX} ${y} Tm`);
    ops.push(`(${escapePdfText(title.toUpperCase())}) Tj`);
    ops.push('ET');

    ops.push('0.79 0.84 0.91 RG');
    ops.push('0.75 w');
    ops.push(`${marginX} ${y - 6} m ${marginX + contentWidth} ${y - 6} l S`);
    y -= 22;
  };

  // Profile summary
  drawSectionHeading('Executive Profile');
  const summaryLines = wrapTextLines(data.summary, 88);
  ops.push('0.18 0.25 0.36 rg');
  for (const line of summaryLines) {
    ops.push('BT /F1 9.5 Tf');
    ops.push(`1 0 0 1 ${marginX} ${y} Tm`);
    ops.push(`(${escapePdfText(line)}) Tj ET`);
    y -= 14;
  }
  y -= 12;

  // Experience & Leadership
  drawSectionHeading('Leadership & Experience');
  for (const role of data.experience) {
    if (y < 140) break;
    ops.push('0.039 0.086 0.180 rg');
    ops.push('BT /F2 10 Tf');
    ops.push(`1 0 0 1 ${marginX} ${y} Tm`);
    ops.push(`(${escapePdfText(`${role.title} — ${role.organization}`)}) Tj ET`);

    ops.push('0.35 0.43 0.56 rg');
    ops.push('BT /F1 9 Tf');
    ops.push(`1 0 0 1 ${marginX + contentWidth - 110} ${y} Tm`);
    ops.push(`(${escapePdfText(role.period)}) Tj ET`);
    y -= 15;

    ops.push('0.18 0.25 0.36 rg');
    for (const point of role.highlights) {
      const wrapped = wrapTextLines(`- ${point}`, 86);
      for (const wline of wrapped) {
        ops.push('BT /F1 9.2 Tf');
        ops.push(`1 0 0 1 ${marginX + 6} ${y} Tm`);
        ops.push(`(${escapePdfText(wline)}) Tj ET`);
        y -= 13;
      }
    }
    y -= 10;
  }

  // Skills Matrix (2 columns)
  drawSectionHeading('Core Disciplines & Capabilities');
  const colWidth = contentWidth / 2 - 12;
  const startSkillsY = y;
  data.skillGroups.slice(0, 4).forEach((group, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const gx = marginX + col * (colWidth + 24);
    const gy = startSkillsY - row * 68;

    ops.push('0.039 0.086 0.180 rg');
    ops.push('BT /F2 9.5 Tf');
    ops.push(`1 0 0 1 ${gx} ${gy} Tm`);
    ops.push(`(${escapePdfText(group.title)}) Tj ET`);

    const joined = group.items.join('  ·  ');
    const lines = wrapTextLines(joined, 42);
    ops.push('0.22 0.30 0.42 rg');
    lines.slice(0, 3).forEach((line, lIdx) => {
      ops.push('BT /F1 8.8 Tf');
      ops.push(`1 0 0 1 ${gx} ${gy - 14 - lIdx * 12} Tm`);
      ops.push(`(${escapePdfText(line)}) Tj ET`);
    });
  });
  y = startSkillsY - 142;

  // Selected Works
  drawSectionHeading('Selected Works');
  data.selectedWorks.forEach((work) => {
    if (y < 60) return;
    ops.push('0.039 0.086 0.180 rg');
    ops.push('BT /F2 9.2 Tf');
    ops.push(`1 0 0 1 ${marginX} ${y} Tm`);
    ops.push(`(${escapePdfText(work.title)}) Tj ET`);

    ops.push('0.35 0.43 0.56 rg');
    ops.push('BT /F1 9 Tf');
    ops.push(`1 0 0 1 ${marginX + 260} ${y} Tm`);
    ops.push(`(${escapePdfText(`${work.category}  |  ${work.year}`)}) Tj ET`);
    y -= 14;
  });

  // Footer
  ops.push('0.79 0.84 0.91 RG');
  ops.push('0.5 w');
  ops.push(`${marginX} 42 m ${marginX + contentWidth} 42 l S`);
  ops.push('0.35 0.43 0.56 rg');
  ops.push('BT /F1 8 Tf');
  ops.push(`1 0 0 1 ${marginX} 28 Tm`);
  ops.push(
    `(${escapePdfText(`${data.fullName} — Curriculum Vitae  |  ${data.email}`)}) Tj ET`
  );

  const streamContent = ops.join('\n');
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  let body = header;
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(body.length);
    body += obj;
  }

  const xrefStart = body.length;
  body += `xref\n0 ${objects.length + 1}\n`;
  body += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new TextEncoder().encode(body);
}
