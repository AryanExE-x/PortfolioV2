-- PortfolioV0.10. Run once as project owner in vtzopjswabfwmzefggaf.
create extension if not exists pg_cron;
create extension if not exists http with schema extensions;
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;

-- A single row holds both the author's name and the 520 x 280 canvas PNG.
create table if not exists public.drawboard_entries (
  id uuid primary key default gen_random_uuid(),
  author text not null check (char_length(author) between 1 and 28),
  image_url text not null check (octet_length(image_url) between 100 and 850000),
  created_at timestamptz not null default now()
);
create index if not exists drawboard_page on public.drawboard_entries (created_at desc, id desc);

-- A non-null next_attempt_at queues a notification in the same transaction as the request.
create table if not exists public.hire_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80 and name !~ '[[:cntrl:]]'),
  email text not null check (
    char_length(email) <= 254 and
    email ~ '^[^[:space:]@<>,;]+@[^[:space:]@<>,;]+\.[^[:space:]@<>,;]{2,}$'
  ),
  role text not null check (char_length(role) between 1 and 100 and role !~ '[[:cntrl:]]'),
  message text not null check (char_length(message) between 10 and 2000),
  created_at timestamptz not null default now(),
  next_attempt_at timestamptz default now(),
  notification_attempts integer not null default 0,
  notified_at timestamptz,
  resend_id text,
  notification_error text
);
alter table public.hire_inquiries add column if not exists last_attempt_at timestamptz;
create index if not exists inquiry_notifications_due on public.hire_inquiries (next_attempt_at)
  where next_attempt_at is not null;

alter table public.drawboard_entries enable row level security;
alter table public.hire_inquiries enable row level security;
revoke all on public.drawboard_entries, public.hire_inquiries from public, anon, authenticated;
grant select on public.drawboard_entries to anon, authenticated;
drop policy if exists "View public sketches" on public.drawboard_entries;
create policy "View public sketches" on public.drawboard_entries
  for select to anon, authenticated using (true);

-- Visitors can submit only the fields below. Reuse the UUID on a network retry.
create or replace function public.portfolio_post_drawing(p_id uuid, p_author text, p_image text)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare
  png bytea;
  posted timestamptz;
begin
  if p_image is null or octet_length(p_image) not between 100 and 850000
      or left(p_image, 22) <> 'data:image/png;base64,' then
    raise exception 'Expected a canvas PNG';
  end if;
  png := decode(substr(p_image, 23), 'base64');
  if substring(png from 1 for 24) <> decode('89504e470d0a1a0a0000000d494844520000020800000118','hex')
      or substring(png from octet_length(png)-11) <> decode('0000000049454e44ae426082','hex') then
    raise exception 'Invalid canvas PNG';
  end if;
  insert into public.drawboard_entries(id,author,image_url)
  values (p_id, btrim(p_author), p_image) on conflict (id) do nothing;
  select created_at into strict posted from public.drawboard_entries
    where id = p_id and author = btrim(p_author) and image_url = p_image;
  return posted;
end;
$$;

create or replace function public.portfolio_request_call(
  p_id uuid, p_name text, p_email text, p_role text, p_message text
) returns uuid language plpgsql security definer set search_path = '' as $$
begin
  insert into public.hire_inquiries(id, name, email, role, message)
  values (p_id, btrim(p_name), btrim(p_email), btrim(p_role),
          regexp_replace(p_message, '^[[:space:]]+|[[:space:]]+$', '', 'g'))
  on conflict (id) do nothing;
  return p_id;
end;
$$;

revoke execute on function public.portfolio_post_drawing(uuid,text,text),
  public.portfolio_request_call(uuid,text,text,text,text) from public;
grant execute on function public.portfolio_post_drawing(uuid,text,text),
  public.portfolio_request_call(uuid,text,text,text,text) to anon, authenticated;

-- Separate from submission so an email provider outage cannot lose a request.
create or replace function portfolio_private.send_call_notifications()
returns void language plpgsql security invoker set search_path = '' as $$
declare
  inquiry public.hire_inquiries%rowtype;
  api_key text;
  sender text;
  settings_changed_at timestamptz;
  dashboard text := 'https://supabase.com/dashboard/project/vtzopjswabfwmzefggaf/editor/'
    || 'public.hire_inquiries'::regclass::oid || '?schema=public&filter=id%3Aeq%3A';
  response extensions.http_response;
  delivery_id text;
  failure text;
begin
  if not exists (select from public.hire_inquiries where next_attempt_at is not null) then
    return;
  end if;
  -- A credential change should take effect on the next run, even during retry backoff.
  select max(updated_at) into settings_changed_at from vault.secrets
    where name in ('portfolio_resend_api_key', 'portfolio_resend_from');
  select btrim(decrypted_secret) into api_key from vault.decrypted_secrets
    where name = 'portfolio_resend_api_key';
  select nullif(btrim(decrypted_secret), '') into sender from vault.decrypted_secrets
    where name = 'portfolio_resend_from';

  for inquiry in
    select * from public.hire_inquiries
    where next_attempt_at is not null
      and (next_attempt_at <= now() or last_attempt_at < settings_changed_at)
    order by next_attempt_at limit 5 for update skip locked
  loop
    delivery_id := null;
    failure := null;
    if coalesce(api_key, '') = '' then
      failure := 'Missing portfolio_resend_api_key in Vault';
    else
      begin
        response := extensions.http((
          'POST', 'https://api.resend.com/emails',
          array[
            extensions.http_header('User-Agent', 'PortfolioV0.10/1.0'),
            extensions.http_header('Authorization', 'Bearer ' || api_key),
            extensions.http_header('Idempotency-Key', 'portfolio-call/' || inquiry.id)
          ],
          'application/json',
          jsonb_build_object(
            'from', coalesce(sender, 'Aryan Portfolio <onboarding@resend.dev>'),
            'to', jsonb_build_array('contact.aryan.p@gmail.com'),
            'subject', 'Portfolio call request / ' || left(inquiry.id::text, 8),
            'text', 'View this request in Supabase' || E'\n' || dashboard || inquiry.id
              || E'\n\nName: ' || inquiry.name || E'\nEmail: ' || inquiry.email
              || E'\nRole: ' || inquiry.role || E'\n\nRequest\n' || inquiry.message
              || E'\n\nRequest ID: ' || inquiry.id
          )::text
        )::extensions.http_request);
        if response.status between 200 and 299 then
          delivery_id := nullif(response.content::jsonb ->> 'id','');
        end if;
        if delivery_id is null then
          -- Only store safe categories. Provider text can contain addresses or key details.
          failure := 'Resend HTTP ' || coalesce(response.status::text, 'unknown') ||
            case
              when response.content ilike '%only send testing emails%' then ' (test recipient restriction)'
              when response.content ilike '%domain%not verified%' then ' (verify sender domain)'
              when response.content ilike '%api key%' then ' (check sending key)'
              when response.content ilike '%required scopes%' then ' (check permissions)'
              when response.content ilike '%cloudflare%' then ' (provider network policy)'
              else ''
            end;
        end if;
      exception when others then
        failure := 'Email transport error ' || sqlstate;
      end;
    end if;

    update public.hire_inquiries set
      notification_attempts = notification_attempts + 1,
      last_attempt_at = now(),
      notification_error = failure,
      resend_id = delivery_id,
      notified_at = case when delivery_id is not null then clock_timestamp() end,
      next_attempt_at = case when delivery_id is null then
        now() + interval '1 minute' * power(2, least(notification_attempts, 6)) end
    where id = inquiry.id;
  end loop;
end;
$$;
revoke all on function portfolio_private.send_call_notifications() from public, anon, authenticated;
-- Include pending requests created before last_attempt_at was added.
update public.hire_inquiries set last_attempt_at = created_at
  where last_attempt_at is null and notification_attempts > 0 and next_attempt_at is not null;
select cron.schedule('portfolio-call-notifications', '* * * * *',
                     'select portfolio_private.send_call_notifications()');
