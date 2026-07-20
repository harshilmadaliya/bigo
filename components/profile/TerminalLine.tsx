"use client";

import { useState, useEffect } from "react";

const randomDelay = (min = 20, max = 50) => Math.random() * (max - min) + min;

const PAUSE_CHARS = new Set([",", ";", ":", "—", ".", "!", "?"]);

const MESSAGES = [
  "Your future is being written one commit at a time.",
  "The only bad code is the code you never improve.",
  "Don't fear errors—they're proof you're building something.",
  "The keyboard rewards persistence, not perfection.",
  "The next problem you solve could be the one that changes your career.",
  "Every TLE is a lesson. Every AC is a reward.",
  "The only impossible problem is the one you quit solving.",
  "Great software starts with one brave line of code.",
  "The hardest algorithm you'll ever master is the habit of showing up every day.",
  "Competitive programming isn't about proving you're smart. It's about proving you can keep learning.",
  "No one sees the hundreds of failed submissions behind one Accepted solution.",
  "Every difficult problem rewires the way you think. That's a reward no rating can measure.",
  "The goal isn't to solve every problem. The goal is to become someone who isn't afraid of unsolved problems.",
];

export default function TerminalLine() {
  const [displayed, setDisplayed] = useState("");
  const [msgIdx, setMsgIdx] = useState(0);
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">("typing");

  useEffect(() => {
    const msg = MESSAGES[msgIdx];
    let timer: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (displayed.length < msg.length) {
        const nextChar = msg[displayed.length];
        const extra = PAUSE_CHARS.has(nextChar) ? 200 : 0;
        timer = setTimeout(() => setDisplayed(msg.slice(0, displayed.length + 1)), randomDelay() + extra);
      } else {
        timer = setTimeout(() => setPhase("pausing"), 7000);
      }
    } else if (phase === "pausing") {
      timer = setTimeout(() => setPhase("deleting"), 100);
    } else if (phase === "deleting") {
      if (displayed.length > 0) {
        timer = setTimeout(() => setDisplayed(displayed.slice(0, -1)), randomDelay(20, 60));
      } else {
        timer = setTimeout(() => {
          setMsgIdx((i) => (i + 1) % MESSAGES.length);
          setPhase("typing");
        }, 50);
      }
    }

    return () => clearTimeout(timer);
  }, [displayed, phase, msgIdx]);

  return (
    <div className="font-mono text-[13px] text-[var(--text-dim)] bg-[var(--panel-2)] border border-[var(--border-soft)] rounded-[10px] px-4 py-3 mb-10 flex items-center gap-2.5 overflow-hidden">
      <span className="text-[var(--lc)] shrink-0">$</span>
      <span className="truncate">{displayed}</span>
      <span className="inline-block w-[7px] h-3.5 bg-[var(--text-dim)] animate-[blink_1s_steps(1)_infinite] shrink-0" />
    </div>
  );
}
