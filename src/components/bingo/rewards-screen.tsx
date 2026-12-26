import { ArrowLeft, Check, Crown, Heart, Lamp, Lock, Sparkles, Star } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LEVELS, levelProgress, ownedSets } from "@/game/levels";
import { useGame } from "@/game/store";
import type { RewardKind } from "@/game/types";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

const ICONS: Record<string, LucideIcon> = {
  "stamp-gold": Star,
  "stamp-heart": Heart,
  "stamp-lantern": Lamp,
  "stamp-crown": Crown,
  "fx-spark": Sparkles,
  "fx-snow": Sparkles,
  "frame-velvet": Sparkles,
  "frame-gilt": Star,
  "frame-royal": Crown,
};

export function RewardsScreen() {
  const profile = useGame((s) => s.profile);
  const equip = useGame((s) => s.equip);
  const go = useGame((s) => s.go);
  const progress = levelProgress(profile.xp);
  const owned = ownedSets(profile.xp);

  return (
    <main className="mx-auto min-h-dvh max-w-lg bg-cream pb-10">
      <div className="relative h-52 overflow-hidden">
        <img src="/art/hero.jpg" alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <button
          type="button"
          onClick={() => go("home")}
          className="top-safe absolute top-0 left-4 flex size-11 items-center justify-center rounded-full bg-paper text-ink"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
          <p className="text-xs font-extrabold tracking-widest">LEVEL {progress.level}</p>
          <h1 className="font-display text-5xl italic leading-none">{progress.title}</h1>
          <p className="mt-1 text-sm">
            {progress.nextTitle ? `${progress.need} XP to ${progress.nextTitle}` : "Holiday legend. That's the top."}
          </p>
        </div>
      </div>

      <ul className="mx-4 mt-4 space-y-2">
        {LEVELS.map((level, index) => {
          const unlocked = profile.xp >= level.xp;
          const reward = level.reward;
          const equipped =
            reward &&
            ((reward.kind === "stamp" && profile.stamp === reward.id) ||
              (reward.kind === "frame" && profile.frame === reward.id) ||
              (reward.kind === "fx" && profile.fx === reward.id));
          const Icon = reward ? (ICONS[reward.id] ?? Sparkles) : Check;
          return (
            <li
              key={level.title}
              className={cn(
                "flex items-center gap-3 rounded-3xl border-2 border-ink bg-paper px-3 py-3",
                !unlocked && "opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex size-12 shrink-0 items-center justify-center rounded-2xl",
                  unlocked ? "bg-gold text-ink" : "bg-line text-muted",
                )}
              >
                {unlocked ? <Icon className="size-6" /> : <Lock className="size-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold tracking-widest text-muted">
                  LVL {index + 1} · {level.xp} XP
                </p>
                <p className="font-display text-xl italic leading-tight">{level.title}</p>
                <p className="text-sm text-muted">{reward ? reward.name : "Where everybody starts"}</p>
              </div>
              {reward && unlocked ? (
                <Button
                  size="sm"
                  tone={equipped ? "ink" : "paper"}
                  onClick={() => equip(reward.kind as RewardKind, reward.id)}
                  disabled={!!equipped}
                >
                  {equipped ? "On" : "Equip"}
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="mx-4 mt-4 text-xs text-pretty text-muted">
        Daubs, frames, and win bursts stay on this phone. You own {owned.stamps.length} daubs,{" "}
        {owned.frames.length} frames, and {owned.fx.length} bursts.
      </p>
    </main>
  );
}
