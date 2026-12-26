import { isPatternId } from "./logic";
import { isThemeId } from "./themes";
import type { PartyPhase, PartySnap, PatternId, ThemeId } from "./types";

export type RoomAction = "new-round" | "podium" | "lobby";

export type NetMsg =
  | { t: "state"; snap: PartySnap }
  | { t: "progress"; roundId: string; count: number }
  | { t: "claim"; roundId: string }
  | { t: "request"; action: RoomAction }
  | { t: "hello" };

type Listener = (msg: NetMsg) => void;
let listener: Listener | null = null;

export function setNetListener(fn: Listener | null) {
  listener = fn;
}

export function emitNet(msg: NetMsg) {
  listener?.(msg);
}

function isPhase(v: unknown): v is PartyPhase {
  return v === "lobby" || v === "playing" || v === "placing" || v === "podium";
}

export function sanitizeSnap(raw: PartySnap): PartySnap {
  const marks: Record<string, number> = {};
  if (raw.marks && typeof raw.marks === "object") {
    for (const [k, v] of Object.entries(raw.marks)) {
      if (typeof v === "number" && v >= 0 && v <= 24) marks[k.slice(0, 32)] = Math.floor(v);
    }
  }
  const themeId: ThemeId = isThemeId(raw.themeId) ? raw.themeId : "christmas";
  const pattern: PatternId = isPatternId(raw.pattern) ? raw.pattern : "line";
  return {
    hostId: String(raw.hostId).slice(0, 64),
    phase: isPhase(raw.phase) ? raw.phase : "lobby",
    themeId,
    pattern,
    seed: raw.seed >>> 0,
    mirror: !!raw.mirror,
    roundId: String(raw.roundId).slice(0, 32),
    order: (Array.isArray(raw.order) ? raw.order : []).filter((x) => typeof x === "string").slice(0, 3),
    marks,
  };
}

export function parseNet(data: unknown): NetMsg | null {
  if (!data || typeof data !== "object") return null;
  const m = data as { t?: unknown; snap?: PartySnap; roundId?: unknown; count?: unknown; action?: unknown };
  if (m.t === "hello") return { t: "hello" };
  if (m.t === "state" && m.snap && typeof m.snap === "object" && typeof m.snap.hostId === "string") {
    return { t: "state", snap: sanitizeSnap(m.snap) };
  }
  if (m.t === "progress" && typeof m.roundId === "string" && typeof m.count === "number") {
    return { t: "progress", roundId: m.roundId.slice(0, 32), count: Math.max(0, Math.min(24, Math.floor(m.count))) };
  }
  if (m.t === "claim" && typeof m.roundId === "string") return { t: "claim", roundId: m.roundId.slice(0, 32) };
  if (m.t === "request" && (m.action === "new-round" || m.action === "podium" || m.action === "lobby")) {
    return { t: "request", action: m.action };
  }
  return null;
}
