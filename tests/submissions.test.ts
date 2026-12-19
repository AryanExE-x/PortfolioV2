import test from 'node:test';
import assert from 'node:assert/strict';
import { createSubmissionId } from '../src/utils/submissionId';
import { createPortfolioDatabase } from '../src/services/drawboardStorage';

const api = createPortfolioDatabase('https://test.supabase.co/', 'sb_publishable_test');
const inquiry = { name: ' Casey ', role: ' Engineer ', email: ' casey@example.com ', message: ' Schedule a call. ' };

test('HTTP network previews can create a UUID for both forms without randomUUID', () => {
  const source = { getRandomValues: crypto.getRandomValues.bind(crypto) };
  const ids = Array.from({ length: 32 }, () => createSubmissionId(source));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    assert.match(id, /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  }
});

test('HTTPS and localhost prefer native UUIDs', () => {
  const id = crypto.randomUUID();
  assert.equal(createSubmissionId({
    randomUUID: () => id,
    getRandomValues: () => { throw new Error('Unexpected fallback'); },
  }), id);
});

test('request submits trimmed fields and requires a matching ID', async t => {
  const id = crypto.randomUUID();
  const mock = t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    assert.equal(url, 'https://test.supabase.co/rest/v1/rpc/portfolio_request_call');
    assert.deepEqual(JSON.parse(String(options.body)), {
      p_id: id, p_name: 'Casey', p_role: 'Engineer', p_email: 'casey@example.com', p_message: 'Schedule a call.',
    });
    return Response.json(id);
  });
  await api.requestCall(id, inquiry);
  mock.mock.mockImplementation(async () => Response.json('unexpected'));
  await assert.rejects(api.requestCall(id, inquiry), /not confirmed/);
});

test('unconfigured and rejected submissions cannot report success', async t => {
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 403 }));
  await assert.rejects(createPortfolioDatabase().requestCall('test', inquiry), /unavailable/);
  assert.equal(mock.mock.callCount(), 0);
  await assert.rejects(api.requestCall('test', inquiry), /403/);
  await assert.rejects(api.postDrawing('test', 'Casey', 'image'), /403/);
});

test('gallery pages use the last displayed timestamp and ID and reject external images', async t => {
  const rows = Array.from({length: 25}, (_, i) => ({
    id: String(30-i), author: 'Casey', image_url: 'data:image/png;base64,abc', created_at: '2026-01-01T12:00:00+00:00',
  }));
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json(rows));
  const first = await api.loadDrawings();
  assert.equal(first.entries.length, 24);
  assert.equal(first.next?.id, rows[23].id);
  mock.mock.mockImplementation(async (url: RequestInfo | URL) => {
    assert.ok(new URL(String(url)).searchParams.get('or')?.includes('id.lt.' + rows[23].id));
    return Response.json([rows[24], { ...rows[23], image_url: 'https://example.com/tracker' }]);
  });
  const last = await api.loadDrawings(first.next);
  assert.deepEqual(last.entries.map(e => e.id), [rows[24].id]);
  assert.equal(last.next, undefined);
});
