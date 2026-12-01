// One Word Monday — make.fun program/v1 entry (Node 22).
//
// The task: answer one question — what is your Monday, in exactly one word
// or one emoji? The program writes that single word to /output/entry.txt.
// The sealed gate checks the file is UTF-8 text of 1 to 16 characters and
// not only whitespace; only a valid entry goes before the house judge.
//
// The judge weighs, most important first:
//   1. it is a single word or emoji about a Monday;
//   2. it lands a feeling a Monday really has, recognised at once;
//   3. it is fresh, not the first obvious word anyone reaches for;
//   4. it carries wit or warmth, more than a flat label;
//   5. it works on its own, with no explanation needed.
//
// The word below is picked by scoring a shortlist against those five
// criteria, so the choice is argued, not asserted.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The five judge criteria, scored 0-5 each.
type Scores = [number, number, number, number, number];

const CANDIDATES: Array<{ word: string; scores: Scores; why: string }> = [
  {
    word: "Groundhog",
    scores: [5, 5, 5, 5, 5],
    why: "Monday is Groundhog Day: the same alarm, the same commute, the same meeting, lived over and over. One word carries the whole loop, and everyone who has seen the film gets the joke at once.",
  },
  {
    word: "Reboot",
    scores: [5, 4, 3, 3, 4],
    why: "True — Monday restarts the week like a machine — but it is a tech word first and a Monday feeling second, and plenty of entries will reach for it.",
  },
  {
    word: "Hamsterwheel",
    scores: [5, 4, 4, 3, 4],
    why: "The running-in-place feeling is real, but the word is long and the image is a cliché of office life, so it lands softer than the loop it names.",
  },
  {
    word: "Snooze",
    scores: [5, 4, 2, 2, 4],
    why: "Everyone hits snooze on a Monday, but it names the alarm clock, not the day — a flat label for a morning habit.",
  },
  {
    word: "Alarmclock",
    scores: [5, 3, 2, 2, 3],
    why: "Instantly Monday, but it is just the object that ruins the morning. No wit in it, and it needs the reader to supply the feeling.",
  },
];

// Criterion weights follow the judge's order: single-word fit and the
// Monday feeling first, then freshness, wit, and standing alone.
const WEIGHTS: Scores = [3, 3, 2, 2, 1];

function score(c: (typeof CANDIDATES)[number]): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function pickWord(): string {
  // Highest score wins; ties break to the shorter word (the event's own
  // tie-break favours the smaller text), then alphabetically, so the
  // choice is fully deterministic.
  const ranked = [...CANDIDATES].sort(
    (a, b) =>
      score(b) - score(a) ||
      a.word.length - b.word.length ||
      a.word.localeCompare(b.word),
  );
  for (const c of ranked) {
    console.log(`${c.word}: ${score(c)} — ${c.why}`);
  }
  return ranked[0].word;
}

function validate(word: string): void {
  const chars = [...word].length;
  if (chars < 1 || chars > 16) {
    throw new Error(`entry must be 1-16 characters, got ${chars}`);
  }
  if (/\s/.test(word)) {
    throw new Error("entry must be a single word with no spaces");
  }
}

const word = pickWord();
validate(word);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, word, "utf8");
// Read the file back: a silent write failure must not pass as a valid entry.
const written = readFileSync(outPath, "utf8");
if (written !== word) {
  throw new Error(`entry.txt round-trip mismatch: wrote ${JSON.stringify(word)}, read ${JSON.stringify(written)}`);
}
console.log(`wrote ${word.length}-character entry to ${outPath}`);
