begin;

create schema if not exists nasq_private;
revoke all on schema nasq_private from public, anon, authenticated;

create table if not exists nasq_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists nasq_private.metrics (
  id uuid primary key,
  session_id uuid not null,
  event_type text not null check (event_type in ('view', 'download')),
  page text not null,
  source text not null,
  item text,
  language text,
  format text,
  occurred_at timestamptz not null default now()
);
alter table nasq_private.admins enable row level security;
alter table nasq_private.metrics enable row level security;
create index if not exists nasq_metrics_date_idx on nasq_private.metrics (occurred_at);
create index if not exists nasq_metrics_session_idx on nasq_private.metrics (session_id, occurred_at);

create table if not exists public.nasq_favorites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item text not null check (item ~ '^(cover|log):[A-Z0-9-]{2,16}$'),
  primary key (user_id, item)
);
alter table public.nasq_favorites enable row level security;
revoke all on public.nasq_favorites from public, anon, authenticated;
grant select, insert, delete on public.nasq_favorites to authenticated;
create policy nasq_favorites_own on public.nasq_favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function public.nasq_record_metric(
  event_id uuid, session_key uuid, kind text, page_key text, source_key text,
  item_key text default null, language_key text default null, format_key text default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if event_id is null or session_key is null
     or kind is null or kind not in ('view','download')
     or page_key is null or length(page_key) > 100 or page_key !~ '^/[a-z0-9/-]*$'
     or source_key is null or source_key not in ('direct','linkedin','google','bing','facebook','other')
     or (kind = 'download' and
        (item_key is null or item_key !~ '^[A-Z0-9-]{2,60}$'
         or language_key is null or language_key not in ('ar','en','fr','ar-en','ar-fr','unspecified')
         or format_key is null or format_key not in ('xlsx','docx','pdf','zip','csv'))) then
    return;
  end if;
  if (select count(*) from nasq_private.metrics m where m.session_id = session_key
        and m.occurred_at > now() - interval '1 minute') >= 25 then
    return;
  end if;
  insert into nasq_private.metrics (id, session_id, event_type, page, source, item, language, format)
  values (event_id, session_key, kind, page_key, source_key,
          case when kind = 'download' then item_key end,
          case when kind = 'download' then language_key end,
          case when kind = 'download' then format_key end)
  on conflict (id) do nothing;
end;
$$;
revoke all on function public.nasq_record_metric(uuid,uuid,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.nasq_record_metric(uuid,uuid,text,text,text,text,text,text) to anon, authenticated;

create or replace function public.nasq_dashboard(day_count integer default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  since timestamptz;
begin
  if not exists (select 1 from nasq_private.admins a where a.user_id = auth.uid()) then
    raise insufficient_privilege using message = 'NASQ admin access required';
  end if;
  since := now() - make_interval(days => least(90, greatest(1, coalesce(day_count, 30))));
  return (
    with events as materialized (
      select * from nasq_private.metrics where occurred_at >= since
    ), pages as (
      select page, count(*) as total from events where event_type = 'view'
      group by page order by total desc, page
    ), downloads as (
      select item, language, format, count(*) as total from events where event_type = 'download'
      group by item, language, format order by total desc, item, language, format
    ), sources as (
      select source, count(distinct session_id) as total from events where event_type = 'view'
      group by source order by total desc, source
    )
    select jsonb_build_object(
      'visits', (select count(distinct session_id) from events where event_type = 'view'),
      'views', (select count(*) from events where event_type = 'view'),
      'downloads', (select count(*) from events where event_type = 'download'),
      'new_members', (select count(*) from auth.users where email_confirmed_at >= since),
      'pages', coalesce((select jsonb_agg(to_jsonb(pages) order by total desc, page) from pages),'[]'::jsonb),
      'by_download', coalesce((select jsonb_agg(to_jsonb(downloads) order by total desc, item, language, format) from downloads),'[]'::jsonb),
      'sources', coalesce((select jsonb_agg(to_jsonb(sources) order by total desc, source) from sources),'[]'::jsonb)
    )
  );
end;
$$;
revoke all on function public.nasq_dashboard(integer) from public, anon, authenticated;
grant execute on function public.nasq_dashboard(integer) to authenticated;

commit;
