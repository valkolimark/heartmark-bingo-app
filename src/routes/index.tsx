import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { BingoApp } from "@/components/bingo/app";
import { useGame } from "@/game/store";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const hydrated = useGame((s) => s.hydrated);
  useEffect(() => {
    useGame.getState().hydrate();
  }, []);
  if (!hydrated) return <Splash />;
  return <BingoApp />;
}

function Splash() {
  return (
    <main className="min-h-dvh bg-cream text-ink">
      <div className="relative h-72 overflow-hidden">
        <img
          src="/art/hero.jpg"
          alt="Friends and family on a sofa playing holiday movie bingo"
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
          <h1 className="font-display text-5xl italic leading-none">Heartmark</h1>
          <p className="mt-2 text-lg">Holiday movie bingo for the couch.</p>
        </div>
      </div>
    </main>
  );
}
