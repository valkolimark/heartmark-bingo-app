import { useEffect, useRef } from "react";
import { useGame } from "@/game/store";

const PALETTES: Record<string, string[]> = {
  "fx-confetti": ["#C4314A", "#1C6B4A", "#E2A31A", "#FFF6EA", "#8D1D36", "#F2C14E"],
  "fx-spark": ["#E2A31A", "#FFF1C2", "#8A6410", "#FFFFFF", "#C8962E"],
  "fx-snow": ["#FFFFFF", "#E7F0FF", "#D6E4FF", "#F7FBFF", "#C9D8F2"],
};

export function ConfettiLayer() {
  const open = useGame((s) => s.bingoOpen);
  const fx = useGame((s) => s.profile.fx);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const colors = PALETTES[fx] ?? PALETTES["fx-confetti"]!;
    const parts = Array.from({ length: 88 }, () => ({
      x: Math.random() * canvas.width,
      y: -Math.random() * canvas.height * 0.45,
      w: (6 + Math.random() * 8) * dpr,
      h: (8 + Math.random() * 12) * dpr,
      vy: (2.4 + Math.random() * 3.2) * dpr,
      vx: (Math.random() - 0.5) * 1.8 * dpr,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)]!,
    }));
    let frame = 0;
    let raf = 0;
    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (frame < 150) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, fx]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50 h-dvh w-full" aria-hidden="true" />;
}
