-- Explorer Map — initial schema (Milestones 1–3).
-- Only derived data lives here. Photos and raw photo coordinates never leave the device.

create table if not exists public.visits (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id    text not null,                 -- the device-side visit id, for idempotent upserts
  latitude     double precision not null check (latitude between -90 and 90),
  longitude    double precision not null check (longitude between -180 and 180),
  start_time   timestamptz,
  end_time     timestamptz,
  place_id     text,
  neighborhood text,
  photo_count  integer check (photo_count is null or photo_count >= 0),
  source       text not null check (source in ('photo', 'tracking', 'import')),
  confidence   real not null check (confidence between 0 and 1),
  created_at   timestamptz not null default now(),
  unique (user_id, client_id)
);

create index if not exists visits_user_time_idx on public.visits (user_id, start_time desc);

-- Filled in by Milestone 4 (preference onboarding).
create table if not exists public.preferences (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  vector     jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row-level security: every user sees and edits only their own rows.
alter table public.visits enable row level security;
alter table public.preferences enable row level security;

create policy "visits: read own"   on public.visits for select using ((select auth.uid()) = user_id);
create policy "visits: insert own" on public.visits for insert with check ((select auth.uid()) = user_id);
create policy "visits: update own" on public.visits for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "visits: delete own" on public.visits for delete using ((select auth.uid()) = user_id);

create policy "preferences: read own"   on public.preferences for select using ((select auth.uid()) = user_id);
create policy "preferences: insert own" on public.preferences for insert with check ((select auth.uid()) = user_id);
create policy "preferences: update own" on public.preferences for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "preferences: delete own" on public.preferences for delete using ((select auth.uid()) = user_id);
