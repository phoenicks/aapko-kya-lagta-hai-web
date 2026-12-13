"use client";

import { useState } from "react";
import { useStats } from "./stats";

const NEEDED = 5;

export default function VibeBox() {
  const { votes, majority, compared } = useStats();
  const [copied, setCopied] = useState("");
  const unlocked = votes >= NEEDED;
  const share = compared ? majority / compared : null;
  const vibe =
    share === null
      ? "The Trendsetter 🚀"
      : share >= 0.7
        ? "The Crowd Pleaser 🫶"
        : share >= 0.4
          ? "The Balanced One ⚖️"
          : "The Certified Contrarian 🦄";

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `My vibe on Aapko Kya Lagta Hai: ${vibe}. What's yours? https://aapkokyalagtahai.com`
      );
      setCopied("Copied ✓");
    } catch {
      setCopied("Couldn't copy");
    }
  }

  return (
    <section>
      <div className="vibe">
        <h2 className="h3">{unlocked ? vibe : "Unlock your vibe 🔒"}</h2>
        <p>
          {!unlocked
            ? `${NEEDED - votes} more vote${NEEDED - votes === 1 ? "" : "s"} to find out what kind of opinion-haver you are.`
            : compared
              ? `You sided with the majority ${majority} out of ${compared} times.`
              : "You keep getting there before anyone else."}
        </p>
        <div className="meter">
          <i style={{ width: `${Math.min(100, (votes / NEEDED) * 100)}%` }} />
        </div>
        {unlocked && (
          <button className="btn" onClick={copy}>
            {copied || "Copy my vibe to share"}
          </button>
        )}
      </div>
    </section>
  );
}
