import fs from "fs";
import maxmind from "maxmind";

// Visitor location for the admin dashboard, looked up from the visitor's IP
// in a local MaxMind-format database (.mmdb) — no third-party API call per
// request. GEOIP_DB_PATH points at the file (a free DB-IP "IP to City Lite"
// or MaxMind GeoLite2-City download). If the file is missing, location is
// simply left blank, same as the old behaviour in local dev.
//
// Vercel used to supply this for free via x-vercel-ip-* headers; those (and
// Cloudflare's cf-ipcountry) are still honoured if present, so putting a
// CDN in front later needs no code change.

let readerPromise = null;

function getReader() {
  if (!readerPromise) {
    const path = process.env.GEOIP_DB_PATH;
    readerPromise =
      path && fs.existsSync(path)
        ? maxmind.open(path).catch((err) => {
            console.error("[geo] could not open", path, err.message);
            return null;
          })
        : Promise.resolve(null);
  }
  return readerPromise;
}

function clientIp(headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") || null;
}

export async function lookupGeo(headers) {
  const vercelCountry = headers.get("x-vercel-ip-country");
  if (vercelCountry) {
    const rawCity = headers.get("x-vercel-ip-city");
    return {
      city: rawCity ? decodeURIComponent(rawCity) : null,
      region: headers.get("x-vercel-ip-country-region") || null,
      country: vercelCountry,
    };
  }

  const empty = { city: null, region: null, country: headers.get("cf-ipcountry") || null };
  const ip = clientIp(headers);
  if (!ip || !maxmind.validate(ip)) return empty;

  const reader = await getReader();
  if (!reader) return empty;

  try {
    const rec = reader.get(ip);
    if (!rec) return empty;
    const sub = rec.subdivisions?.[0];
    return {
      city: rec.city?.names?.en || null,
      region: sub?.iso_code || sub?.names?.en || null,
      country: rec.country?.iso_code || empty.country,
    };
  } catch {
    return empty;
  }
}
