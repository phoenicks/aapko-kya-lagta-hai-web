#!/bin/sh
# Loads the four Supabase CSV exports into an EMPTY database, in foreign-key
# order, inside one transaction (all or nothing). Run inside the postgres
# container:  sh /import/import-csv.sh /import
set -eu
DIR="${1:-/import}"
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<SQL
begin;
\copy posts    (id,slug,category,prompt_en,prompt_hi,image_url,image_source,image_id,image_credit_name,image_credit_url,up_count,down_count,status,created_at,submitted_by_session,affiliate_url) from '$DIR/posts_rows.csv' with (format csv, header match)
\copy sessions (session_id,first_seen,last_seen,city,region,country) from '$DIR/sessions_rows.csv' with (format csv, header match)
\copy votes    (id,post_id,session_id,direction,created_at) from '$DIR/votes_rows.csv' with (format csv, header match)
\copy comments (id,post_id,session_id,author_name,body,status,created_at) from '$DIR/comments_rows.csv' with (format csv, header match)
commit;
select 'posts' t, count(*) from posts union all select 'sessions', count(*) from sessions
union all select 'votes', count(*) from votes union all select 'comments', count(*) from comments;
SQL
