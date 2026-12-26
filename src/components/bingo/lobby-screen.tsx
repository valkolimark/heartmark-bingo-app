import { ArrowLeft, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { PATTERNS } from "@/game/logic";
import { useGame } from "@/game/store";
import { artSrc, THEMES, themeById } from "@/game/themes";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Art } from "./art";

const TILES = ["bg-cranberry text-cream", "bg-pine text-cream", "bg-gold text-ink", "bg-cranberry-deep text-cream"];

export function LobbyScreen() {
  const profile = useGame((s) => s.profile);
  const party = useGame((s) => s.party);
  const amHost = useGame((s) => s.amHost);
  const code = useGame((s) => s.roomCode) ?? "";
  const peers = useGame((s) => s.peers);
  const selfId = useGame((s) => s.selfId);
  const roomLive = useGame((s) => s.roomLive);
  const setTheme = useGame((s) => s.setTheme);
  const setPattern = useGame((s) => s.setPattern);
  const setMirror = useGame((s) => s.setMirror);
  const request = useGame((s) => s.request);
  const leave = useGame((s) => s.leave);
  const [copied, setCopied] = useState(false);

  const theme = themeById(party?.themeId ?? profile.themeId) ?? THEMES[0]!;
  const pattern = party?.pattern ?? profile.pattern;
  const mirror = party?.mirror ?? false;
  const roster = [
    { id: selfId, name: profile.name.trim() || "You", connectionState: "connected", candidateType: null },
    ...peers.filter((peer) => peer.id !== selfId),
  ];
  const direct = peers.some((peer) => peer.connectionState === "connected" && peer.candidateType === "host");
  const failed = peers.some((peer) => peer.connectionState === "failed");
  const connected = peers.filter((peer) => peer.connectionState === "connected").length;

  async function share() {
    const text = `Join my Heartmark Bingo room: ${code}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Heartmark Bingo", text });
        return;
      }
    } catch {
      // User dismissed share, or it isn't available.
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main data-theme={theme.id} className="mx-auto min-h-dvh max-w-lg bg-accent-soft pb-8">
      <div className="top-safe flex items-center gap-3 px-4">
        <button type="button" onClick={leave} className="flex size-11 items-center justify-center rounded-full bg-paper text-ink" aria-label="Leave room">
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-widest text-muted">ROOM</p>
          <h1 className="truncate font-display text-2xl italic">{theme.name}</h1>
        </div>
      </div>

      <div className="mx-4 mt-4 overflow-hidden rounded-3xl border-2 border-ink bg-paper">
        <Art src={artSrc(theme.id)} alt="" className="h-32 w-full object-cover" />
        <div className="p-4">
          <p className="text-center text-xs font-extrabold tracking-widest text-muted">READ IT OUT LOUD</p>
          <div className="mt-3 flex justify-center gap-2">
            {code.split("").map((letter, index) => (
              <span key={`${letter}-${index}`} className={cn("flex size-14 items-center justify-center rounded-2xl font-display text-3xl italic", TILES[index] ?? TILES[0])}>{letter}</span>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button wide tone="paper" onClick={() => void share()}>
              {copied ? <Copy className="size-4" /> : <Share2 className="size-4" />}
              {copied ? "Copied" : "Share code"}
            </Button>
          </div>
          <p className="mt-3 text-center text-sm text-pretty text-muted">
            {!roomLive ? "Opening the room\u2026" : direct ? "Direct connection \u2014 you're on the same network." : failed ? "A phone couldn't connect. Same Wi-Fi works best, then try a new code." : connected > 0 ? `Connected to ${connected}.` : "Same Wi-Fi is the surest way. Cellular can block the link."}
          </p>
        </div>
      </div>

      {amHost ? (
        <>
          <h2 className="mt-6 px-4 font-display text-2xl italic">Holiday</h2>
          <div className="rail mt-3 flex gap-2 overflow-x-auto px-4">
            {THEMES.map((item) => (
              <button key={item.id} type="button" data-theme={item.id} aria-pressed={item.id === theme.id} onClick={() => setTheme(item.id)} className={cn("w-28 shrink-0 overflow-hidden rounded-2xl border-2 bg-paper text-left", item.id === theme.id ? "border-accent ring-2 ring-accent" : "border-ink")}>
                <Art src={artSrc(item.id)} alt="" className="h-16 w-full object-cover" />
                <span className="block px-2 py-2 text-xs font-extrabold leading-tight">{item.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 px-4">
            {PATTERNS.map((item) => {
              const on = pattern === item.id;
              return (
                <button key={item.id} type="button" aria-pressed={on} onClick={() => setPattern(item.id)} className={cn("rounded-2xl border-2 px-3 py-3 text-left text-sm font-extrabold", on ? "border-ink bg-ink text-cream" : "border-ink bg-paper")}>{item.label}</button>
              );
            })}
          </div>
          <div className="mx-4 mt-3 grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={!mirror} onClick={() => setMirror(false)} className={cn("rounded-2xl border-2 px-3 py-3 text-left text-sm", !mirror ? "border-ink bg-ink text-cream" : "border-ink bg-paper")}>
              <span className="block font-extrabold">Unique cards</span>
              <span className={cn("text-xs", !mirror ? "text-cream/80" : "text-muted")}>Different races</span>
            </button>
            <button type="button" aria-pressed={mirror} onClick={() => setMirror(true)} className={cn("rounded-2xl border-2 px-3 py-3 text-left text-sm", mirror ? "border-ink bg-ink text-cream" : "border-ink bg-paper")}>
              <span className="block font-extrabold">Same card</span>
              <span className={cn("text-xs", mirror ? "text-cream/80" : "text-muted")}>Race the same tropes</span>
            </button>
          </div>
        </>
      ) : (
        <p className="mx-4 mt-5 text-sm text-pretty text-muted">
          {party ? `${theme.name} \u00b7 ${PATTERNS.find((item) => item.id === pattern)?.label}. Waiting for the host to deal.` : "Looking for the host\u2026 check the code if this stays empty."}
        </p>
      )}

      <h2 className="mt-6 px-4 font-display text-2xl italic">Phones</h2>
      <ul className="mx-4 mt-3 space-y-2">
        {roster.map((person) => (
          <li key={person.id} className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3">
            <span className="font-extrabold">{person.id === selfId ? `${person.name} (you)` : person.name || "Guest"}</span>
            <span className="flex items-center gap-2 text-xs font-extrabold tracking-widest text-muted">
              <span className={cn("size-2.5 rounded-full", person.connectionState === "connected" ? "bg-pine" : person.connectionState === "failed" ? "bg-cranberry" : "bg-gold")} aria-hidden="true" />
              {person.id === selfId ? "HERE" : person.connectionState === "connected" && person.candidateType === "host" ? "SAME WI-FI" : person.connectionState === "connected" ? "IN" : person.connectionState === "failed" ? "BLOCKED" : "JOINING"}
            </span>
          </li>
        ))}
      </ul>

      <div className="dock sticky bottom-0 mt-6 bg-accent-soft/95 px-4 pt-3 backdrop-blur">
        {amHost ? (
          <Button wide size="lg" onClick={() => request("new-round")}>Deal the cards</Button>
        ) : (
          <p className="pb-2 text-center text-sm font-extrabold">Waiting for the host to deal</p>
        )}
      </div>
    </main>
  );
}
