import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrCreateSessionId } from "@/lib/session";
import { lookupGeo } from "@/lib/geo";

// Called once per page load (see components/SessionBeacon.js) purely to
// keep a "last_seen" heartbeat for the anonymous session cookie, so the
// admin dashboard can show a rough "active users in the last 24h" number.
export async function POST(request) {
  const { sessionId, isNew } = getOrCreateSessionId();

  const payload = { session_id: sessionId, last_seen: new Date().toISOString() };

  // Only stamp geo on the very first heartbeat for a session — it's meant
  // to answer "where did this visitor first show up from," not to be
  // overwritten on every later page load. Looked up from the visitor's IP
  // in a local database (see lib/geo.js), so no third-party call and no
  // consent prompt. Left blank when the database file isn't present.
  if (isNew) {
    Object.assign(payload, await lookupGeo(request.headers));
  }

  const { error } = await db
    .from("sessions")
    .upsert(payload, { onConflict: "session_id" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
