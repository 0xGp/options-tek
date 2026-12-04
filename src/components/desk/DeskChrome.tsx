import type { ReactNode } from "react";

export function DeskChrome({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] bg-[#0b0b0b] pt-[88px] font-[family-name:var(--font-inter)] text-white">
      <div className="border-b border-white/10 bg-[#101010]">
        <div className="mx-auto flex w-full flex-wrap items-end justify-between gap-4 px-[clamp(32px,6vw,80px)] py-5">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
            {subtitle ? (
              <p className="mt-1 max-w-[52ch] text-[13px] text-white/45">
                {subtitle}
              </p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      </div>
      <div className="mx-auto w-full px-[clamp(32px,6vw,80px)] py-6">
        {children}
      </div>
    </div>
  );
}

export function DeskPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-white/10 bg-[#101010] ${className}`}
    >
      {children}
    </div>
  );
}
