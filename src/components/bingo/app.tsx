import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { persist } from "@/game/save";
import { useGame } from "@/game/store";
import { ConfettiLayer } from "./confetti";
import { HomeScreen } from "./home-screen";
import { LobbyScreen } from "./lobby-screen";
import { PartyBridge } from "./party-bridge";
import { PlayScreen } from "./play-screen";
import { PodiumScreen } from "./podium-screen";
import { RewardsScreen } from "./rewards-screen";
import { SetupScreen } from "./setup-screen";

export function BingoApp() {
  const screen = useGame((s) => s.screen);
  const toast = useGame((s) => s.toast);
  const bingoOpen = useGame((s) => s.bingoOpen);
  const dismissToast = useGame((s) => s.dismissToast);

  useEffect(() => {
    const titles: Record<string, string> = {
      home: "Heartmark Bingo",
      setup: "Deal a card \u00b7 Heartmark Bingo",
      lobby: "Room \u00b7 Heartmark Bingo",
      play: "Your card \u00b7 Heartmark Bingo",
      podium: "Podium \u00b7 Heartmark Bingo",
      rewards: "Rewards \u00b7 Heartmark Bingo",
    };
    document.title = titles[screen] ?? "Heartmark Bingo";
  }, [screen]);

  useEffect(() => {
    const onDown = () => unlockAudio();
    window.addEventListener("pointerdown", onDown);
    const onHide = () => {
      if (document.visibilityState === "hidden") persist(useGame.getState().profile);
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  useEffect(() => {
    if (!toast || bingoOpen) return;
    const timer = window.setTimeout(() => dismissToast(), 4200);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast, bingoOpen]);

  return (
    <>
      <PartyBridge />
      <ConfettiLayer />
      {toast && !bingoOpen ? (
        <div className="top-safe pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4">
          <button
            type="button"
            onClick={dismissToast}
            className="pointer-events-auto max-w-sm rounded-3xl bg-ink px-4 py-3 text-left text-cream shadow-card"
          >
            <p className="text-xs font-extrabold tracking-widest">LEVEL UP</p>
            <p className="font-display text-2xl italic leading-none">{toast.title}</p>
            <p className="mt-1 text-sm">{toast.detail}</p>
          </button>
        </div>
      ) : null}
      {screen === "home" ? <HomeScreen /> : null}
      {screen === "setup" ? <SetupScreen /> : null}
      {screen === "lobby" ? <LobbyScreen /> : null}
      {screen === "play" ? <PlayScreen /> : null}
      {screen === "podium" ? <PodiumScreen /> : null}
      {screen === "rewards" ? <RewardsScreen /> : null}
    </>
  );
}
