import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

test('Postgres permissions, duplicate submissions, email retry and dashboard link', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  // Only the Supabase extensions are mocked. Execute the real tables, RPCs, RLS and worker.
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema vault;
    create schema cron;
    create schema extensions;
    create table vault.secrets(name text, decrypted_secret text, updated_at timestamptz default clock_timestamp());
    create view vault.decrypted_secrets as select * from vault.secrets;
    create function cron.schedule(text,text,text) returns int language sql as 'select 1';
    create type extensions.http_header as (field varchar, value varchar);
    create function extensions.http_header(varchar,varchar) returns extensions.http_header
      language sql as 'select $1, $2';
    create type extensions.http_request as (
      method text, uri text, headers extensions.http_header[], content_type text, content text);
    create type extensions.http_response as (status int, content text);
    create table public.mail(body jsonb, idempotency text);
    create function extensions.http(r extensions.http_request) returns extensions.http_response
      language plpgsql as $$
      begin
        assert r.uri = 'https://api.resend.com/emails';
        insert into public.mail values(r.content::jsonb, (r.headers[3]).value);
        if (select count(*) from public.mail) = 1 then return (503,'{}'::text); end if;
        return (200,'{"id":"test-message-id"}'::text);
      end;
      $$;
  `);
  const sql = readFileSync('supabase/schema.sql','utf8').replace(/^create extension .*$/gm, '');
  await db.exec(sql);
  const id = crypto.randomUUID();
  const send = 'select portfolio_private.send_call_notifications()';
  const call = `select public.portfolio_request_call('${id}','Maya','maya@example.org','Designer','Arrange a call please.')`;
  await db.exec('set role anon');
  await assert.rejects(db.exec('select * from public.hire_inquiries'), /permission denied/);
  await assert.rejects(db.exec('delete from public.drawboard_entries'), /permission denied/);
  await assert.rejects(db.exec(send), /permission denied/);
  await assert.rejects(db.exec(call.replace('Designer','  ')), /check constraint/);
  await assert.rejects(db.exec(call.replace('maya@example.org','wrong')), /check constraint/);
  await assert.rejects(db.exec(`select public.portfolio_post_drawing('${id}','Maya','https://example.org')`));
  const image = 'data:image/png;base64,' + Buffer.from(
    '89504e470d0a1a0a0000000d494844520000020800000118' + '00'.repeat(40) + '0000000049454e44ae426082','hex'
  ).toString('base64');
  const post = `select public.portfolio_post_drawing('${id}','Maya','${image}')`;
  await db.exec([post,post,call,call].join(';'));
  assert.deepEqual((await db.query('select image_url from public.drawboard_entries')).rows,[{ image_url: image }]);
  await db.exec('reset role');
  const status = 'select notification_attempts, notification_error, resend_id from public.hire_inquiries';
  await db.exec(send);
  assert.deepEqual((await db.query(status)).rows, [{
    notification_attempts: 1, notification_error: 'Missing portfolio_resend_api_key in Vault', resend_id: null,
  }]);
  await db.exec("insert into vault.secrets(name, decrypted_secret) values('portfolio_resend_api_key','fake-key')");
  const due = 'update public.hire_inquiries set next_attempt_at = now();';
  // Updating Vault unblocks the queued request even before its next scheduled attempt.
  await db.exec(send);
  assert.deepEqual((await db.query(status)).rows, [{
    notification_attempts: 2, notification_error: 'Resend HTTP 503', resend_id: null,
  }]);
  await db.exec(due + send + ';' + send);
  assert.deepEqual((await db.query(status)).rows, [{
    notification_attempts: 3, notification_error: null, resend_id: 'test-message-id',
  }]);
  const mail = (await db.query<{body:{to:string[],text:string},idempotency:string}>('select * from public.mail')).rows;
  assert.equal(mail.length,2);
  assert.deepEqual(mail[0],mail[1]);
  assert.equal(mail[0].idempotency,'portfolio-call/' + id);
  assert.deepEqual(mail[0].body.to,['contact.aryan.p@gmail.com']);
  assert.ok(mail[0].body.text.includes('filter=id%3Aeq%3A'+id));
  assert.ok(mail[0].body.text.includes('Designer'));
});
