-- Optional Supabase Schema for Delhi Bajar (run in Supabase SQL Editor if using Supabase instead of local JSON)

create table if not exists public.games (
  id text primary key,
  code text not null unique,
  name text not null,
  slug text not null unique,
  result_time text not null,
  sort_order integer not null default 100,
  highlight boolean not null default false,
  in_mix_chart boolean not null default false,
  mix_short_label text,
  live_status text not null default 'AUTO', -- 'LIVE' | 'NEXT' | 'DONE' | 'AUTO'
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.results (
  date text not null, -- YYYY-MM-DD (IST)
  game_code text not null references public.games(code) on delete cascade,
  value text not null, -- '00'..'99', 'XX', '--'
  updated_at timestamptz not null default now(),
  primary key (date, game_code)
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  game_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Required on newer Supabase projects where automatic table grants are disabled
grant usage on schema public to service_role;
grant all on table public.games, public.results, public.settings, public.inquiries to service_role;
