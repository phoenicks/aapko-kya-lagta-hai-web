"use client";

import { useEffect, useState } from "react";

// Streak and "vibe" live only in the visitor's browser.
const KEY = "apk_stats";
const EMPTY = { votes: 0, majority: 0, compared: 0, voted: [] };

export function readStats() {
  try {
    return { ...EMPTY, ...JSON.parse(window.localStorage.getItem(KEY)) };
  } catch {
    return EMPTY;
  }
}

// `withCrowd` is null when nobody else has voted yet.
export function recordVote(id, withCrowd) {
  const s = readStats();
  if (s.voted.includes(id)) return;
  const next = {
    votes: s.votes + 1,
    compared: s.compared + (withCrowd === null ? 0 : 1),
    majority: s.majority + (withCrowd ? 1 : 0),
    voted: [...s.voted, id].slice(-500),
  };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode: the vote still counts, only the streak is not kept.
  }
  window.dispatchEvent(new Event("apk-stats"));
}

export function useStats() {
  const [stats, setStats] = useState(EMPTY);
  useEffect(() => {
    const update = () => setStats(readStats());
    update();
    window.addEventListener("apk-stats", update);
    return () => window.removeEventListener("apk-stats", update);
  }, []);
  return stats;
}
