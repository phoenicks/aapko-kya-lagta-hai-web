// The six topic pages ("addas") and their fixed questions, kept in topics.json.
// Each question is also a row in `posts` (see db/seed-topics.sql), so voting
// and comments work exactly as on photo debates.
//
// A question's id is built from its position: only ever append new questions,
// never reorder or delete, then regenerate the seed with db/make-seed.py.
import data from "./topics.json";

export const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const CARD_COLORS = ["#ffc93c", "#b8f34a", "#ff3d8b", "#4d5cff"];

export const TOPICS = data.map((topic, t) => ({
  ...topic,
  questions: topic.questions.map(([en, hi, first, second], q) => ({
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

// Every topic's first question, then every topic's second, and so on.
export const MIXED_QUESTIONS = TOPICS[0].questions.flatMap((_, i) =>
  TOPICS.map((t) => t.questions[i]).filter(Boolean)
);

export const nextTopic = (id) =>
  TOPICS[(TOPICS.findIndex((t) => t.id === id) + 1) % TOPICS.length];
