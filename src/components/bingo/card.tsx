import { Check, Crown, Heart, Lamp, Star } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

const LETTERS = [
  { letter: "B", className: "bg-cranberry text-cream" },
  { letter: "I", className: "bg-pine text-cream" },
  { letter: "N", className: "bg-gold text-ink" },
  { letter: "G", className: "bg-cranberry-deep text-cream" },
  { letter: "O", className: "bg-pine-deep text-cream" },
];

const FRAMES: Record<string, string> = {
  "frame-kraft": "border-2 border-ink",
  "frame-velvet": "border-2 border-accent-deep shadow-card",
  "frame-gilt": "border-4 border-gold",
  "frame-royal": "border-2 border-gold ring-2 ring-accent",
};

const STAMPS: Record<string, LucideIcon> = {
  "stamp-berry": Check,
  "stamp-gold": Star,
  "stamp-heart": Heart,
  "stamp-lantern": Lamp,
  "stamp-crown": Crown,
};

export function BingoCard({
  cells,
  marks,
  locked,
  hot,
  frame,
  stamp,
  onToggle,
}: {
  cells: string[];
  marks: boolean[];
  locked: boolean;
  hot: number[];
  frame: string;
  stamp: string;
  onToggle: (index: number) => void;
}) {
  const Icon = STAMPS[stamp] ?? Check;
  const hotSet = new Set(hot);
  return (
    <div className={cn("rounded-3xl bg-paper p-2.5 shadow-card", FRAMES[frame] ?? FRAMES["frame-kraft"])}>
      <div className="mb-2 grid grid-cols-5 gap-1.5">
        {LETTERS.map((item) => (
          <div
            key={item.letter}
            className={cn(
              "rounded-full py-1 text-center font-display text-lg italic leading-none",
              item.className,
            )}
          >
            {item.letter}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {cells.map((label, index) => {
          const free = index === 12;
          const on = free || !!marks[index];
          return (
            <button
              key={index}
              type="button"
              disabled={free || locked}
              aria-pressed={on}
              aria-label={free ? "Free space" : `${label}${on ? ", marked" : ""}`}
              onClick={() => onToggle(index)}
              className={cn(
                "relative flex min-h-14 items-center justify-center rounded-xl px-1 py-1 text-center text-xs font-extrabold leading-tight transition-[background-color,color,scale] duration-150 active:not-disabled:scale-[0.96] disabled:opacity-100",
                free && "bg-accent-deep text-accent-ink",
                !free && on && "animate-daub bg-accent text-accent-ink",
                !free && !on && "bg-cream text-ink",
                !free && !on && hotSet.has(index) && "ring-2 ring-gold",
              )}
            >
              {free ? <span className="font-display text-sm italic">Free</span> : label}
              {on && !free ? (
                <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-gold text-ink">
                  <Icon className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
