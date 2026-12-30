import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ADMIN_ROUTE_PATH,
  isAdminRoute,
  isInquiryStatus,
  isSafeAssetUrl,
  isValidDocumentId,
  parseDelimitedList,
  slugifyId,
  validateInquirySubmission,
  validateProjectPayload,
  validateSiteSettingsPayload,
} from './portfolioValidation';

test('isAdminRoute matches only the exact private route', () => {
  assert.equal(isAdminRoute(ADMIN_ROUTE_PATH), true);
  assert.equal(isAdminRoute(`${ADMIN_ROUTE_PATH}/`), true);
  assert.equal(isAdminRoute('/'), false);
  assert.equal(isAdminRoute('/admin'), false);
  assert.equal(isAdminRoute('/dashboard'), false);
  assert.equal(isAdminRoute(`${ADMIN_ROUTE_PATH}/extra`), false);
});

test('isSafeAssetUrl allows https, http, relative paths, and empty string while blocking XSS schemes and traversal', () => {
  assert.equal(isSafeAssetUrl(''), true);
  assert.equal(isSafeAssetUrl('https://example.com/photo.jpg'), true);
  assert.equal(isSafeAssetUrl('http://example.com/photo.jpg'), true);
  assert.equal(isSafeAssetUrl('/src/assets/images/hero_portrait_1798649113418.jpg'), true);
  assert.equal(isSafeAssetUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAssetUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeAssetUrl('//evil.example/a.png'), false);
  assert.equal(isSafeAssetUrl('/src/assets/../../secret'), false);
});

test('isValidDocumentId and slugifyId enforce strict Firestore-safe IDs', () => {
  assert.equal(isValidDocumentId('kestrel-ledger_2026'), true);
  assert.equal(isValidDocumentId('bad/id'), false);
  assert.equal(isValidDocumentId(''), false);
  assert.equal(slugifyId('Lino Studios 2026!'), 'lino-studios-2026');
});

test('validateProjectPayload rejects bad year and unsafe URLs', () => {
  const base = {
    title: 'Sample Project',
    category: 'Software' as const,
    year: '2026',
    client: 'Client Co',
    role: 'Engineer',
    summary: 'Summary text.',
    overview: 'Overview text.',
    outcome: 'Outcome text.',
    deliverables: ['Web App'],
    tools: ['TypeScript'],
    imageUrl: '/src/assets/images/test.jpg',
    imageAlt: 'Test alt',
    svgVariant: 'none' as const,
    featured: true,
    order: 0,
  };
  assert.equal(validateProjectPayload(base).valid, true);
  assert.equal(validateProjectPayload({ ...base, year: '26' }).valid, false);
  assert.equal(
    validateProjectPayload({ ...base, imageUrl: 'javascript:void(0)' }).valid,
    false
  );
});

test('validateSiteSettingsPayload blocks invalid email and unsafe studio image URL', () => {
  const valid = {
    firstName: 'Azibapu',
    accentMiddleName: 'Success',
    lastName: 'Elijah',
    shortBrand: 'Azibapu Elijah',
    eyebrow: 'CEO · Lagos',
    tagline: 'Software & Design',
    bio: 'Building resilient software.',
    ownerEmail: 'Azibapusuccess@gmail.com',
    location: 'Lagos',
    availability: 'Open for commissions',
    studioName: 'Lino Studios',
    studioRole: 'Founder & CEO',
    studioDescription: 'Multidisciplinary creative studio.',
    studioQuote: 'Build to last.',
    resumeSummary: 'Executive technologist.',
    portraitUrl: '/src/assets/images/hero.jpg',
    studioImageUrl: '/src/assets/images/studio.jpg',
    marqueeItems: ['Software'],
  };
  assert.equal(validateSiteSettingsPayload(valid).valid, true);
  assert.equal(validateSiteSettingsPayload({ ...valid, ownerEmail: 'not-email' }).valid, false);
  assert.equal(
    validateSiteSettingsPayload({ ...valid, studioImageUrl: 'data:image/svg+xml;base64,abc' }).valid,
    false
  );
});

test('validateInquirySubmission and helpers enforce bounds', () => {
  assert.equal(
    validateInquirySubmission({
      name: 'Ada Obi',
      email: 'ada@example.com',
      discipline: 'Software Development',
      message: 'We would love to discuss building a new web platform.',
    }).valid,
    true
  );
  assert.equal(
    validateInquirySubmission({
      name: 'A',
      email: 'ada@example.com',
      discipline: 'Software',
      message: 'Long enough project note.',
    }).valid,
    false
  );
  assert.equal(isInquiryStatus('replied'), true);
  assert.equal(isInquiryStatus('deleted'), false);
  assert.deepEqual(parseDelimitedList('One, Two, , Three', 'comma', 2, 10), ['One', 'Two']);
});
