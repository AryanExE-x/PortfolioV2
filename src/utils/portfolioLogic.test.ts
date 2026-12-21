import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGmailAppComposeUrl,
  buildGmailWebComposeUrl,
  buildSearchEntries,
  computeDecimalAge,
  filterSearchEntries,
  formatDecimalAge,
  isMobileDeviceForGmail,
  isValidSafeUrl,
  sanitizeAuthorName,
  validateInquiryForm,
} from './portfolioLogic';
import { DEFAULT_PORTFOLIO_CONFIG } from '../data/portfolioConfig';

test('computeDecimalAge calculates elapsed years accurately', () => {
  const birth = '2000-01-01T00:00:00.000Z';
  const now = Date.parse('2025-01-01T00:00:00.000Z');
  const age = computeDecimalAge(birth, now);
  assert.ok(age > 24.99 && age < 25.02);
  assert.equal(computeDecimalAge('not-a-date', now), 0);
});

test('formatDecimalAge returns tabular string with requested precision', () => {
  assert.equal(formatDecimalAge(22.596, 9), '22.596000000 yrs');
  assert.equal(formatDecimalAge(-3, 2), '0.00 yrs');
});

test('buildSearchEntries includes Skills and excludes removed sections/editor', () => {
  const entries = buildSearchEntries(DEFAULT_PORTFOLIO_CONFIG);
  assert.ok(entries.some((item) => item.label === 'Skills'));
  assert.ok(entries.some((item) => item.label === 'My Research'));
  assert.ok(!entries.some((item) => item.label === 'Design'));
  assert.ok(!entries.some((item) => item.label === 'UI'));
  assert.ok(!entries.some((item) => item.label === 'Edit portfolio'));
});

test('filterSearchEntries matches project names, research items, and skill items', () => {
  const entries = buildSearchEntries(DEFAULT_PORTFOLIO_CONFIG);
  const memoportResults = filterSearchEntries(entries, 'memoport');
  assert.equal(memoportResults[0]?.group, 'Case Studies');
  assert.ok(memoportResults[0]?.label.toLowerCase().includes('memoport'));

  const researchResults = filterSearchEntries(entries, 'density of structures');
  assert.equal(researchResults[0]?.group, 'Research');
  assert.equal(researchResults[0]?.actionType, 'research');

  const supabaseResults = filterSearchEntries(entries, 'supabase');
  assert.ok(supabaseResults.some((item) => item.group === 'Skills'));
});

test('validateInquiryForm enforces required fields and email format', () => {
  const invalid = validateInquiryForm({
    name: 'A',
    email: 'wrong-email',
    role: '',
    message: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.role);
  assert.ok(invalid.errors.message);

  const valid = validateInquiryForm({
    name: 'Maya Patel',
    email: 'maya@studio.co',
    role: 'Design Engineering Role',
    message: 'We are hiring a founding design engineer for our new creative tool.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('sanitizeAuthorName falls back to Anonymous and trims length', () => {
  assert.equal(sanitizeAuthorName('   '), 'Anonymous');
  assert.equal(sanitizeAuthorName('  Elena   Rostova  '), 'Elena Rostova');
  assert.equal(sanitizeAuthorName('A'.repeat(40)).length, 28);
});

test('isValidSafeUrl blocks javascript URIs and allows https/mailto/relative', () => {
  assert.equal(isValidSafeUrl('https://example.com'), true);
  assert.equal(isValidSafeUrl('mailto:hello@example.com'), true);
  assert.equal(isValidSafeUrl('/resume.pdf'), true);
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
});

test('Gmail compose helpers target web on desktop and native app on iOS/Android', () => {
  const email = 'contact.aryan.p@gmail.com';
  const webUrl = buildGmailWebComposeUrl(email);
  assert.equal(
    webUrl,
    'https://mail.google.com/mail/?view=cm&fs=1&to=contact.aryan.p%40gmail.com',
  );

  const iosUrl = buildGmailAppComposeUrl(email, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
  assert.equal(iosUrl, 'googlegmail:///co?to=contact.aryan.p%40gmail.com');

  const androidUrl = buildGmailAppComposeUrl(email, 'Mozilla/5.0 (Linux; Android 14; Pixel 8)');
  assert.ok(androidUrl.startsWith('intent://co?to=contact.aryan.p%40gmail.com#Intent;scheme=googlegmail;package=com.google.android.gm;S.browser_fallback_url='));
  assert.ok(androidUrl.includes(encodeURIComponent(webUrl)));

  assert.equal(isMobileDeviceForGmail('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', false), false);
  assert.equal(isMobileDeviceForGmail('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', false), true);
  assert.equal(isMobileDeviceForGmail('Mozilla/5.0 (Linux; Android 14; Pixel 8)', false), true);
  assert.equal(isMobileDeviceForGmail('Mozilla/5.0 (X11; Linux x86_64)', true), true);
});

