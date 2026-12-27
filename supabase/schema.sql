-- Run once in the Supabase SQL editor.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  files jsonb not null,
  assets jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint projects_size check (pg_column_size(files) + pg_column_size(assets) < 10000000)
);

alter table public.projects enable row level security;

-- Each signed-in user can only see and change their own projects.
drop policy if exists "own projects" on public.projects;
create policy "own projects" on public.projects
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
