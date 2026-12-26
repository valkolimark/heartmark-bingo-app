import { DEFAULT_FRAME, DEFAULT_FX, DEFAULT_STAMP, ownedSets } from "./levels";
import { isPatternId } from "./logic";
import { isThemeId } from "./themes";
import type { Profile } from "./types";

const KEY = "heartmark-save-v1";

const NAMES = ["Cocoa", "Holly", "Maple", "Clove", "Cedar", "Comet", "Wren", "Ivy", "Plum", "Noel", "Berry", "Frost"];

export function cozyName() {
  const buf = new Uint8Array(2);
  crypto.getRandomValues(buf);
  const name = NAMES[buf[0]! % NAMES.length]!;
  const n = (buf[1]! % 8) + 2;
  return `${name} ${n}`;
}

export function initialProfile(): Profile {
  return {
    version: 1,
    name: "",
    xp: 0,
    stamp: DEFAULT_STAMP,
    frame: DEFAULT_FRAME,
    fx: DEFAULT_FX,
    sound: true,
    rounds: 0,
    bingos: 0,
    wins: 0,
    themeId: "christmas",
    pattern: "line",
  };
}

function sanitize(raw: unknown): Profile {
  const base = initialProfile();
  if (!raw || typeof raw !== "object") return { ...base, name: cozyName() };
  const r = raw as Partial<Profile>;
  const xp = typeof r.xp === "number" && r.xp >= 0 && r.xp < 1_000_000 ? Math.floor(r.xp) : 0;
  const owned = ownedSets(xp);
  const themeId = typeof r.themeId === "string" && isThemeId(r.themeId) ? r.themeId : "christmas";
  const pattern = typeof r.pattern === "string" && isPatternId(r.pattern) ? r.pattern : "line";
  const name = typeof r.name === "string" ? r.name.replace(/\s+/g, " ").trim().slice(0, 18) : "";
  return {
    version: 1,
    name: name || cozyName(),
    xp,
    stamp: typeof r.stamp === "string" && owned.stamps.includes(r.stamp) ? r.stamp : DEFAULT_STAMP,
    frame: typeof r.frame === "string" && owned.frames.includes(r.frame) ? r.frame : DEFAULT_FRAME,
    fx: typeof r.fx === "string" && owned.fx.includes(r.fx) ? r.fx : DEFAULT_FX,
    sound: r.sound !== false,
    rounds: typeof r.rounds === "number" ? Math.max(0, Math.floor(r.rounds)) : 0,
    bingos: typeof r.bingos === "number" ? Math.max(0, Math.floor(r.bingos)) : 0,
    wins: typeof r.wins === "number" ? Math.max(0, Math.floor(r.wins)) : 0,
    themeId,
    pattern,
  };
}

export function loadSave(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...initialProfile(), name: cozyName() };
    return sanitize(JSON.parse(raw));
  } catch {
    return { ...initialProfile(), name: cozyName() };
  }
}

export function persist(profile: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...profile, version: 1 }));
  } catch {
    // Private mode and full disks should not crash a movie night.
  }
}

export function loadPeerId() {
  const key = "heartmark-peer";
  try {
    const existing = sessionStorage.getItem(key);
    if (existing && /^[A-Za-z0-9_-]{4,32}$/.test(existing)) return existing;
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
    sessionStorage.setItem(key, id);
    return id;
  } catch {
    return `p${Math.random().toString(36).slice(2, 10)}`;
  }
}
