import { ChevronRight, Volume2, VolumeX } from "lucide-react";
import { levelProgress } from "@/game/levels";
import { useGame } from "@/game/store";
import { artSrc, THEMES, themeById } from "@/game/themes";
import { cn } from "@/lib/cn";
import { Art } from "./art";

export function HomeScreen() {
  const profile = useGame((s) => s.profile);
  const setTheme = useGame((s) => s.setTheme);
  const go = useGame((s) => s.go);
  const toggleSound = useGame((s) => s.toggleSound);
  const theme = themeById(profile.themeId) ?? THEMES[0]!;
  const progress = levelProgress(profile.xp);

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <section className="relative h-80 overflow-hidden lg:sticky lg:top-0 lg:h-dvh lg:self-start">
        <Art
          src="/art/hero.jpg"
          alt="Friends and family on a sofa playing holiday movie bingo"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
        <div className="top-safe absolute inset-x-0 top-0 flex items-start justify-between gap-2 px-4">
          <span className="rounded-full bg-paper px-3 py-2 text-xs font-extrabold tracking-widest text-ink">
            12 HOLIDAYS
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={profile.sound ? "Mute sounds" : "Unmute sounds"}
              onClick={toggleSound}
              className="flex size-11 items-center justify-center rounded-full bg-paper text-ink shadow-card"
            >
              {profile.sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            </button>
            <button
              type="button"
              onClick={() => go("rewards")}
              className="rounded-full bg-paper px-3 py-2 text-left text-ink shadow-card"
            >
              <span className="block text-xs font-extrabold tracking-widest text-muted">LVL {progress.level}</span>
              <span className="block font-display text-sm italic leading-none">{progress.title}</span>
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 text-cream lg:p-10">
          <p className="text-xs font-extrabold tracking-widest">HEARTMARK BINGO</p>
          <h1 className="mt-1 max-w-md font-display text-5xl italic leading-none text-balance lg:text-7xl">
            Every holiday. Every trope.
          </h1>
          <p className="mt-3 max-w-sm text-base text-pretty">
            Deal a card, start the movie, and tap a square when it happens.
          </p>
        </div>
      </section>

      <div className="min-w-0 pb-10">
        <div className="px-4">
          <button
            type="button"
            data-theme={theme.id}
            onClick={() => go("setup")}
            className="mt-4 block w-full overflow-hidden rounded-3xl border-2 border-ink bg-paper text-left shadow-card"
          >
          <Art src={artSrc(theme.id)} alt="" className="h-40 w-full object-cover" />
          <div className="p-4">
            <p className="text-xs font-extrabold tracking-widest text-accent">TONIGHT</p>
            <p className="font-display text-4xl italic leading-none text-balance">{theme.name}</p>
            <p className="mt-2 text-sm text-pretty text-muted">{theme.blurb}</p>
            <span className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-accent font-extrabold text-accent-ink">
              Play this card
              <ChevronRight className="size-5" aria-hidden="true" />
            </span>
          </div>
        </button>
        </div>

        <div className="mt-6 flex items-end justify-between px-4">
          <h2 className="font-display text-2xl italic">All the holidays</h2>
          <p className="text-xs font-extrabold tracking-widest text-muted">TAP TO PICK</p>
        </div>
        <div className="rail mt-3 flex gap-3 overflow-x-auto px-4 pb-2">
          {THEMES.map((item) => {
            const on = item.id === theme.id;
            return (
              <button
                key={item.id}
                type="button"
                data-theme={item.id}
                aria-pressed={on}
                onClick={() => {
                  if (on) go("setup");
                  else setTheme(item.id);
                }}
                className={cn(
                  "w-40 shrink-0 snap-start overflow-hidden rounded-2xl border-2 bg-paper text-left",
                  on ? "border-accent ring-4 ring-accent" : "border-ink",
                )}
              >
                <Art src={artSrc(item.id)} alt="" className="h-24 w-full object-cover" />
                <span className="block px-3 pt-2 font-display text-lg italic leading-tight">{item.name}</span>
                <span className="block px-3 pb-3 text-xs font-extrabold tracking-widest text-muted">
                  {item.season}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mx-4 mt-6 overflow-hidden rounded-3xl border-2 border-ink bg-paper">
          <div className="grid grid-cols-3">
            <Stat label="Bingos" value={profile.bingos} />
            <Stat label="1st place" value={profile.wins} />
            <Stat label="Cards" value={profile.rounds} />
          </div>
          <div className="border-t-2 border-ink px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-extrabold">{progress.title}</p>
              <p className="text-xs font-extrabold tabular-nums text-muted">
                {progress.nextTitle ? `${progress.need} XP to ${progress.nextTitle}` : "Top of the marquee"}
              </p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-cranberry"
                style={{ width: `${Math.round(progress.into * 100)}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => go("rewards")}
              className="mt-3 text-sm font-extrabold text-cranberry"
            >
              Level rewards
            </button>
          </div>
        </div>

        <p className="mx-4 mt-6 text-xs text-pretty text-muted">
          Add Heartmark to your home screen to play it like an app on iPhone or Android. A fan-made couch
          game for holiday movies — not affiliated with any network.
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-r-2 border-ink px-3 py-4 text-center last:border-r-0">
      <p className="font-display text-3xl italic tabular-nums leading-none">{value}</p>
      <p className="mt-1 text-xs font-extrabold tracking-widest text-muted">{label}</p>
    </div>
  );
}
