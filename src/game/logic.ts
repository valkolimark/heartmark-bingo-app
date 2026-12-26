import type { PatternId } from "./types";

export const LINES: number[][] = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

const POSTAGE: number[][] = (() => {
  const out: number[][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const i = r * 5 + c;
      out.push([i, i + 1, i + 5, i + 6]);
    }
  }
  return out;
})();

export const PATTERNS: { id: PatternId; label: string; hint: string }[] = [
  { id: "line", label: "Any line", hint: "Row, column, or diagonal" },
  { id: "corners", label: "Four corners", hint: "Just the four edges" },
  { id: "postage", label: "Tiny square", hint: "Any 2×2 block" },
  { id: "blackout", label: "Blackout", hint: "Every trope on the card" },
];

export function isPatternId(id: string): id is PatternId {
  return PATTERNS.some((p) => p.id === id);
}

export function patternMeta(id: PatternId) {
  return PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
}

function poolFor(pattern: PatternId): number[][] {
  if (pattern === "blackout") return [[...Array(25).keys()]];
  if (pattern === "corners") return [[0, 4, 20, 24]];
  if (pattern === "postage") return POSTAGE;
  return LINES;
}

function remain(marks: boolean[], cells: number[]) {
  return cells.filter((i) => i !== 12 && !marks[i]).length;
}

export function bestCells(marks: boolean[], pattern: PatternId): number[] {
  const pool = poolFor(pattern);
  let best = pool[0];
  let bestN = remain(marks, best);
  for (const cells of pool) {
    const n = remain(marks, cells);
    if (n < bestN) {
      best = cells;
      bestN = n;
    }
  }
  return best;
}

export function awayCount(marks: boolean[], pattern: PatternId) {
  return remain(marks, bestCells(marks, pattern));
}

export function hasWin(marks: boolean[], pattern: PatternId) {
  return awayCount(marks, pattern) === 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mixSeed(seed: number, key: string) {
  let h = seed >>> 0;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function shuffle<T>(list: readonly T[], rnd: () => number): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = a[i];
    a[i] = a[j]!;
    a[j] = tmp!;
  }
  return a;
}

export function buildCells(
  tropes: readonly string[],
  seed: number,
  playerKey: string,
  mirror: boolean,
): string[] {
  const pool = tropes.slice(0, 24);
  while (pool.length < 24) pool.push("Holiday magic");
  const rng = mulberry32(mirror ? seed >>> 0 : mixSeed(seed, playerKey || "solo"));
  const items = shuffle(pool, rng);
  return [...items.slice(0, 12), "Free", ...items.slice(12, 24)];
}

export function makeCode() {
  const c = "BCDFGHJKLMNPQRSTVWXYZ";
  const v = "AEIOU";
  const buf = new Uint8Array(4);
  crypto.getRandomValues(buf);
  const pick = (set: string, n: number) => set[n % set.length]!;
  return `${pick(c, buf[0]!)}${pick(v, buf[1]!)}${pick(c, buf[2]!)}${pick(v, buf[3]!)}`;
}

export function randSeed() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] || 1;
}

export function randId() {
  const buf = new Uint8Array(4);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function ordinal(n: number) {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}

export function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function blankMarks() {
  return Array.from({ length: 25 }, () => false);
}
