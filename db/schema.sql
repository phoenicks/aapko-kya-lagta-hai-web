-- Plain PostgreSQL schema for aapkokyalagtahai.com (self-hosted; replaces
-- Supabase). Matches the live Supabase schema as of 2026-12-11, i.e.
-- supabase/schema.sql plus migrations/002. Supabase-only pieces (row level
-- security policies, anon/service roles) are gone: the database is only
-- reachable from the app's own server code. Safe to re-run.

create extension if not exists "pgcrypto";

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category text not null,
  prompt_en text not null,
  prompt_hi text not null,
  image_url text not null,
  image_source text not null constraint posts_image_source_check
    check (image_source in ('unsplash', 'pexels', 'user')),
  image_id text,
  image_credit_name text,
  image_credit_url text,
  up_count integer not null default 0,
  down_count integer not null default 0,
  status text not null default 'active' constraint posts_status_check
    check (status in ('active', 'disabled', 'pending')),
  created_at timestamptz not null default now(),
  submitted_by_session text,
  affiliate_url text
);

create index if not exists posts_status_created_idx on posts (status, created_at desc);
create index if not exists posts_category_idx on posts (category);
create index if not exists posts_status_cat_created_idx on posts (status, category, created_at desc, id desc);

create table if not exists votes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts (id) on delete cascade,
  session_id text not null,
  direction text not null check (direction in ('up', 'down')),
  created_at timestamptz not null default now(),
  unique (post_id, session_id)
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts (id) on delete cascade,
  session_id text,
  author_name text not null default 'Anonymous',
  body text not null check (char_length(body) between 1 and 280),
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists comments_post_idx on comments (post_id, created_at desc);

create table if not exists sessions (
  session_id text primary key,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  city text,
  region text,
  country text
);

create index if not exists sessions_last_seen_idx on sessions (last_seen);
create index if not exists sessions_first_seen_idx on sessions (first_seen);

create or replace function cast_vote(p_post_id uuid, p_session_id text, p_direction text)
returns table (up_count integer, down_count integer) as $$
declare
  existing_direction text;
begin
  -- Every column is qualified with `posts.`: the OUT parameters above share
  -- names with the table's columns, and an unqualified reference would be
  -- ambiguous.
  select direction into existing_direction
  from votes
  where post_id = p_post_id and session_id = p_session_id;

  if existing_direction is null then
    insert into votes (post_id, session_id, direction)
    values (p_post_id, p_session_id, p_direction);

    if p_direction = 'up' then
      update posts set up_count = posts.up_count + 1 where id = p_post_id;
    else
      update posts set down_count = posts.down_count + 1 where id = p_post_id;
    end if;

  elsif existing_direction <> p_direction then
    update votes set direction = p_direction, created_at = now()
    where post_id = p_post_id and session_id = p_session_id;

    if p_direction = 'up' then
      update posts set up_count = posts.up_count + 1, down_count = greatest(posts.down_count - 1, 0) where id = p_post_id;
    else
      update posts set down_count = posts.down_count + 1, up_count = greatest(posts.up_count - 1, 0) where id = p_post_id;
    end if;
  end if;
  -- same direction as before: no-op

  return query select posts.up_count, posts.down_count from posts where id = p_post_id;
end;
$$ language plpgsql;
