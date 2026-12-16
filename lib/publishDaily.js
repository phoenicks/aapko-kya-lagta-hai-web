import { db } from "./db";
import { CATEGORIES } from "./categories";
import { fetchImageForQuery, triggerUnsplashDownload } from "./images";
import { makeSlug } from "./slug";

async function unusedPrompt(category) {
  const { data, error } = await db.from("posts").select("prompt_en").eq("category", category.id);
  if (error) throw new Error(error.message);
  const used = new Map();
  for (const row of data || []) used.set(row.prompt_en, (used.get(row.prompt_en) || 0) + 1);
  const count = (p) => used.get(p.en) || 0;
  // Never repeat a question: the same words under a new photo is a duplicate page.
  const pool = category.prompts.filter((p) => count(p) === 0);
  return pool[Math.floor(Math.random() * pool.length)];
}

// Shared by /api/cron/daily-fetch (automatic, once a day via Vercel Cron)
// and /api/admin/trigger-fetch (manual "fetch now" button in /admin).
export async function publishDailyPosts() {
  const perCategory = Math.max(
    1,
    parseInt(process.env.DAILY_POSTS_PER_CATEGORY || "2", 10)
  );
  const admin = db;

  const results = [];

  for (const category of CATEGORIES) {
    for (let i = 0; i < perCategory; i++) {
      try {
        const prompt = await unusedPrompt(category);
        if (!prompt) {
          results.push({ category: category.id, ok: false, skipped: true, error: "no unused question" });
          break;
        }

        const image = await fetchImageForQuery(category.query);
        if (!image) {
          results.push({ category: category.id, ok: false, error: "no image found" });
          continue;
        }

        const { error } = await admin.from("posts").insert({
          slug: makeSlug(category.id),
          category: category.id,
          prompt_en: prompt.en,
          prompt_hi: prompt.hi,
          image_url: image.url,
          image_source: image.source,
          image_id: image.id,
          image_credit_name: image.creditName,
          image_credit_url: image.creditUrl,
          status: "active",
        });

        if (error) {
          results.push({ category: category.id, ok: false, error: error.message });
          continue;
        }

        if (image.source === "unsplash" && image.downloadLocation) {
          await triggerUnsplashDownload(image.downloadLocation);
        }

        results.push({ category: category.id, ok: true, source: image.source });
      } catch (err) {
        results.push({ category: category.id, ok: false, error: String(err) });
      }
    }
  }

  return {
    inserted: results.filter((r) => r.ok).length,
    skipped: results.filter((r) => r.skipped).length,
    failed: results.filter((r) => !r.ok && !r.skipped).length,
    details: results,
  };
}
