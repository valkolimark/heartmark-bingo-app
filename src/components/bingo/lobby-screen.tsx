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
        <button
          type="button"
          onClick={leave}
          className="flex size-11 items-center justify-center rounded-full bg-paper text-ink"
          aria-label="Leave room"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-widest text-muted">ROOM</p>
          <h1 className="truncate font-display text-2xl italic">{theme.name}</h1>
        </div>
      </div>
      <p className="px-4 pt-4 text-sm">Room code: {code}. Connected phones: {connected}. Direct: {direct ? "yes" : "no"}. Failed: {failed ? "yes" : "no"}. Live: {roomLive ? "yes" : "no"}. Pattern: {pattern}. Mirror: {mirror ? "yes" : "no"}. Host: {amHost ? "yes" : "no"}. Roster {roster.length}. Share {copied ? "copied" : "ready"}.</p>
      <Button onClick={() => void share()}>{copied ? <Copy className="size-4" /> : <Share2 className="size-4" />} Share</Button>
      <Art src={artSrc(theme.id)} alt="" />
      {amHost ? THEMES.map((item) => (
        <button key={item.id} type="button" onClick={() => setTheme(item.id)}>{item.name}</button>
      )) : null}
      {amHost ? PATTERNS.map((item) => (
        <button key={item.id} type="button" onClick={() => setPattern(item.id)}>{item.label}</button>
      )) : null}
      <button type="button" onClick={() => setMirror(!mirror)}>Toggle same card</button>
      <button type="button" onClick={() => request("new-round")}>Deal</button>
    </main>
  );
}
