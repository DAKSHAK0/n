create extension if not exists pgcrypto;

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company text,
  role text,
  email text,
  phone text,
  location text,
  linkedin text,
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.interactions (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people(id) on delete cascade,
  interaction_type text not null,
  content text not null,
  interaction_date timestamptz not null default timezone('utc', now()),
  next_follow_up_date timestamptz,
  follow_up_completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.interactions
  add column if not exists follow_up_completed_at timestamptz;

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.person_tags (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  constraint person_tags_person_id_tag_id_key unique (person_id, tag_id)
);

create unique index if not exists tags_name_lower_key on public.tags (lower(name));
create index if not exists people_created_at_idx on public.people (created_at desc);
create index if not exists people_full_name_idx on public.people (full_name);
create index if not exists interactions_person_id_idx on public.interactions (person_id);
create index if not exists interactions_interaction_date_idx on public.interactions (interaction_date desc);
create index if not exists interactions_next_follow_up_date_idx on public.interactions (next_follow_up_date);
create index if not exists person_tags_person_id_idx on public.person_tags (person_id);
create index if not exists person_tags_tag_id_idx on public.person_tags (tag_id);
