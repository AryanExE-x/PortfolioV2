import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

test('storage job backfills existing drawings, queues new ones privately and verifies before completion', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
  const core = readFileSync('supabase/schema.sql', 'utf8').split('-- Separate from submission')[0];
  await db.exec(core.replace(/^create extension .*$/gm, ''));
  await db.exec('create schema extensions; create schema cron;');
  await db.exec("create function cron.schedule(text,text,text) returns int language sql as 'select 1'");
  await db.exec('create type extensions.http_header as (field text, value text)');
  await db.exec("create function extensions.http_header(text,text) returns extensions.http_header language sql as 'select $1,$2'");
  await db.exec('create type extensions.http_request as (method text, uri text, headers extensions.http_header[], mime text, body text)');
  await db.exec('create type extensions.http_response as (status integer, content text)');
  await db.exec("create function extensions.http(extensions.http_request) returns extensions.http_response language sql as 'select 502, ''{\"result\":\"storage_upload_failed\"}''::text'");
  const insert = "insert into public.drawboard_entries (author,image_url) values ('Anonymous',repeat('x',130))";
  await db.exec(insert);
  const migration = readFileSync('supabase/drawboard-storage.sql', 'utf8');
  await db.exec(migration);
  await db.exec(insert);
  await db.exec('set role anon');
  await assert.rejects(db.exec('select upload_token from public.drawboard_uploads'),/permission denied/);
  await assert.rejects(db.exec('select portfolio_private.sync_drawboard_storage()'), /permission denied/);
  await db.exec('reset role');
  await db.exec('select portfolio_private.sync_drawboard_storage()');
  const failed = await db.query('select * from public.drawboard_uploads where last_error is not null and upload_token is not null and next_attempt_at > now()');
  assert.equal(failed.rows.length,2);
  await db.exec("create or replace function extensions.http(extensions.http_request) returns extensions.http_response language sql as 'select 200, ''{\"result\":\"verified\"}''::text'");
  await db.exec('update public.drawboard_uploads set next_attempt_at=now(); select portfolio_private.sync_drawboard_storage()');
  await db.exec(migration);
  await db.exec('select portfolio_private.sync_drawboard_storage()');
  assert.equal((await db.query('select * from public.drawboard_uploads where upload_token is null and next_attempt_at is null and verified_at is not null and attempts=2')).rows.length, 2);
});

test('only the queued PNG can be uploaded, and an existing file must match exactly', async t => {
  let run!: (req: Request) => Promise<Response>;
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  const url = 'https://example.supabase.co';
  const path = 'Portfolio%20Drawboards/' + id + '.png';
  const bytes = new Uint8Array([137,80,78,71,0,255]);
  let copy = bytes;
  let uploads = 0;
  const values: Record<string, string> = { SUPABASE_URL: url, SUPABASE_SECRET_KEYS:'{"default":"sb_secret_mock"}' };
  Object.assign(globalThis, { Deno: {
    env: { get: (key: string) => values[key] },
    serve: (handler: typeof run) => { run = handler; },
  } });
  t.after(() => { Reflect.deleteProperty(globalThis,'Deno'); });
  await import('../supabase/functions/portfolio-drawboard-sync/index.ts');
  const request = (key: string) => new Request(url, { method: 'POST',
    headers: { 'x-drawing-id': id, 'x-upload-token': key } });
  t.mock.method(globalThis,'fetch',async (input: string, options: RequestInit) => {
    if (input.startsWith(url + '/rest/v1/drawboard_uploads?')) {
      return Response.json([{ upload_token: token, drawboard_entries: {
        image_url:'data:image/png;base64,' + Buffer.from(bytes).toString('base64'),
      }}]);
    }
    if (options.method === 'POST') {
      assert.equal(input, url + '/storage/v1/object/' + path);
      assert.equal(new Headers(options.headers).get('x-upsert'), 'false');
      assert.deepEqual(options.body, bytes);
      uploads++;
      return Response.json({}, {status: uploads === 1 ? 200 : 409});
    }
    assert.equal(input, url + '/storage/v1/object/authenticated/' + path);
    return new Response(copy);
  });
  assert.equal((await run(request(crypto.randomUUID()))).status,403);
  assert.equal(uploads,0);
  assert.equal((await run(request(token))).status,200);
  assert.equal((await run(request(token))).status,200);
  copy = new Uint8Array([1,2,3]);
  assert.equal((await run(request(token))).status,409);
});
