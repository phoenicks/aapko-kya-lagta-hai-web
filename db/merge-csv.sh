#!/bin/sh
# Merges fresh Supabase CSV exports into a database that is ALREADY LIVE,
# without losing anything written to it since the first import. Safe to
# run more than once (rows already present are skipped). Used during the
# DNS switch, when some visitors still reach the old Vercel site.
#
#   posts     new rows added (existing rows left as they are)
#   comments  new rows added
#   sessions  new rows added; existing ones get the later last_seen and any
#             missing location
#   votes     new votes added; a changed vote takes whichever is newer.
#             Vote counters on posts that already existed are adjusted to
#             match; posts that arrive in this merge already carry their
#             counters from Supabase.
#
# Run inside the postgres container:  sh /import/merge-csv.sh /import
set -eu
DIR="${1:-/import}"
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<SQL
begin;
create temp table s_posts    (like posts)    on commit drop;
create temp table s_sessions (like sessions) on commit drop;
create temp table s_votes    (like votes)    on commit drop;
create temp table s_comments (like comments) on commit drop;
\copy s_posts    (id,slug,category,prompt_en,prompt_hi,image_url,image_source,image_id,image_credit_name,image_credit_url,up_count,down_count,status,created_at,submitted_by_session,affiliate_url) from '$DIR/posts_rows.csv' with (format csv, header match)
\copy s_sessions (session_id,first_seen,last_seen,city,region,country) from '$DIR/sessions_rows.csv' with (format csv, header match)
\copy s_votes    (id,post_id,session_id,direction,created_at) from '$DIR/votes_rows.csv' with (format csv, header match)
\copy s_comments (id,post_id,session_id,author_name,body,status,created_at) from '$DIR/comments_rows.csv' with (format csv, header match)

create temp table new_posts on commit drop as
  select s.id from s_posts s where not exists (select 1 from posts p where p.id = s.id);

insert into posts select * from s_posts on conflict do nothing;

insert into sessions select * from s_sessions
on conflict (session_id) do update set
  first_seen = least(sessions.first_seen, excluded.first_seen),
  last_seen  = greatest(sessions.last_seen, excluded.last_seen),
  city    = coalesce(sessions.city, excluded.city),
  region  = coalesce(sessions.region, excluded.region),
  country = coalesce(sessions.country, excluded.country);

insert into comments select c.* from s_comments c
where exists (select 1 from posts p where p.id = c.post_id)
on conflict do nothing;

-- Votes: brand-new (post, session) pairs.
create temp table add_votes on commit drop as
  select s.* from s_votes s
  where exists (select 1 from posts p where p.id = s.post_id)
    and not exists (select 1 from votes v where v.post_id = s.post_id and v.session_id = s.session_id);
insert into votes select * from add_votes on conflict do nothing;
update posts p set
  up_count   = p.up_count   + d.ups,
  down_count = p.down_count + d.downs
from (select post_id,
             count(*) filter (where direction = 'up')   as ups,
             count(*) filter (where direction = 'down') as downs
        from add_votes
       where post_id not in (select id from new_posts)
       group by post_id) d
where p.id = d.post_id;

-- Votes: same visitor changed their vote on the old site more recently.
create temp table flip_votes on commit drop as
  select s.* from s_votes s
  join votes v on v.post_id = s.post_id and v.session_id = s.session_id
  where s.direction <> v.direction and s.created_at > v.created_at;
update votes v set direction = f.direction, created_at = f.created_at
  from flip_votes f where v.post_id = f.post_id and v.session_id = f.session_id;
update posts p set
  up_count   = greatest(p.up_count   + d.ups - d.downs, 0),
  down_count = greatest(p.down_count + d.downs - d.ups, 0)
from (select post_id,
             count(*) filter (where direction = 'up')   as ups,
             count(*) filter (where direction = 'down') as downs
        from flip_votes
       where post_id not in (select id from new_posts)
       group by post_id) d
where p.id = d.post_id;

select (select count(*) from new_posts) as posts_added,
       (select count(*) from add_votes) as votes_added,
       (select count(*) from flip_votes) as votes_changed;
commit;
select 'posts' t, count(*) from posts union all select 'sessions', count(*) from sessions
union all select 'votes', count(*) from votes union all select 'comments', count(*) from comments;
SQL
