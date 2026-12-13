#!/bin/sh
# Nightly database dump, kept 14 days. Run from root's crontab.
set -eu
umask 077
DEST=/root/backups/aklh
mkdir -p "$DEST"
chmod 700 /root/backups "$DEST"
STAMP=$(date -u +%Y%m%d-%H%M)
docker exec aklh-db pg_dump -U aklh -d aklh --format=custom > "$DEST/aklh-$STAMP.dump.tmp"
mv "$DEST/aklh-$STAMP.dump.tmp" "$DEST/aklh-$STAMP.dump"
find "$DEST" -name 'aklh-*.dump' -mtime +14 -delete
