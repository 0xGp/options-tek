export function ScrollBadge({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute bottom-8 left-6 z-20 size-[104px] max-sm:bottom-6 max-sm:left-4 max-sm:size-20 ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" className="spin-slow size-full">
        <defs>
          <path
            id="scroll-circle"
            d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0"
          />
        </defs>
        <text
          className="fill-paper uppercase"
          style={{ fontSize: 8.5, letterSpacing: 2.2 }}
        >
          <textPath href="#scroll-circle" startOffset="0%">
            SCROLL DOWN · SCROLL DOWN ·
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="block size-1.5 rounded-full bg-paper" />
      </div>
    </div>
  );
}
