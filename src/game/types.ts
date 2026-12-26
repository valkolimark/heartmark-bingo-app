export type ThemeId =
  | "christmas"
  | "countdown"
  | "hanukkah"
  | "newyear"
  | "valentine"
  | "spring"
  | "summer"
  | "july"
  | "harvest"
  | "halloween"
  | "thanks"
  | "royal";

export type PatternId = "line" | "corners" | "postage" | "blackout";

export type Screen = "home" | "setup" | "lobby" | "play" | "podium" | "rewards";

export type PartyPhase = "lobby" | "playing" | "placing" | "podium";

export type PartySnap = {
  hostId: string;
  phase: PartyPhase;
  themeId: ThemeId;
  pattern: PatternId;
  seed: number;
  mirror: boolean;
  roundId: string;
  order: string[];
  marks: Record<string, number>;
};

export type Profile = {
  version: 1;
  name: string;
  xp: number;
  stamp: string;
  frame: string;
  fx: string;
  sound: boolean;
  rounds: number;
  bingos: number;
  wins: number;
  themeId: ThemeId;
  pattern: PatternId;
};

export type LocalRound = {
  roundId: string;
  themeId: ThemeId;
  pattern: PatternId;
  seed: number;
  mirror: boolean;
  playerKey: string;
  startedAt: number;
  marks: boolean[];
  paid: boolean[];
  called: boolean;
};

export type SlimPeer = {
  id: string;
  name: string;
  connectionState: string;
  candidateType: string | null;
  rttMs: number | null;
};

export type Toast = {
  title: string;
  detail: string;
} | null;

export type RewardKind = "stamp" | "frame" | "fx";

export type Reward = {
  id: string;
  kind: RewardKind;
  name: string;
};
