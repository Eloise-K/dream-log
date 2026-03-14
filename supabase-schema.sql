-- Dreami's Growth & Daily Log - Supabase Schema
-- Run this in Supabase SQL Editor

-- Posts table
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  date date not null default current_date,
  title text,
  content text not null default '',
  category text not null default 'daily',
  author_id uuid references auth.users(id) on delete cascade
);

-- Media table
create table public.media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade not null,
  type text not null check (type in ('image', 'video')),
  url text not null,
  thumbnail_url text,
  "order" integer not null default 0,
  taken_at timestamptz,
  gps_lat double precision,
  gps_lng double precision,
  created_at timestamptz default now()
);

-- Reactions table
create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade not null,
  emoji text not null default '❤️',
  created_at timestamptz default now(),
  visitor_id text not null
);

-- Unique constraint: one reaction per visitor per post
create unique index reactions_visitor_post_idx on public.reactions(post_id, visitor_id);

-- Profile table (single row)
create table public.profile (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Dreami',
  breed text not null default 'Orange Sable Pomeranian',
  birth_date date,
  gender text not null default 'male',
  weight_log jsonb not null default '[]'::jsonb,
  profile_image_url text
);

-- Insert default profile
insert into public.profile (name, breed, gender)
values ('드림이', '오렌지 세이블 포메라니안', '남아');

-- Enable RLS
alter table public.posts enable row level security;
alter table public.media enable row level security;
alter table public.reactions enable row level security;
alter table public.profile enable row level security;

-- RLS Policies: Public read access
create policy "Anyone can view posts" on public.posts for select using (true);
create policy "Anyone can view media" on public.media for select using (true);
create policy "Anyone can view reactions" on public.reactions for select using (true);
create policy "Anyone can view profile" on public.profile for select using (true);

-- RLS Policies: Only authenticated users can insert/update/delete posts and media
create policy "Auth users can create posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Auth users can update posts" on public.posts for update using (auth.uid() = author_id);
create policy "Auth users can delete posts" on public.posts for delete using (auth.uid() = author_id);

create policy "Auth users can manage media" on public.media for insert with check (
  exists (select 1 from public.posts where id = post_id and author_id = auth.uid())
);
create policy "Auth users can update media" on public.media for update using (
  exists (select 1 from public.posts where id = post_id and author_id = auth.uid())
);
create policy "Auth users can delete media" on public.media for delete using (
  exists (select 1 from public.posts where id = post_id and author_id = auth.uid())
);

-- Anyone can add reactions
create policy "Anyone can add reactions" on public.reactions for insert with check (true);
create policy "Anyone can delete own reaction" on public.reactions for delete using (true);

-- Only auth users can update profile
create policy "Auth users can update profile" on public.profile for update using (auth.uid() is not null);

-- Create storage bucket for media
-- Run this separately in Supabase dashboard or via:
-- insert into storage.buckets (id, name, public) values ('media', 'media', true);

-- Index for fast timeline queries
create index posts_date_idx on public.posts(date desc);
create index media_post_id_idx on public.media(post_id);
create index reactions_post_id_idx on public.reactions(post_id);
