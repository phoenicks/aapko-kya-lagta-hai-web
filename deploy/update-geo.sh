#!/bin/sh
# Monthly refresh of the visitor-location database (DB-IP "IP to City
# Lite", free, CC BY 4.0). Downloads this month's file (or last month's if
# this month's isn't published yet), checks it, swaps it in atomically and
# restarts the site so it loads the new file. Leaves the current file alone
# on any failure. Run from root's crontab.
set -eu
umask 022
DIR=/docker/aklh/geo
DEST="$DIR/dbip-city-lite.mmdb"
TMP="$DIR/.download.mmdb.gz"
trap 'rm -f "$TMP" "$DEST.new"' EXIT

fetch() {
  curl -sf -m 600 -o "$TMP" "https://download.db-ip.com/free/dbip-city-lite-$1.mmdb.gz"
}

MONTH=$(date -u +%Y-%m)
if ! fetch "$MONTH"; then
  MONTH=$(date -u -d "$(date -u +%Y-%m-01) -1 day" +%Y-%m)
  fetch "$MONTH"
fi

gunzip -t "$TMP"
gunzip -c "$TMP" > "$DEST.new"

# Sanity checks: plausible size and a valid MaxMind-format footer.
SIZE=$(stat -c %s "$DEST.new")
[ "$SIZE" -gt 50000000 ] || { echo "file too small ($SIZE bytes)"; exit 1; }
tail -c 200000 "$DEST.new" | grep -q "MaxMind.com" || { echo "not an mmdb file"; exit 1; }

if [ -f "$DEST" ] && cmp -s "$DEST" "$DEST.new"; then
  echo "$(date -u +%FT%TZ) $MONTH unchanged"
  exit 0
fi

mv "$DEST.new" "$DEST"
docker restart aklh-web > /dev/null
echo "$(date -u +%FT%TZ) updated to $MONTH ($SIZE bytes), site restarted"
