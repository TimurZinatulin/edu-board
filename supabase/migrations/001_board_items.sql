-- Enable UUID generation (already available in Supabase by default)
-- Create board_items table
create table if not exists public.board_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  kind        text not null check (kind in ('sticky', 'text', 'frame', 'heading')),
  x           double precision not null default 0,
  y           double precision not null default 0,
  width       double precision not null default 200,
  height      double precision not null default 160,
  text        text not null default '',
  accent      text not null default '#8ab4ff',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Row Level Security
alter table public.board_items enable row level security;

-- Users can only see and edit their own items
create policy "Users can select own items"
  on public.board_items for select
  using (auth.uid() = user_id);

create policy "Users can insert own items"
  on public.board_items for insert
  with check (auth.uid() = user_id);

create policy "Users can update own items"
  on public.board_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own items"
  on public.board_items for delete
  using (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger board_items_updated_at
  before update on public.board_items
  for each row execute procedure public.set_updated_at();
