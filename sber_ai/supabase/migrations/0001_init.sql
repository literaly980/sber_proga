create extension if not exists pgcrypto;

create table if not exists public.themes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  preview_token text not null,
  tokens jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_themes_preview_token on public.themes(preview_token);

alter table public.themes enable row level security;

drop policy if exists "themes_select_all" on public.themes;
create policy "themes_select_all" on public.themes
  for select
  using (true);

grant select on public.themes to anon;
grant select on public.themes to authenticated;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  theme_id uuid null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_profiles_user_id on public.profiles(user_id);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select on public.profiles to anon;
grant all privileges on public.profiles to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_user_created on public.messages(user_id, created_at desc);

alter table public.messages add column if not exists body_tsv tsvector
  generated always as (to_tsvector('simple', coalesce(body,''))) stored;

create index if not exists idx_messages_body_tsv on public.messages using gin (body_tsv);

alter table public.messages enable row level security;

drop policy if exists "messages_select_own" on public.messages;
create policy "messages_select_own" on public.messages
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own" on public.messages
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "messages_update_own" on public.messages;
create policy "messages_update_own" on public.messages
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own" on public.messages
  for delete
  to authenticated
  using (auth.uid() = user_id);

grant select on public.messages to anon;
grant all privileges on public.messages to authenticated;

insert into public.themes (name, preview_token, tokens)
values
  ('Classic Light', 'classic-light', '{"background":"#ffffff","foreground":"#111827","accent":"#21A038","accent2":"#00A9E0","card":"rgba(255,255,255,0.78)","cardBorder":"rgba(17,24,39,0.10)","mode":"light"}'),
  ('Classic Dark', 'classic-dark', '{"background":"#05070f","foreground":"#e5e7eb","accent":"#21A038","accent2":"#38bdf8","card":"rgba(10,10,10,0.52)","cardBorder":"rgba(148,163,184,0.18)","mode":"dark"}'),
  ('Ocean Blue', 'ocean-blue', '{"background":"#050b1b","foreground":"#eaf0ff","accent":"#2563eb","accent2":"#38bdf8","card":"rgba(8,16,36,0.58)","cardBorder":"rgba(59,130,246,0.18)","mode":"dark"}'),
  ('Midnight Purple', 'midnight-purple', '{"background":"#070513","foreground":"#f5f3ff","accent":"#8b5cf6","accent2":"#22c55e","card":"rgba(12,10,28,0.58)","cardBorder":"rgba(139,92,246,0.20)","mode":"dark"}'),
  ('Graphite', 'graphite', '{"background":"#070a0f","foreground":"#e5e7eb","accent":"#22c55e","accent2":"#a3e635","card":"rgba(10,13,20,0.62)","cardBorder":"rgba(148,163,184,0.14)","mode":"dark"}'),
  ('Sunrise', 'sunrise', '{"background":"#fff7ed","foreground":"#1f2937","accent":"#f97316","accent2":"#ec4899","card":"rgba(255,255,255,0.74)","cardBorder":"rgba(249,115,22,0.18)","mode":"light"}'),
  ('Mint', 'mint', '{"background":"#ecfeff","foreground":"#0f172a","accent":"#14b8a6","accent2":"#22c55e","card":"rgba(255,255,255,0.76)","cardBorder":"rgba(20,184,166,0.18)","mode":"light"}'),
  ('Rose', 'rose', '{"background":"#fff1f2","foreground":"#111827","accent":"#e11d48","accent2":"#a855f7","card":"rgba(255,255,255,0.78)","cardBorder":"rgba(225,29,72,0.16)","mode":"light"}'),
  ('Sand', 'sand', '{"background":"#faf7f2","foreground":"#1f2937","accent":"#0ea5e9","accent2":"#22c55e","card":"rgba(255,255,255,0.76)","cardBorder":"rgba(15,23,42,0.10)","mode":"light"}'),
  ('High Contrast Dark', 'high-contrast-dark', '{"background":"#000000","foreground":"#ffffff","accent":"#22c55e","accent2":"#60a5fa","card":"rgba(0,0,0,0.75)","cardBorder":"rgba(255,255,255,0.22)","mode":"dark"}'),
  ('High Contrast Light', 'high-contrast-light', '{"background":"#ffffff","foreground":"#000000","accent":"#111827","accent2":"#2563eb","card":"#ffffff","cardBorder":"rgba(17,24,39,0.24)","mode":"light"}'),
  ('Terminal Green', 'terminal-green', '{"background":"#030712","foreground":"#d1fae5","accent":"#22c55e","accent2":"#10b981","card":"rgba(2,6,23,0.70)","cardBorder":"rgba(34,197,94,0.20)","mode":"dark"}')
on conflict (preview_token) do nothing;

