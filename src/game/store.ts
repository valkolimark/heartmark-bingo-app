import { create } from "zustand";
import { blip, chimeBingo, setMuted } from "./audio";
import {
  DEFAULT_FRAME,
  DEFAULT_FX,
  DEFAULT_STAMP,
  LEVELS,
  PATTERN_BONUS,
  XP_BINGO,
  XP_MARK,
  XP_PLACE,
  levelIndex,
  ownedSets,
} from "./levels";
import { blankMarks, buildCells, hasWin, makeCode, randId, randSeed } from "./logic";
import { emitNet } from "./net";
import type { RoomAction } from "./net";
import { loadPeerId, loadSave, persist } from "./save";
import { themeById } from "./themes";
import type { LocalRound, PartySnap, PatternId, Profile, Screen, SlimPeer, ThemeId, Toast } from "./types";

type State = {
  hydrated: boolean;
  selfId: string;
  profile: Profile;
  screen: Screen;
  wantMirror: boolean;
  roomCode: string | null;
  amHost: boolean;
  party: PartySnap | null;
  local: LocalRound | null;
  peers: SlimPeer[];
  roomLive: boolean;
  bingoOpen: boolean;
  toast: Toast;
  paidPlaceRound: string | null;
  confirmLeave: boolean;
};

type Actions = {
  hydrate: () => void;
  setName: (name: string) => void;
  setTheme: (id: ThemeId) => void;
  setPattern: (id: PatternId) => void;
  setMirror: (mirror: boolean) => void;
  toggleSound: () => void;
  equip: (kind: "stamp" | "frame" | "fx", id: string) => void;
  go: (screen: Screen) => void;
  dismissToast: () => void;
  dismissBingo: () => void;
  setConfirmLeave: (open: boolean) => void;
  startSolo: () => void;
  createRoom: () => void;
  joinRoom: (code: string) => void;
  leave: () => void;
  request: (action: RoomAction) => void;
  toggle: (index: number) => void;
  callBingo: () => void;
  setPeers: (peers: SlimPeer[]) => void;
  setRoomLive: (live: boolean) => void;
  ingestState: (snap: PartySnap) => void;
  ingestProgress: (from: string, roundId: string, count: number) => void;
  ingestClaim: (from: string, roundId: string) => void;
  ingestRequest: (action: RoomAction) => void;
};

function freshLocal(
  snap: Pick<PartySnap, "roundId" | "themeId" | "pattern" | "seed" | "mirror">,
  playerKey: string,
): LocalRound {
  return {
    roundId: snap.roundId,
    themeId: snap.themeId,
    pattern: snap.pattern,
    seed: snap.seed,
    mirror: snap.mirror,
    playerKey,
    startedAt: Date.now(),
    marks: blankMarks(),
    paid: blankMarks(),
    called: false,
  };
}

function screenFor(phase: PartySnap["phase"]): Screen {
  if (phase === "lobby") return "lobby";
  if (phase === "podium") return "podium";
  return "play";
}

function maybeToast(before: number, xp: number, prev: Toast): Toast {
  const after = levelIndex(xp);
  if (after <= before) return prev;
  const lvl = LEVELS[after]!;
  return {
    title: lvl.title,
    detail: lvl.reward ? `Unlocked ${lvl.reward.name}` : "A new level",
  };
}

export const useGame = create<State & Actions>((set, get) => ({
  hydrated: false,
  selfId: "",
  profile: {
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
  },
  screen: "home",
  wantMirror: false,
  roomCode: null,
  amHost: false,
  party: null,
  local: null,
  peers: [],
  roomLive: false,
  bingoOpen: false,
  toast: null,
  paidPlaceRound: null,
  confirmLeave: false,

  hydrate: () => {
    if (get().hydrated) return;
    const profile = loadSave();
    setMuted(!profile.sound);
    set({ profile, selfId: loadPeerId(), hydrated: true });
  },

  setName: (name) => {
    const profile = { ...get().profile, name: name.replace(/\s+/g, " ").slice(0, 18) };
    set({ profile });
    persist(profile);
  },

  setTheme: (id) => {
    const s = get();
    const profile = { ...s.profile, themeId: id };
    const party =
      s.amHost && s.party && s.party.phase === "lobby" ? { ...s.party, themeId: id } : s.party;
    set({ profile, party });
    persist(profile);
  },

  setPattern: (id) => {
    const s = get();
    const profile = { ...s.profile, pattern: id };
    const party =
      s.amHost && s.party && s.party.phase === "lobby" ? { ...s.party, pattern: id } : s.party;
    set({ profile, party });
    persist(profile);
  },

  setMirror: (mirror) => {
    const s = get();
    const party =
      s.amHost && s.party && s.party.phase === "lobby" ? { ...s.party, mirror } : s.party;
    set({ wantMirror: mirror, party });
  },

  toggleSound: () => {
    const profile = { ...get().profile, sound: !get().profile.sound };
    setMuted(!profile.sound);
    set({ profile });
    persist(profile);
  },

  equip: (kind, id) => {
    const profile = get().profile;
    const owned = ownedSets(profile.xp);
    const list = kind === "stamp" ? owned.stamps : kind === "frame" ? owned.frames : owned.fx;
    if (!list.includes(id)) return;
    const next = { ...profile };
    if (kind === "stamp") next.stamp = id;
    else if (kind === "frame") next.frame = id;
    else next.fx = id;
    set({ profile: next });
    persist(next);
  },

  go: (screen) => set({ screen }),

  dismissToast: () => set({ toast: null }),

  dismissBingo: () => set({ bingoOpen: false }),

  setConfirmLeave: (open) => set({ confirmLeave: open }),

  startSolo: () => {
    const s = get();
    const roundId = randId();
    const seed = randSeed();
    set({
      roomCode: null,
      amHost: true,
      party: null,
      peers: [],
      roomLive: false,
      bingoOpen: false,
      confirmLeave: false,
      paidPlaceRound: null,
      screen: "play",
      local: freshLocal(
        {
          roundId,
          themeId: s.profile.themeId,
          pattern: s.profile.pattern,
          seed,
          mirror: false,
        },
        "solo",
      ),
    });
  },

  createRoom: () => {
    const s = get();
    const party: PartySnap = {
      hostId: s.selfId,
      phase: "lobby",
      themeId: s.profile.themeId,
      pattern: s.profile.pattern,
      seed: 1,
      mirror: s.wantMirror,
      roundId: "lobby",
      order: [],
      marks: {},
    };
    set({
      roomCode: makeCode(),
      amHost: true,
      party,
      local: null,
      peers: [],
      roomLive: false,
      bingoOpen: false,
      confirmLeave: false,
      screen: "lobby",
    });
  },

  joinRoom: (code) => {
    const clean = code.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
    if (clean.length !== 4) return;
    set({
      roomCode: clean,
      amHost: false,
      party: null,
      local: null,
      peers: [],
      roomLive: false,
      bingoOpen: false,
      confirmLeave: false,
      screen: "lobby",
    });
  },

  leave: () => {
    set({
      screen: "home",
      roomCode: null,
      amHost: false,
      party: null,
      local: null,
      peers: [],
      roomLive: false,
      bingoOpen: false,
      confirmLeave: false,
    });
  },

  request: (action) => {
    const s = get();
    if (s.amHost || !s.party) {
      get().ingestRequest(action);
      return;
    }
    emitNet({ t: "request", action });
  },

  toggle: (index) => {
    const s = get();
    const local = s.local;
    if (!local || local.called || index === 12 || index < 0 || index > 24) return;
    const marks = local.marks.slice();
    const paid = local.paid.slice();
    marks[index] = !marks[index];
    let profile = s.profile;
    let toast = s.toast;
    if (marks[index] && !paid[index]) {
      paid[index] = true;
      const before = levelIndex(profile.xp);
      const xp = profile.xp + XP_MARK;
      profile = { ...profile, xp };
      toast = maybeToast(before, xp, toast);
      blip();
    }
    const count = marks.filter(Boolean).length;
    let party = s.party;
    if (party && s.amHost) {
      party = { ...party, marks: { ...party.marks, [s.selfId]: count } };
    }
    set({ local: { ...local, marks, paid }, profile, toast, party });
    if (profile !== s.profile) persist(profile);
    if (s.party && !s.amHost) emitNet({ t: "progress", roundId: local.roundId, count });
  },

  callBingo: () => {
    const s = get();
    const local = s.local;
    if (!local || local.called) return;
    const theme = themeById(local.themeId);
    if (!theme) return;
    const cells = buildCells(theme.tropes, local.seed, local.playerKey, local.mirror);
    if (!hasWin(local.marks, local.pattern) || cells.length !== 25) return;

    let profile = { ...s.profile };
    const before = levelIndex(profile.xp);
    profile.xp += XP_BINGO + PATTERN_BONUS[local.pattern];
    profile.bingos += 1;
    profile.rounds += 1;

    let party = s.party;
    let paidPlaceRound = s.paidPlaceRound;
    let screen: Screen = "play";

    if (!party) {
      profile.xp += XP_PLACE[1] ?? 0;
      profile.wins += 1;
    } else if (s.amHost && paidPlaceRound !== local.roundId) {
      if (!party.order.includes(s.selfId) && party.order.length < 3 && party.phase !== "podium") {
        const order = [...party.order, s.selfId];
        const place = order.length;
        profile.xp += XP_PLACE[place] ?? 0;
        if (place === 1) profile.wins += 1;
        paidPlaceRound = local.roundId;
        const phase = order.length >= 3 ? "podium" : "placing";
        party = { ...party, order, phase };
        if (phase === "podium") screen = "podium";
      }
    }

    set({
      local: { ...local, called: true },
      profile,
      party,
      paidPlaceRound,
      bingoOpen: screen !== "podium",
      toast: maybeToast(before, profile.xp, null),
      screen,
    });
    persist(profile);
    chimeBingo();
    if (s.party && !s.amHost) emitNet({ t: "claim", roundId: local.roundId });
  },

  setPeers: (peers) => set({ peers }),

  setRoomLive: (live) => set({ roomLive: live }),

  ingestState: (snap) => {
    const s = get();
    if (s.amHost) return;
    const roundChanged = !s.local || s.local.roundId !== snap.roundId || s.local.seed !== snap.seed;
    let local = s.local;
    if (snap.phase === "lobby") local = null;
    else if (roundChanged || !local) {
      local = freshLocal(snap, snap.mirror ? "all" : s.selfId || "guest");
    }

    let profile = s.profile;
    let paidPlaceRound = s.paidPlaceRound;
    let toast = s.toast;
    if (
      local &&
      snap.order.includes(s.selfId) &&
      paidPlaceRound !== snap.roundId
    ) {
      const place = snap.order.indexOf(s.selfId) + 1;
      const before = levelIndex(profile.xp);
      profile = {
        ...profile,
        xp: profile.xp + (XP_PLACE[place] ?? 0),
        wins: profile.wins + (place === 1 ? 1 : 0),
      };
      paidPlaceRound = snap.roundId;
      toast = maybeToast(before, profile.xp, toast);
    }

    set({
      party: snap,
      local,
      screen: screenFor(snap.phase),
      profile,
      paidPlaceRound,
      toast,
      bingoOpen: roundChanged ? false : s.bingoOpen && snap.phase !== "podium",
    });
    if (profile !== s.profile) persist(profile);
  },

  ingestProgress: (from, roundId, count) => {
    const s = get();
    const party = s.party;
    if (!s.amHost || !party || party.roundId !== roundId) return;
    if (party.marks[from] === count) return;
    set({ party: { ...party, marks: { ...party.marks, [from]: count } } });
  },

  ingestClaim: (from, roundId) => {
    const s = get();
    const party = s.party;
    if (!s.amHost || !party || party.roundId !== roundId) return;
    if (party.phase === "lobby" || party.phase === "podium") return;
    if (party.order.includes(from) || party.order.length >= 3) return;
    const order = [...party.order, from];
    const phase = order.length >= 3 ? "podium" : "placing";
    set({
      party: { ...party, order, phase },
      screen: phase === "podium" ? "podium" : s.screen,
      bingoOpen: phase === "podium" ? false : s.bingoOpen,
    });
  },

  ingestRequest: (action) => {
    const s = get();
    if (s.party && !s.amHost) return;

    if (action === "lobby") {
      if (s.party && s.amHost) {
        set({
          party: { ...s.party, phase: "lobby", order: [], marks: {}, roundId: "lobby" },
          local: null,
          screen: "lobby",
          bingoOpen: false,
        });
      } else {
        set({ screen: "setup", local: null, bingoOpen: false });
      }
      return;
    }

    if (action === "podium") {
      if (s.party && s.amHost) {
        if (s.party.order.length === 0 && !s.local?.called) return;
        set({
          party: { ...s.party, phase: "podium" },
          screen: "podium",
          bingoOpen: false,
        });
      } else if (s.local?.called) {
        set({ screen: "podium", bingoOpen: false });
      }
      return;
    }

    const themeId = s.party?.themeId ?? s.profile.themeId;
    const pattern = s.party?.pattern ?? s.profile.pattern;
    const mirror = s.party?.mirror ?? false;
    const roundId = randId();
    const seed = randSeed();
    const playerKey = s.party ? (mirror ? "all" : s.selfId) : "solo";
    const local = freshLocal({ roundId, themeId, pattern, seed, mirror }, playerKey);
    if (s.party && s.amHost) {
      const party: PartySnap = {
        ...s.party,
        phase: "playing",
        themeId,
        pattern,
        mirror,
        seed,
        roundId,
        order: [],
        marks: {},
      };
      set({
        party,
        local,
        screen: "play",
        bingoOpen: false,
        paidPlaceRound: null,
      });
      return;
    }
    set({
      local,
      screen: "play",
      bingoOpen: false,
      paidPlaceRound: null,
      party: null,
    });
  },
}));
