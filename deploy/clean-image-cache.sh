#!/bin/sh
# Weekly: delete next/image resized copies older than 30 days from the web
# container's cache. Next.js never prunes this folder itself; a deleted copy
# is simply regenerated the next time someone views that photo.
# Installed as /usr/local/bin/aklh-clean-image-cache (root crontab).
set -eu

DAYS="${1:-30}"
STAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

if ! docker ps --format '{{.Names}}' | grep -qx aklh-web; then
  echo "$STAMP aklh-web not running, skipped"
  exit 0
fi

docker exec aklh-web sh -c '
  dir=/app/.next/cache/images
  [ -d "$dir" ] || { echo "no cache yet"; exit 0; }
  before=$(du -sk "$dir" | cut -f1)
  removed=$(find "$dir" -type f -mtime +"$1" -print -delete | wc -l)
  find "$dir" -mindepth 1 -type d -empty -delete
  after=$(du -sk "$dir" | cut -f1)
  echo "removed $removed files, ${before}K -> ${after}K"
' sh "$DAYS" | sed "s/^/$STAMP /"
