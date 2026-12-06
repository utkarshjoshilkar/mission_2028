-- Run once in Supabase SQL Editor. This is a private single-user workspace.
create table if not exists public.mission_workspace (
  id integer primary key check (id = 1),
  revision integer not null default 0 check (revision >= 0),
  state jsonb,
  updated_at timestamptz not null default now()
);
alter table public.mission_workspace enable row level security;
revoke all on table public.mission_workspace from anon, authenticated;
grant select, insert, update on table public.mission_workspace to service_role;
insert into public.mission_workspace (id) values (1) on conflict (id) do nothing;
-- No public RLS policies: all access is through the password-gated server API.
