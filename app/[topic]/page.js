import Link from "next/link";
import { notFound } from "next/navigation";
import { TOPICS, findTopic, liveQuestions, nextTopic } from "@/lib/topics";
import { withCounts } from "@/lib/topicRows";
import { computeVerdict } from "@/lib/verdict";
import AppShell from "@/components/AppShell";
import Deck from "@/components/Deck";
import Footer from "@/components/Footer";

export const revalidate = 120;
export const dynamicParams = false;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aapkokyalagtahai.com";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export function generateMetadata({ params }) {
  const topic = findTopic(params.topic);
  if (!topic) return {};
  const url = `${siteUrl}/${topic.id}`;
  return {
    title: topic.title,
    description: topic.description,
    alternates: { canonical: url },
    openGraph: { type: "website", title: topic.title, description: topic.description, url },
  };
}

export default async function TopicPage({ params }) {
  const topic = findTopic(params.topic);
  if (!topic) notFound();

  const questions = await withCounts(liveQuestions(topic));
  const next = nextTopic(topic.id);
  const faq = [
    ...topic.faq,
    ["How do I vote?", "Tap a button or swipe the card. No account, no sign-up."],
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <AppShell>
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <main className="wrap topic-page">
        <p className="back">
          <Link className="pill" href="/">← Home</Link>
        </p>
        <h1 className="topic-title">
          {topic.emoji} {topic.title}
        </h1>
        <Deck
          key={topic.id}
          cards={questions}
          counter
          nextHref={`/${next.id}`}
          nextLabel={`${next.emoji} ${next.short}`}
        />
        <p className="answer">{topic.answer}</p>

        <section>
          <h2 className="h3">
            {questions.length} {topic.short.toLowerCase()} questions
          </h2>
          <ol className="qlist">
            {questions.map((q) => {
              const total = q.up + q.down;
              const { pctUp } = computeVerdict(q.up, q.down);
              return (
                <li key={q.id}>
                  <Link href={`/debate/${q.slug}`}>{q.en}</Link>
                  {q.isNew && <span className="pill new-tag">New</span>}
                  <span lang="hi">{q.hi}</span>
                  {total > 0 && (
                    <small>
                      {q.yes} {pctUp}% · {q.no} {100 - pctUp}% · {total} vote{total === 1 ? "" : "s"}
                    </small>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <section>
          <h2 className="h3">People also ask</h2>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <Footer />
    </AppShell>
  );
}
