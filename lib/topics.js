// The six topic pages ("addas") and their questions. topics.json holds the
// first set; question-bank.json holds more, released a few per topic every
// Monday (India time) with no deploy and no cron. Each question is also a row
// in `posts`, so voting and comments work exactly as on photo debates: the
// first set comes from db/seed-topics.sql, bank questions get their row the
// first time a page shows them (lib/topicRows.js).
//
// A question's id is built from its position: only ever append new questions,
// never reorder or delete.
import data from "./topics.json";
import bank from "./question-bank.json";

export const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const CARD_COLORS = ["#ffc93c", "#b8f34a", "#ff3d8b", "#4d5cff"];
const DAY_MS = 86_400_000;

function releaseDate(n) {
  const weeks = Math.floor(n / bank.perWeek);
  return new Date(Date.parse(bank.start) + weeks * 7 * DAY_MS).toISOString().slice(0, 10);
}

const indiaDate = (now) => new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);

export const TOPICS = data.map((topic, t) => ({
  ...topic,
  questions: [
    ...topic.questions,
    ...(bank.topics[topic.id] || []).map((row) => [row[0], row[1], row[2], row[3]]),
  ].map(([en, hi, first, second], q) => ({
    id: `7090c000-0000-4000-8000-${String((t + 1) * 100 + q).padStart(12, "0")}`,
    slug: slugify(en),
    category: topic.id,
    tag: topic.short,
    emoji: topic.emoji,
    color: CARD_COLORS[q % 4],
    en,
    hi,
    // "yes" is a right swipe / up vote, "no" a left swipe / down vote.
    yes: second || topic.yes,
    no: first || topic.no,
    // Release date (India) of a bank question; null for the first set.
    from: q < topic.questions.length ? null : releaseDate(q - topic.questions.length),
  })),
}));

export const findTopic = (id) => TOPICS.find((t) => t.id === id) || null;

export const findQuestion = (id) => {
  for (const topic of TOPICS) {
    const q = topic.questions.find((x) => x.id === id);
    if (q) return q;
  }
  return null;
};

// The questions out by now, newest release first. Call this per request, never
// at module load: the server outlives a release day.
export function liveQuestions(topic, now = new Date()) {
  const today = indiaDate(now);
  const lastWeek = indiaDate(new Date(now.getTime() - 6 * DAY_MS));
  return topic.questions
    .filter((q) => !q.from || q.from <= today)
    .map((q) => ({ ...q, isNew: Boolean(q.from && q.from >= lastWeek) }))
    .sort((a, b) => (b.from || "").localeCompare(a.from || ""));
}

// Every topic's newest question, then every topic's next, and so on.
export function mixedQuestions(now = new Date()) {
  const lists = TOPICS.map((t) => liveQuestions(t, now));
  const longest = Math.max(...lists.map((l) => l.length));
  return Array.from({ length: longest }, (_, i) => lists.map((l) => l[i]).filter(Boolean)).flat();
}

export const nextTopic = (id) =>
  TOPICS[(TOPICS.findIndex((t) => t.id === id) + 1) % TOPICS.length];
