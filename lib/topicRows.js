import { db } from "./db";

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

  return questions
    .filter((q) => !rows.has(q.id) || rows.get(q.id).status === "active")
    .map((q) => {
      const r = rows.get(q.id);
      return r
        ? { ...q, en: r.prompt_en, hi: r.prompt_hi, up: r.up_count || 0, down: r.down_count || 0 }
        : { ...q, up: 0, down: 0 };
    });
}
