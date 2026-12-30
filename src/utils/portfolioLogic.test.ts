import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildResumePdfBytes,
  filterProjects,
  formatMailtoHref,
  resolveInitialTheme,
  stepModalIndex,
  toggleThemeMode,
  validateContactForm,
  type ProjectItem,
} from './portfolioLogic';
import { MARQUEE_ITEMS, RESUME_DATA } from '../data/portfolioData';

const SAMPLE_PROJECTS: ProjectItem[] = [
  {
    id: 'a',
    title: 'Alpha App',
    category: 'Software',
    year: '2026',
    client: 'Client A',
    role: 'Engineer',
    summary: 'Software summary',
    overview: 'Software overview',
    outcome: 'Software outcome',
    deliverables: ['Web App'],
    tools: ['TypeScript'],
    imageAlt: 'Alpha preview',
  },
  {
    id: 'b',
    title: 'Beta Shield',
    category: 'Cybersecurity',
    year: '2026',
    client: 'Client B',
    role: 'Security Lead',
    summary: 'Security summary',
    overview: 'Security overview',
    outcome: 'Security outcome',
    deliverables: ['Audit'],
    tools: ['OWASP'],
    imageAlt: 'Beta preview',
  },
  {
    id: 'c',
    title: 'Gamma Monograph',
    category: 'Graphic Design',
    year: '2025',
    client: 'Client C',
    role: 'Designer',
    summary: 'Design summary',
    overview: 'Design overview',
    outcome: 'Design outcome',
    deliverables: ['Brand Book'],
    tools: ['InDesign'],
    imageAlt: 'Gamma preview',
  },
];

test('theme defaults to dark navy and toggles cleanly', () => {
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme(undefined), 'dark');
  assert.equal(resolveInitialTheme('invalid'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(toggleThemeMode('dark'), 'light');
  assert.equal(toggleThemeMode('light'), 'dark');
});

test('filterProjects returns all items or exact discipline matches', () => {
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'All').length, 3);
  const cyber = filterProjects(SAMPLE_PROJECTS, 'Cybersecurity');
  assert.equal(cyber.length, 1);
  assert.equal(cyber[0].id, 'b');
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'Illustration').length, 0);
});

test('stepModalIndex wraps around smoothly in both directions', () => {
  assert.equal(stepModalIndex(0, -1, 4), 3);
  assert.equal(stepModalIndex(3, 1, 4), 0);
  assert.equal(stepModalIndex(1, 1, 4), 2);
  assert.equal(stepModalIndex(0, 1, 0), 0);
});

test('validateContactForm enforces required fields and email format', () => {
  const empty = validateContactForm({
    name: ' ',
    email: '',
    discipline: '',
    message: 'short',
  });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.discipline);
  assert.ok(empty.errors.message);

  const badEmail = validateContactForm({
    name: 'Ada Lovelace',
    email: 'not-an-email',
    discipline: 'Software Development',
    message: 'Would love to collaborate on a new web product.',
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);
  assert.equal(badEmail.errors.name, undefined);

  const valid = validateContactForm({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    discipline: 'Cybersecurity Consulting',
    message: 'We need a thorough security review before our Q2 launch.',
  });
  assert.equal(valid.valid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('formatMailtoHref properly encodes inquiry parameters', () => {
  const href = formatMailtoHref('Azibapusuccess@gmail.com', {
    name: 'Grace Hopper',
    discipline: 'Lino Studios Partnership',
    message: 'Hello Azibapu, let us discuss a studio venture.',
  });
  assert.ok(href.startsWith('mailto:Azibapusuccess@gmail.com?subject='));
  assert.ok(href.includes('Lino%20Studios%20Partnership'));
  assert.ok(href.includes('Grace%20Hopper'));
});

test('buildResumePdfBytes creates a valid PDF 1.4 document with key content', () => {
  const bytes = buildResumePdfBytes(RESUME_DATA);
  assert.ok(bytes instanceof Uint8Array);
  assert.ok(bytes.length > 1000);
  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.endsWith('%%EOF'));
  assert.ok(text.includes('AZIBAPU SUCCESS ELIJAH'));
  assert.ok(text.includes('Lino Studios'));
  assert.ok(text.includes('Azibapusuccess@gmail.com'));
  assert.ok(text.includes('xref'));
});

test('MARQUEE_ITEMS contains unique services without UX/UI and within Firestore limit', () => {
  assert.ok(MARQUEE_ITEMS.length >= 30 && MARQUEE_ITEMS.length <= 60);
  const normalized = MARQUEE_ITEMS.map((item) => item.toLowerCase().trim());
  assert.equal(new Set(normalized).size, MARQUEE_ITEMS.length);
  for (const item of normalized) {
    assert.ok(!/\bux\b|\bui\b|ui\/ux|ux\/ui/.test(item), `Unexpected UX/UI entry: ${item}`);
  }
  const required = [
    'Brand Identity Design',
    'Logo Systems',
    'Brand Guidelines',
    'Visual Communication',
    'Print Design',
    'Marketing & Advertising',
    'Social Media Design',
    'Ethical Hacking',
    'SOC Analysis',
    'GRC & Compliance',
    'Portrait Illustration',
    'Character Design',
    'Cartoon Design',
    'Album Cover Art',
    'PHP & Laravel',
    'MERN Stack',
    'Node.js',
    'Express.js',
    'MongoDB',
    'SQL Databases',
  ];
  for (const req of required) {
    assert.ok(MARQUEE_ITEMS.includes(req), `Missing expected marquee item: ${req}`);
  }
});
