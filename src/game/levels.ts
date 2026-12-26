import type { Reward } from "./types";

export const XP_MARK = 5;
export const XP_BINGO = 40;
export const XP_PLACE: Record<number, number> = { 1: 25, 2: 15, 3: 10 };
export const PATTERN_BONUS = {
  line: 0,
  corners: 5,
  postage: 10,
  blackout: 30,
} as const;

export const DEFAULT_STAMP = "stamp-berry";
export const DEFAULT_FRAME = "frame-kraft";
export const DEFAULT_FX = "fx-confetti";

export type Level = {
  xp: number;
  title: string;
  reward: Reward | null;
};

export const LEVELS: Level[] = [
  { xp: 0, title: "Background Extra", reward: null },
  {
    xp: 80,
    title: "Town Regular",
    reward: { id: "stamp-gold", kind: "stamp", name: "Gold star daub" },
  },
  {
    xp: 180,
    title: "Bakery Regular",
    reward: { id: "frame-velvet", kind: "frame", name: "Velvet frame" },
  },
  {
    xp: 320,
    title: "Festival Hand",
    reward: { id: "stamp-heart", kind: "stamp", name: "Heart seal" },
  },
  {
    xp: 500,
    title: "Meet-Cute",
    reward: { id: "fx-spark", kind: "fx", name: "Spark burst" },
  },
  {
    xp: 750,
    title: "Love Interest",
    reward: { id: "stamp-lantern", kind: "stamp", name: "Lantern daub" },
  },
  {
    xp: 1050,
    title: "Innkeeper",
    reward: { id: "frame-gilt", kind: "frame", name: "Gilded frame" },
  },
  {
    xp: 1450,
    title: "Parade Marshal",
    reward: { id: "fx-snow", kind: "fx", name: "Snow flurry" },
  },
  {
    xp: 1900,
    title: "Royal Guest",
    reward: { id: "stamp-crown", kind: "stamp", name: "Crown seal" },
  },
  {
    xp: 2500,
    title: "Holiday Legend",
    reward: { id: "frame-royal", kind: "frame", name: "Royal frame" },
  },
];

export function levelIndex(xp: number) {
  let i = 0;
  for (let n = 0; n < LEVELS.length; n++) {
    if (xp >= LEVELS[n]!.xp) i = n;
  }
  return i;
}

export function levelProgress(xp: number) {
  const i = levelIndex(xp);
  const cur = LEVELS[i]!;
  const next = LEVELS[i + 1];
  if (!next) {
    return { index: i, level: i + 1, title: cur.title, into: 1, need: 0, nextTitle: null };
  }
  const span = next.xp - cur.xp;
  return {
    index: i,
    level: i + 1,
    title: cur.title,
    into: span === 0 ? 1 : (xp - cur.xp) / span,
    need: next.xp - xp,
    nextTitle: next.title,
  };
}

export function ownedSets(xp: number) {
  const stamps = [DEFAULT_STAMP];
  const frames = [DEFAULT_FRAME];
  const fx = [DEFAULT_FX];
  for (const lvl of LEVELS) {
    if (xp < lvl.xp || !lvl.reward) continue;
    if (lvl.reward.kind === "stamp") stamps.push(lvl.reward.id);
    if (lvl.reward.kind === "frame") frames.push(lvl.reward.id);
    if (lvl.reward.kind === "fx") fx.push(lvl.reward.id);
  }
  return { stamps, frames, fx };
}
