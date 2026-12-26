import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const button = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-extrabold transition-[scale,background-color,color] duration-150 active:not-disabled:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-40",
  {
    variants: {
      tone: {
        primary: "bg-accent text-accent-ink",
        ink: "bg-ink text-cream",
        paper: "bg-paper text-ink border-2 border-ink",
        ghost: "bg-transparent text-ink",
      },
      size: {
        sm: "h-10 px-4 text-sm",
        md: "h-12 px-5 text-base",
        lg: "h-14 px-6 text-lg",
      },
    },
    defaultVariants: { tone: "primary", size: "md" },
  },
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof button> & { wide?: boolean };

export function Button({ className, tone, size, wide, type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(button({ tone, size }), wide && "w-full", className)}
      {...props}
    />
  );
}
