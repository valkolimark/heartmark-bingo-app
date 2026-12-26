import { ordinal } from "@/game/logic";
import { useGame } from "@/game/store";
import { themeById } from "@/game/themes";
import { Button } from "@/components/ui/button";
import { Art } from "./art";

export function PodiumScreen() {
  const party = useGame((s) => s.party);
  const local = useGame((s) => s.local);
  const profile = useGame((s) => s.profile);
  const selfId = useGame((s) => s.selfId);
  const peers = useGame((s) => s.peers);
  const request = useGame((s) => s.request);
  const leave = useGame((s) => s.leave);
  const theme = themeById(local?.themeId ?? party?.themeId ?? profile.themeId);

  function nameOf(id: string) {
    if (id === selfId) return profile.name.trim() || "You";
    return peers.find((peer) => peer.id === id)?.name || "Guest";
  }

  const placed = party
    ? party.order.map((id) => ({ id, name: nameOf(id) }))
    : local?.called
      ? [{ id: selfId, name: profile.name.trim() || "You" }]
      : [];

  const slots = [0, 1, 2].map((index) => placed[index] ?? null);

  return (
    <main data-theme={theme?.id ?? "christmas"} className="mx-auto min-h-dvh max-w-lg bg-accent-soft pb-8">
      <div className="relative h-56 overflow-hidden">
        <Art
          src="/art/win.jpg"
          alt="Three friends cheering with bingo cards"
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
          <p className="text-xs font-extrabold tracking-widest">{theme?.name.toUpperCase()}</p>
          <h1 className="font-display text-5xl italic leading-none">The podium</h1>
        </div>
      </div>

      <ol className="mx-4 mt-4 space-y-2">
        {slots.map((slot, index) => (
          <li
            key={index}
            className="flex items-center justify-between rounded-3xl border-2 border-ink bg-paper px-4 py-4"
          >
            <div>
              <p className="text-xs font-extrabold tracking-widest text-muted">{ordinal(index + 1)}</p>
              <p className="font-display text-3xl italic leading-none">{slot ? slot.name : "Open"}</p>
            </div>
            <span className="font-display text-4xl italic text-accent">{index + 1}</span>
          </li>
        ))}
      </ol>

      <p className="mx-4 mt-4 text-sm text-pretty text-muted">
        Levels stick with this phone. A new card keeps the same holiday, or go home and pick another season.
      </p>

      <div className="mx-4 mt-5 grid gap-2">
        <Button wide size="lg" onClick={() => request("new-round")}>
          Deal a new card
        </Button>
        {party ? (
          <Button wide tone="paper" onClick={() => request("lobby")}>
            Back to the room
          </Button>
        ) : (
          <Button wide tone="paper" onClick={() => request("lobby")}>
            Pick another pattern
          </Button>
        )}
        <Button wide tone="ghost" onClick={leave}>
          Home
        </Button>
      </div>
    </main>
  );
}
