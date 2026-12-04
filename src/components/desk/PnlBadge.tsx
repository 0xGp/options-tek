import { formatPnl, pnlTone } from "@/lib/positions";

export function PnlBadge({
  value,
  className = "",
  size = "md",
}: {
  value: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const tone = pnlTone(value);
  const sizeClass =
    size === "lg"
      ? "text-[22px] font-semibold"
      : size === "sm"
        ? "text-[12px]"
        : "text-[14px] font-medium";
  const color =
    tone === "profit"
      ? "text-call"
      : tone === "loss"
        ? "text-put"
        : "text-white/55";

  return (
    <span
      className={`inline-flex items-center gap-1.5 tabular-nums tracking-tight ${sizeClass} ${color} ${className}`}
      title={tone === "profit" ? "In profit" : tone === "loss" ? "In loss" : "Flat"}
    >
      <span
        className={`size-1.5 shrink-0 rounded-full ${
          tone === "profit"
            ? "bg-call"
            : tone === "loss"
              ? "bg-put"
              : "bg-white/30"
        }`}
        aria-hidden
      />
      <span className="sr-only">
        {tone === "profit" ? "Profit" : tone === "loss" ? "Loss" : "Flat"}{" "}
      </span>
      {formatPnl(value)}
    </span>
  );
}
