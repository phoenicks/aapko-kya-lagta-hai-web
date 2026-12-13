// ads.txt for AdSense, built from the publisher ID so there is one place to set
// it (NEXT_PUBLIC_ADSENSE_CLIENT_ID in the server's .env). 404 until then.
export function GET() {
  const id = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "").replace(/^ca-/, "");
  if (!id) return new Response("Not found", { status: 404 });
  return new Response(`google.com, ${id}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
