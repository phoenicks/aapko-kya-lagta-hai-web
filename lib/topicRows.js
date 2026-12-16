import { db } from "./db";

// A newly released question has no row yet, and can't be voted on without one.
// Skipped when the lookup failed (no database at build time). A second page
// inserting the same row just gets a duplicate-key error back, which is fine.
async function addMissingRows(questions, lookups) {
  if (lookups.some((r) => r.error)) return;
  for (const q of questions) {
    await db.from("posts").insert({
      id: q.id,
      slug: q.slug,
      category: q.category,
      prompt_en: q.en,
      prompt_hi: q.hi,
      image_url: "",
      image_source: "user",
      status: "active",
    });
  }
}

// Lays the database's counts (and any admin edits) over the questions in code,
// and drops disabled ones. With no database, the code's questions still render.
export async function withCounts(questions) {
  const ids = new Set(questions.map((q) => q.id));
  const categories = [...new Set(questions.map((q) => q.category))];
  const results = await Promise.all(
    categories.map((c) =>
      db.from("posts").select("id, prompt_en, prompt_hi, up_count, down_count, status").eq("category", c)
    )
  );
  const rows = new Map();
  for (const { data } of results) for (const r of data || []) if (ids.has(r.id)) rows.set(r.id, r);

  await addMissingRows(questions.filter((q) => q.from && !rows.has(q.id)), results);

  return questions
    .filter((q) => !rows.has(q.id) || rows.get(q.id).status === "active")
    .map((q) => {
      const r = rows.get(q.id);
      return r
        ? { ...q, en: r.prompt_en, hi: r.prompt_hi, up: r.up_count || 0, down: r.down_count || 0 }
        : { ...q, up: 0, down: 0 };
    });
}
