-- Run this once in the Supabase SQL Editor.
create table if not exists public.portfolio_visits (
  id bigint generated always as identity primary key,
  visitor_id text not null,
  path text not null,
  referrer text not null default 'direct',
  country text,
  visited_at timestamptz not null default now()
);

create index if not exists portfolio_visits_visited_at_idx
  on public.portfolio_visits (visited_at desc);
create index if not exists portfolio_visits_visitor_id_idx
  on public.portfolio_visits (visitor_id);

-- Keep the table inaccessible to anonymous clients. The Vercel API uses
-- the service-role key on the server, which must never be exposed in browser code.
alter table public.portfolio_visits enable row level security;
revoke all on public.portfolio_visits from anon, authenticated;
