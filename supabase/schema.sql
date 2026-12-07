-- Socialplanner: databaseschema voor Supabase
-- Plak dit geheel in Supabase > SQL Editor en klik op "Run".

-- 1. Profielen (één per teamlid, wordt automatisch aangemaakt bij een nieuwe gebruiker)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  naam text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, naam, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'naam', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  titel text not null,
  tekst text not null default '',
  platforms text[] not null default '{instagram}'
    check (platforms <@ array['facebook', 'instagram']),
  status text not null default 'idee'
    check (status in ('idee', 'concept', 'review', 'goedgekeurd', 'gepland', 'gepubliceerd')),
  gepland_op timestamptz,
  notities text not null default '',
  auteur_id uuid references public.profiles (id) on delete set null,
  verantwoordelijke_id uuid references public.profiles (id) on delete set null,
  herinnering_verstuurd_op timestamptz,
  gepubliceerd_op timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_gepland_op_idx on public.posts (gepland_op);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- 3. Media (afbeeldingen/video's per post)
create table if not exists public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  pad text not null,
  bestandsnaam text not null,
  type text not null,
  volgorde int not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Reacties
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  auteur_id uuid references public.profiles (id) on delete set null,
  tekst text not null,
  created_at timestamptz not null default now()
);

-- 5. Beveiliging: alleen ingelogde teamleden hebben toegang
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_media enable row level security;
alter table public.comments enable row level security;

drop policy if exists "team leest profielen" on public.profiles;
create policy "team leest profielen" on public.profiles
  for select to authenticated using (true);
drop policy if exists "eigen profiel bewerken" on public.profiles;
create policy "eigen profiel bewerken" on public.profiles
  for update to authenticated using (id = auth.uid());

drop policy if exists "team beheert posts" on public.posts;
create policy "team beheert posts" on public.posts
  for all to authenticated using (true) with check (true);

drop policy if exists "team beheert media" on public.post_media;
create policy "team beheert media" on public.post_media
  for all to authenticated using (true) with check (true);

drop policy if exists "team leest reacties" on public.comments;
create policy "team leest reacties" on public.comments
  for select to authenticated using (true);
drop policy if exists "reactie plaatsen" on public.comments;
create policy "reactie plaatsen" on public.comments
  for insert to authenticated with check (auteur_id = auth.uid());
drop policy if exists "eigen reactie verwijderen" on public.comments;
create policy "eigen reactie verwijderen" on public.comments
  for delete to authenticated using (auteur_id = auth.uid());

-- 6. Opslag voor media (privé bucket)
insert into storage.buckets (id, name, public)
values ('media', 'media', false)
on conflict (id) do nothing;

drop policy if exists "team leest media" on storage.objects;
create policy "team leest media" on storage.objects
  for select to authenticated using (bucket_id = 'media');
drop policy if exists "team uploadt media" on storage.objects;
create policy "team uploadt media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media');
drop policy if exists "team verwijdert media" on storage.objects;
create policy "team verwijdert media" on storage.objects
  for delete to authenticated using (bucket_id = 'media');
