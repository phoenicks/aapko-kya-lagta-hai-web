#!/bin/sh
# Replaces the Vercel cron: publishes the day's debates. Calls the app from
# inside its own container (which already has CRON_SECRET in its env), so it
# works before and after the DNS switch.
set -eu
docker exec aklh-web node -e '
fetch("http://127.0.0.1:3000/api/cron/daily-fetch", { headers: { authorization: "Bearer " + process.env.CRON_SECRET } })
  .then(async (r) => { console.log(new Date().toISOString(), r.status, await r.text()); process.exit(r.ok ? 0 : 1); })
  .catch((e) => { console.error(e); process.exit(1); });
'
