-- Apply after schema.sql. The private bucket "Portfolio Drawboards" must exist.
-- Use the Storage API via the portfolio-drawboard-sync Edge Function.
create table if not exists public.drawboard_uploads (
  drawing_id uuid primary key references public.drawboard_entries(id) on delete cascade,
  file_name text generated always as (drawing_id::text || '.png') stored,
  upload_token uuid default gen_random_uuid(),
  next_attempt_at timestamptz default now(),
  attempts integer not null default 0,
  last_error text,
  verified_at timestamptz
);
alter table public.drawboard_uploads enable row level security;
revoke all on public.drawboard_uploads from public, anon, authenticated;
grant select on public.drawboard_uploads, public.drawboard_entries to service_role;
create index if not exists drawboard_uploads_due on public.drawboard_uploads(next_attempt_at)
  where next_attempt_at is not null;

-- Enqueue inside the posting transaction. Storage and network failures are retried separately.
create or replace function portfolio_private.queue_drawing_upload()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.drawboard_uploads (drawing_id) values (new.id)
    on conflict (drawing_id) do nothing;
  return new;
end;
$$;
revoke all on function portfolio_private.queue_drawing_upload() from public, anon, authenticated;
drop trigger if exists queue_drawboard_upload on public.drawboard_entries;
create trigger queue_drawboard_upload after insert on public.drawboard_entries
  for each row execute function portfolio_private.queue_drawing_upload();

-- Existing sketches get a file as well. Reapplying this script preserves completed jobs.
insert into public.drawboard_uploads (drawing_id)
  select id from public.drawboard_entries
  on conflict (drawing_id) do nothing;

create or replace function portfolio_private.sync_drawboard_storage()
returns void language plpgsql security invoker set search_path = '' as $$
declare
  job public.drawboard_uploads%rowtype;
  reply extensions.http_response;
  failure text;
begin
  for job in select * from public.drawboard_uploads
    where next_attempt_at <= now()
    order by next_attempt_at limit 5 for update skip locked
  loop
    failure := null;
    begin
      reply := extensions.http((
        'POST', 'https://vtzopjswabfwmzefggaf.supabase.co/functions/v1/portfolio-drawboard-sync',
        array[
          extensions.http_header('x-drawing-id', job.drawing_id::text),
          extensions.http_header('x-upload-token', job.upload_token::text)
        ], 'application/json', '{}'
      )::extensions.http_request);
      if reply.status is distinct from 200 or (reply.content::jsonb->>'result') is distinct from 'verified' then
        failure := 'HTTP ' || coalesce(reply.status::text, 'unknown');
        if reply.content ~ '^\s*\{' and (reply.content::jsonb->>'result') ~ '^[a-z_]{1,40}$' then
          failure := failure || ' ' || (reply.content::jsonb->>'result');
        end if;
      end if;
    exception when others then
      failure := 'Storage transport error ' || sqlstate;
    end;

    update public.drawboard_uploads set
      attempts = attempts + 1,
      last_error = failure,
      upload_token = case when failure is not null then upload_token end,
      next_attempt_at = case when failure is not null then
        now() + interval '1 minute' * power(2, least(attempts, 6)) end,
      verified_at = case when failure is null then clock_timestamp() end
    where drawing_id = job.drawing_id;
  end loop;
end;
$$;
revoke all on function portfolio_private.sync_drawboard_storage() from public, anon, authenticated;
select cron.schedule('portfolio-drawboard-storage', '* * * * *',
                     'select portfolio_private.sync_drawboard_storage()');
