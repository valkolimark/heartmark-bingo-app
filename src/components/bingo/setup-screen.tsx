import { ArrowLeft, Tv, Users } from "lucide-react";
import { useState } from "react";
import { PATTERNS } from "@/game/logic";
import { useGame } from "@/game/store";
import { artSrc, THEMES, themeById } from "@/game/themes";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Art } from "./art";

export function SetupScreen() {
  const profile = useGame((s) => s.profile);
  const setName = useGame((s) => s.setName);
  const setPattern = useGame((s) => s.setPattern);
  const startSolo = useGame((s) => s.startSolo);
  const createRoom = useGame((s) => s.createRoom);
  const joinRoom = useGame((s) => s.joinRoom);
  const go = useGame((s) => s.go);
  const theme = themeById(profile.themeId) ?? THEMES[0]!;
  const [code, setCode] = useState("");

  return (
    <main data-theme={theme.id} className="mx-auto min-h-dvh max-w-lg bg-accent-soft pb-10">
      <div className="relative h-44 overflow-hidden">
        <Art src={artSrc(theme.id)} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
        <button
          type="button"
          onClick={() => go("home")}
          className="top-safe absolute top-0 left-4 flex size-11 items-center justify-center rounded-full bg-paper text-ink"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
          <p className="text-xs font-extrabold tracking-widest">{theme.season.toUpperCase()}</p>
          <h1 className="font-display text-4xl italic leading-none">{theme.name}</h1>
        </div>
      </div>

      <div className="px-4 pt-5">
        <label className="block text-xs font-extrabold tracking-widest text-muted" htmlFor="player-name">
          YOUR NAME
        </label>
        <input
          id="player-name"
          value={profile.name}
          onChange={(event) => setName(event.target.value)}
          maxLength={18}
          autoComplete="nickname"
          className="mt-2 h-12 w-full rounded-2xl border-2 border-ink bg-paper px-4 text-base font-extrabold text-ink"
        />

        <h2 className="mt-6 font-display text-2xl italic">How you win</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {PATTERNS.map((pattern) => {
            const on = profile.pattern === pattern.id;
            return (
              <button
                key={pattern.id}
                type="button"
                aria-pressed={on}
                onClick={() => setPattern(pattern.id)}
                className={cn(
                  "rounded-2xl border-2 px-3 py-3 text-left",
                  on ? "border-ink bg-ink text-cream" : "border-ink bg-paper text-ink",
                )}
              >
                <span className="block font-extrabold">{pattern.label}</span>
                <span className={cn("mt-1 block text-xs", on ? "text-cream/80" : "text-muted")}>
                  {pattern.hint}
                </span>
              </button>
            );
          })}
        </div>

        <ol className="mt-5 space-y-2 text-sm text-pretty">
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-extrabold text-cream">
              1
            </span>
            Start the movie. Tap a square when the trope shows up.
          </li>
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-extrabold text-cream">
              2
            </span>
            Call bingo when your pattern is full.
          </li>
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-extrabold text-cream">
              3
            </span>
            If someone wins early, deal a new card — or play on for 2nd and 3rd.
          </li>
        </ol>

        <Button wide size="lg" className="mt-6" onClick={startSolo}>
          <Tv className="size-5" aria-hidden="true" />
          Just me
        </Button>

        <div className="mt-6 rounded-3xl border-2 border-ink bg-paper p-4">
          <div className="flex items-center gap-2">
            <Users className="size-5" aria-hidden="true" />
            <h2 className="font-display text-2xl italic">Same couch</h2>
          </div>
          <p className="mt-1 text-sm text-pretty text-muted">
            One phone each. Same Wi-Fi is the surest way to connect.
          </p>
          <Button wide className="mt-4" tone="ink" onClick={createRoom}>
            Host a room
          </Button>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              joinRoom(code);
            }}
          >
            <input
              aria-label="Room code"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4))}
              placeholder="CODE"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="h-12 min-w-0 flex-1 rounded-full border-2 border-ink bg-cream px-4 text-center text-base font-extrabold tracking-widest"
            />
            <Button type="submit" tone="paper" disabled={code.length !== 4}>
              Join
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
