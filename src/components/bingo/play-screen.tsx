import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { PATTERN_BONUS, XP_BINGO, XP_PLACE } from "@/game/levels";
import { awayCount, bestCells, buildCells, clock, hasWin, ordinal, patternMeta } from "@/game/logic";
import { useGame } from "@/game/store";
import { artSrc, themeById } from "@/game/themes";
import { Button } from "@/components/ui/button";
import { BingoCard } from "./card";

export function PlayScreen() {
  const local = useGame((s) => s.local);
  const party = useGame((s) => s.party);
  const profile = useGame((s) => s.profile);
  const selfId = useGame((s) => s.selfId);
  const peers = useGame((s) => s.peers);
  const amHost = useGame((s) => s.amHost);
  const bingoOpen = useGame((s) => s.bingoOpen);
  const toast = useGame((s) => s.toast);
  const toggle = useGame((s) => s.toggle);
  const callBingo = useGame((s) => s.callBingo);
  const request = useGame((s) => s.request);
  const dismissBingo = useGame((s) => s.dismissBingo);
  const confirmLeave = useGame((s) => s.confirmLeave);
  const setConfirmLeave = useGame((s) => s.setConfirmLeave);
  const leave = useGame((s) => s.leave);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!local) {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream px-6">
        <Button onClick={leave}>Back home</Button>
      </main>
    );
  }

  const theme = themeById(local.themeId);
  if (!theme) return null;
  const cells = buildCells(theme.tropes, local.seed, local.playerKey, local.mirror);
  const away = awayCount(local.marks, local.pattern);
  const ready = hasWin(local.marks, local.pattern);
  const hot = away > 0 && away <= 2 ? bestCells(local.marks, local.pattern) : [];
  const meta = patternMeta(local.pattern);
  const place = !party ? (local.called ? 1 : 0) : Math.max(0, party.order.indexOf(selfId) + 1);
  const leaderId = party?.order[0];
  const leader =
    leaderId === selfId
      ? profile.name.trim() || "You"
      : peers.find((peer) => peer.id === leaderId)?.name || "Someone";
  const roster = party
    ? [
        { id: selfId, name: profile.name.trim() || "You" },
        ...peers.filter((peer) => peer.id !== selfId).map((peer) => ({ id: peer.id, name: peer.name || "Guest" })),
      ]
    : [];
  const gain =
    XP_BINGO +
    PATTERN_BONUS[local.pattern] +
    (place > 0 ? (XP_PLACE[place] ?? 0) : 0);
  const hostMissing =
    !!party && !amHost && !peers.some((peer) => peer.id === party.hostId) && peers.length === 0;

  return (
    <main data-theme={theme.id} className="mx-auto flex min-h-dvh max-w-lg flex-col bg-accent-soft">
      <header className="top-safe flex items-center gap-3 px-4">
        <button
          type="button"
          onClick={() => setConfirmLeave(true)}
          className="flex size-11 items-center justify-center rounded-full bg-paper text-ink"
          aria-label="Leave card"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl italic leading-none">{theme.name}</h1>
          <p className="text-xs font-extrabold tracking-widest text-muted">{meta.label.toUpperCase()}</p>
        </div>
        <p className="flex items-center gap-1 rounded-full bg-paper px-3 py-2 text-sm font-extrabold tabular-nums">
          <Timer className="size-4" aria-hidden="true" />
          {clock(now - local.startedAt)}
        </p>
      </header>

      {roster.length > 1 ? (
        <div className="rail mt-3 flex gap-2 overflow-x-auto px-4">
          {roster.map((person) => {
            const rank = party ? party.order.indexOf(person.id) + 1 : 0;
            const count =
              person.id === selfId ? local.marks.filter(Boolean).length : (party?.marks[person.id] ?? 0);
            return (
              <div key={person.id} className="shrink-0 rounded-2xl border-2 border-ink bg-paper px-3 py-2">
                <p className="max-w-32 truncate text-xs font-extrabold">
                  {rank > 0 ? `${ordinal(rank)} · ` : ""}
                  {person.name}
                </p>
                <p className="text-xs tabular-nums text-muted">{count}/24</p>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="px-4 pt-3">
        <BingoCard
          cells={cells}
          marks={local.marks}
          locked={local.called}
          hot={hot}
          frame={profile.frame}
          stamp={profile.stamp}
          onToggle={toggle}
        />
        <p className="mt-3 text-center text-sm font-extrabold" aria-live="polite">
          {local.called
            ? place > 0
              ? `${ordinal(place)} place is yours`
              : "Bingo called"
            : away === 0
              ? "That's a bingo"
              : away === 1
                ? "1 square away"
                : `${away} squares away`}
        </p>
        <p className="text-center text-xs text-muted">Tap a square when it happens on screen.</p>
      </div>

      {party?.phase === "placing" ? (
        <div className="mx-4 mt-3 rounded-2xl bg-ink px-4 py-3 text-cream">
          <p className="font-display text-xl italic">{leader} has 1st</p>
          <p className="text-sm text-pretty text-cream/85">
            Keep marking for {party.order.length === 1 ? "2nd and 3rd" : "3rd"}, or deal a fresh card.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button tone="paper" onClick={() => request("new-round")}>
              New card
            </Button>
            <Button tone="paper" onClick={() => request("podium")}>
              End round
            </Button>
          </div>
        </div>
      ) : null}

      {hostMissing ? (
        <p className="mx-4 mt-3 text-center text-sm text-pretty text-muted">
          The host dropped. Your card still works — a new round needs them back.
        </p>
      ) : null}

      <div className="dock sticky bottom-0 mt-auto bg-accent-soft/95 px-4 pt-3 backdrop-blur">
        <Button
          wide
          size="lg"
          className={ready && !local.called ? "bingo-ready" : undefined}
          disabled={!ready || local.called}
          onClick={callBingo}
        >
          {local.called ? "Bingo called" : "Call bingo"}
        </Button>
        {!party || amHost ? (
          <button
            type="button"
            onClick={() => request("new-round")}
            className="mt-2 h-10 w-full text-sm font-extrabold text-ink"
          >
            Deal a new card
          </button>
        ) : null}
      </div>

      <Dialog.Root open={bingoOpen} onOpenChange={(open) => !open && dismissBingo()}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/55" />
          <Dialog.Content
            data-theme={theme.id}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-paper p-4 outline-none"
          >
            <img src="/art/win.jpg" alt="" className="h-36 w-full rounded-2xl object-cover" />
            <Dialog.Title className="mt-3 font-display text-4xl italic leading-none">Bingo!</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-pretty text-muted">
              {place > 0 ? `You're in ${ordinal(place)} on ${theme.name}.` : "The room is confirming your place."}{" "}
              +{gain} XP.
              {toast ? ` Level up — ${toast.title}. ${toast.detail}.` : ""}
            </Dialog.Description>
            <div className="mt-4 grid gap-2">
              {party && party.order.length < 3 ? (
                <Button wide onClick={dismissBingo}>
                  Let them finish
                </Button>
              ) : null}
              <Button wide tone={party && party.order.length < 3 ? "paper" : "primary"} onClick={() => request("new-round")}>
                Deal a new card
              </Button>
              <Button wide tone="ghost" onClick={() => request("podium")}>
                See the podium
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={confirmLeave} onOpenChange={setConfirmLeave}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/55" />
          <Dialog.Content className="fixed inset-x-4 top-1/3 z-50 mx-auto max-w-sm rounded-3xl bg-paper p-5 outline-none">
            <Dialog.Title className="font-display text-3xl italic">Leave this card?</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-muted">
              Marks on this round won't come back.
            </Dialog.Description>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button tone="paper" onClick={() => setConfirmLeave(false)}>
                Stay
              </Button>
              <Button tone="ink" onClick={leave}>
                Leave
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
