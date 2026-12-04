import Link from "next/link";
import type { ReactNode } from "react";

type Tone = "light" | "dark" | "filled";

const tones: Record<Tone, string> = {
  light:
    "border-obsidian text-obsidian hover:tracking-[0.04em] hover:border-obsidian/60",
  dark: "border-white/30 text-paper hover:tracking-[0.04em] hover:border-white/70",
  filled: "border-paper bg-slate-pill/90 text-paper hover:bg-slate-pill",
};

type Props = {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  href?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

export function GhostPill({
  children,
  tone = "light",
  className = "",
  href,
  type = "button",
  onClick,
  disabled,
}: Props) {
  const classes = [
    "inline-flex items-center justify-center gap-2",
    "rounded-[75px] border border-solid bg-transparent",
    "px-[33px] py-[11px] text-[16px] font-normal leading-none",
    "transition-[letter-spacing,border-color,background-color,opacity] duration-[800ms] ease-glide",
    tones[tone],
    disabled ? "opacity-40 pointer-events-none" : "",
    className,
  ].join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
