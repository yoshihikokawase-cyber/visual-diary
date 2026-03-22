-- Enable UUID generation
create extension if not exists pgcrypto;

-- Diary entries table
create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  entry_date date not null,
  mood_color text not null check (mood_color in ('blush', 'cream', 'mint', 'sky', 'lavender', 'bluegray', 'peach')),
  title varchar(80) not null,
  body text not null,
  wants_to_do text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_diary_entries_entry_date on public.diary_entries(entry_date desc);
create index if not exists idx_diary_entries_created_at on public.diary_entries(created_at desc);

-- Diary photos table
create table if not exists public.diary_photos (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.diary_entries(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_diary_photos_entry_id on public.diary_photos(entry_id, sort_order);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

 drop trigger if exists trg_diary_entries_updated_at on public.diary_entries;
create trigger trg_diary_entries_updated_at
before update on public.diary_entries
for each row execute function public.set_updated_at();

-- Storage bucket (run in Supabase SQL editor or create in dashboard)
insert into storage.buckets (id, name, public)
values ('diary-photos', 'diary-photos', true)
on conflict (id) do nothing;

-- Example public policies for MVP
alter table public.diary_entries enable row level security;
alter table public.diary_photos enable row level security;

create policy "public read diary_entries"
on public.diary_entries
for select
using (true);

create policy "public insert diary_entries"
on public.diary_entries
for insert
with check (true);

create policy "public update diary_entries"
on public.diary_entries
for update
using (true)
with check (true);

create policy "public delete diary_entries"
on public.diary_entries
for delete
using (true);

create policy "public read diary_photos"
on public.diary_photos
for select
using (true);

create policy "public insert diary_photos"
on public.diary_photos
for insert
with check (true);

create policy "public update diary_photos"
on public.diary_photos
for update
using (true)
with check (true);

create policy "public delete diary_photos"
on public.diary_photos
for delete
using (true);

create policy "public storage read"
on storage.objects
for select
using (bucket_id = 'diary-photos');

create policy "public storage insert"
on storage.objects
for insert
with check (bucket_id = 'diary-photos');
