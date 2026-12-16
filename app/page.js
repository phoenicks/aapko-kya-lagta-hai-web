import Link from "next/link";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/categories";
import { TOPICS, liveQuestions, mixedQuestions } from "@/lib/topics";
import { withCounts } from "@/lib/topicRows";
import AppShell from "@/components/AppShell";
import Deck from "@/components/Deck";
import VibeBox from "@/components/VibeBox";
import DebateGrid from "@/components/DebateGrid";
import Footer from "@/components/Footer";

export const revalidate = 300;

export const metadata = {
  alternates: { canonical: "/" },
};

async function getPhotoDebates() {
  const { data } = await db
    .from("posts")
    .select("id, slug, category, prompt_en, prompt_hi, image_url, up_count, down_count")
    .eq("status", "active")
    .neq("image_url", "")
    .order("created_at", { ascending: false })
    .limit(12);
  return data || [];
}

export default async function HomePage() {
  const [cards, photos] = await Promise.all([withCounts(mixedQuestions()), getPhotoDebates()]);

  return (
    <AppShell>
      <main className="wrap">
        <div className="hero">
          <div>
            <h1>
              Aapko kya <span>lagta hai?</span>
            </h1>
            <p className="lead">
              Swipe on red flags, would-you-rathers and hot takes. See if others agree with you, or if you're the only one.
            </p>
            <div className="stats">
              <span className="pill" style={{ background: "var(--lime)" }}>No login</span>
              <span className="pill" style={{ background: "var(--sun)" }}>10-second votes</span>
              <span className="pill">Hindi + English</span>
            </div>
          </div>
          <Deck cards={cards} />
        </div>

        <VibeBox />

        <section>
          <h2 className="h3">Pick your adda</h2>
          <div className="topics-grid">
            {TOPICS.map((t) => (
              <Link
                key={t.id}
                href={`/${t.id}`}
                className="topic"
                style={{ background: t.color, color: t.color === "#4d5cff" || t.color === "#ff3d8b" ? "#fff" : undefined }}
              >
                <span className="e" aria-hidden="true">{t.emoji}</span>
                <span>
                  <strong>{t.title}</strong>
                  {liveQuestions(t).length} questions · Vote now →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="h3">Fresh photo debates</h2>
          <nav className="chips" aria-label="Photo debate categories">
            {CATEGORIES.map((c) => (
              <Link key={c.id} className="pill" href={`/category/${c.id}`}>
                {c.label_en}
              </Link>
            ))}
          </nav>
          <DebateGrid posts={photos} />
        </section>
      </main>
      <Footer />
    </AppShell>
  );
}
