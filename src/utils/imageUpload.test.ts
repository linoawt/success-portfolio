import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  computeResizeDimensions,
  estimateBase64Bytes,
  extractMediaId,
  formatFileSize,
  isMediaRef,
  isSafeRasterDataUrl,
  makeMediaRef,
  validateImageFileMeta,
} from './imageUpload';
import { isSafeAssetUrl } from './portfolioValidation';

test('media references round-trip and reject invalid formats', () => {
  const ref = makeMediaRef('portrait-m12abc-99');
  assert.equal(isMediaRef(ref), true);
  assert.equal(extractMediaId(ref), 'portrait-m12abc-99');
  assert.equal(isSafeAssetUrl(ref), true);

  assert.equal(isMediaRef('media:../secret'), false);
  assert.equal(isMediaRef('media:'), false);
  assert.equal(isMediaRef('https://example.com/a.jpg'), false);
  assert.equal(extractMediaId('media:bad/id'), null);
});

test('validateImageFileMeta enforces strict raster allowlist and size ceiling', () => {
  assert.equal(
    validateImageFileMeta({ type: 'image/jpeg', size: 1024 * 500, name: 'headshot.jpg' }).valid,
    true
  );
  assert.equal(
    validateImageFileMeta({ type: 'image/png', size: 1024 * 800, name: 'work.png' }).valid,
    true
  );
  assert.equal(
    validateImageFileMeta({ type: 'image/webp', size: 1024 * 300, name: 'studio.webp' }).valid,
    true
  );
  // Reject SVG (XSS risk), GIF, PDF, empty files, and >15 MB files
  assert.equal(
    validateImageFileMeta({ type: 'image/svg+xml', size: 2000, name: 'bad.svg' }).valid,
    false
  );
  assert.equal(
    validateImageFileMeta({ type: 'application/pdf', size: 2000, name: 'doc.pdf' }).valid,
    false
  );
  assert.equal(
    validateImageFileMeta({ type: 'image/jpeg', size: 0, name: 'empty.jpg' }).valid,
    false
  );
  assert.equal(
    validateImageFileMeta({ type: 'image/png', size: 20 * 1024 * 1024, name: 'huge.png' }).valid,
    false
  );
});

test('isSafeRasterDataUrl accepts only base64 jpg/png/webp data URLs', () => {
  const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  assert.equal(isSafeRasterDataUrl(validPng), true);
  assert.equal(
    isSafeRasterDataUrl('data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+'),
    false
  );
  assert.equal(
    isSafeRasterDataUrl('data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=='),
    false
  );
});

test('computeResizeDimensions preserves aspect ratio and clamps max edge', () => {
  assert.deepEqual(computeResizeDimensions(800, 600, 1200), { width: 800, height: 600 });
  assert.deepEqual(computeResizeDimensions(2400, 1600, 1200), { width: 1200, height: 800 });
  assert.deepEqual(computeResizeDimensions(1500, 3000, 1000), { width: 500, height: 1000 });
});

test('estimateBase64Bytes and formatFileSize format accurately', () => {
  const bytes = estimateBase64Bytes('data:image/webp;base64,QUJDRA==');
  assert.equal(bytes, 4);
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');
});
