"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLangTheme } from "./LangThemeProvider";
import { readStats, recordVote } from "./stats";
import { burstConfetti, hapticTap } from "@/lib/confetti";

const AUTO_NEXT_MS = 3000;
const stampText = (label) => label.replace(/^[^\p{L}\p{N}₹]+/u, "").toUpperCase();

// A stack of question cards with its own two buttons. The home page and every
// topic page use it. With `nextHref`, finishing the last card moves on to the
// next topic; without it the deck loops.
export default function Deck({ cards, nextHref, nextLabel, counter = false }) {
  const { lang } = useLangTheme();
  const router = useRouter();
  const [order, setOrder] = useState(cards);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState("card"); // card | sending | result
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const topRef = useRef(null);
  const drag = useRef({ x: null, dx: 0 });
  const busy = useRef(false);

  // Skip to what this visitor hasn't answered yet.
  useEffect(() => {
    const voted = new Set(readStats().voted);
    if (counter) {
      const first = cards.findIndex((c) => !voted.has(c.id));
      setIndex(Math.max(first, 0));
    } else {
      setOrder([...cards.filter((c) => !voted.has(c.id)), ...cards.filter((c) => voted.has(c.id))]);
    }
    // Run once: reshuffling after every refresh would move cards mid-vote.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const card = order[index % order.length];
  const after = order[(index + 1) % order.length];
  const isLast = Boolean(nextHref) && index >= order.length - 1;

  const next = useCallback(() => {
    if (isLast) return router.push(nextHref);
    setIndex((i) => i + 1);
    setPhase("card");
    setResult(null);
    busy.current = false;
  }, [isLast, nextHref, router]);

  useEffect(() => {
    if (phase !== "result") return;
    const timer = setTimeout(next, AUTO_NEXT_MS);
    return () => clearTimeout(timer);
  }, [phase, next]);

  const resetCard = () => {
    const el = topRef.current;
    if (!el) return;
    el.style.transform = "";
    el.style.opacity = "";
    el.querySelectorAll(".stamp").forEach((s) => (s.style.opacity = 0));
  };

  async function vote(yes) {
    if (busy.current) return;
    busy.current = true;
    setPhase("sending");
    setError("");
    const el = topRef.current;
    if (el) {
      el.querySelector(yes ? ".stamp.yes" : ".stamp.no").style.opacity = 1;
      el.style.transform = `translateX(${yes ? 130 : -130}%) rotate(${yes ? 22 : -22}deg)`;
      el.style.opacity = 0;
    }
    hapticTap(20);
    try {
      const [res] = await Promise.all([
        fetch("/api/vote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postId: card.id, direction: yes ? "up" : "down" }),
        }),
        new Promise((r) => setTimeout(r, 260)),
      ]);
      if (!res.ok) throw new Error("vote failed");
      const { upCount, downCount } = await res.json();
      const total = upCount + downCount;
      const pctYes = total ? Math.round((upCount / total) * 100) : 0;
      const mine = yes ? pctYes : 100 - pctYes;
      recordVote(card.id, total > 1 ? mine >= 50 : null);
      setResult({ total, pctYes, mine });
      setPhase("result");
      if (total > 1 && mine < 50) burstConfetti();
    } catch {
      resetCard();
      setPhase("card");
      setError("Your vote didn't go through. Try again.");
      busy.current = false;
    }
  }

  const voteRef = useRef(vote);
  voteRef.current = vote;
  useEffect(() => {
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") voteRef.current(true);
      if (e.key === "ArrowLeft") voteRef.current(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pointer = {
    onPointerDown(e) {
      if (busy.current) return;
      drag.current = { x: e.clientX, dx: 0 };
      e.currentTarget.classList.add("drag");
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove(e) {
      const d = drag.current;
      if (d.x === null) return;
      d.dx = e.clientX - d.x;
      const el = e.currentTarget;
      el.style.transform = `translateX(${d.dx}px) rotate(${d.dx / 18}deg)`;
      el.querySelector(".stamp.yes").style.opacity = Math.max(0, d.dx / 90);
      el.querySelector(".stamp.no").style.opacity = Math.max(0, -d.dx / 90);
    },
    onPointerUp(e) {
      const { x, dx } = drag.current;
      if (x === null) return;
      drag.current = { x: null, dx: 0 };
      e.currentTarget.classList.remove("drag");
      if (Math.abs(dx) > 90) vote(dx > 0);
      else resetCard();
    },
  };
  pointer.onPointerCancel = pointer.onPointerUp;

  const face = (c, top) => (
    <div key={c.id} ref={top ? topRef : undefined} className={top ? "card top" : "card"} aria-hidden={!top} {...(top ? pointer : {})}>
      <div className="art" style={{ background: c.color }}>
        <span className="pill tag">{c.tag}</span>
        <i aria-hidden="true">{c.emoji}</i>
        <span className="stamp yes">{stampText(c.yes)}</span>
        <span className="stamp no">{stampText(c.no)}</span>
      </div>
      <div className="q">
        <h2 lang={lang}>{lang === "hi" ? c.hi : c.en}</h2>
        <p>{lang === "hi" ? c.en : c.hi}</p>
      </div>
    </div>
  );

  return (
    <div className="deck">
      {counter && (
        <p className="count">
          Question {(index % order.length) + 1} of {order.length}
        </p>
      )}
      <div className="stage">
        {!isLast && order.length > 1 && face(after, false)}
        {face(card, true)}
        {phase === "result" && result && (
          <div className="result" role="status">
            {result.total <= 1 ? (
              <>
                <div className="big">1st!</div>
                <h2>You're the first to vote on this 🎉</h2>
              </>
            ) : (
              <>
                <div className="big">{result.mine}%</div>
                <h2>{result.mine >= 50 ? "of voters are with you 🤝" : "agree with you. Rare opinion 🦄"}</h2>
                <div className="bar">
                  <i style={{ width: `${result.pctYes}%` }} />
                </div>
                <p>
                  {card.yes} {result.pctYes}% · {card.no} {100 - result.pctYes}% · {result.total} votes
                </p>
              </>
            )}
            <button className="btn next" onClick={next} autoFocus={false}>
              <i />
              {isLast ? `Next: ${nextLabel}` : "Next one →"}
            </button>
            <Link className="more" href={`/debate/${card.slug}`}>
              Comment or share →
            </Link>
          </div>
        )}
      </div>
      <div className="actions">
        <button className="btn no-btn" disabled={phase !== "card"} onClick={() => vote(false)}>
          {card.no}
        </button>
        <button className="btn yes-btn" disabled={phase !== "card"} onClick={() => vote(true)}>
          {card.yes}
        </button>
      </div>
      <p className="hint" role={error ? "alert" : undefined}>
        {error || "Drag the card, tap a button, or use ← → keys"}
      </p>
    </div>
  );
}
