"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useTradeStore } from "@/store/tradeStore";

const CENTER = [
  { href: "/", label: "Home" },
  { href: "/terminal", label: "Paper trade" },
  { href: "/positions", label: "P&L" },
];

export function SiteNav() {
  const pathname = usePathname();
  const walletConnected = useTradeStore((s) => s.walletConnected);
  const connectWallet = useTradeStore((s) => s.connectWallet);
  const disconnectWallet = useTradeStore((s) => s.disconnectWallet);
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const glass = scrolled || !home;
  const lightText = home && !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] transition-[background-color,backdrop-filter,border-color,box-shadow] duration-300 ease-[var(--ease-out)] ${
        glass
          ? "border-b border-white/15 bg-[#0b0b0b]/55 text-white shadow-[0_8px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl backdrop-saturate-150"
          : "border-b border-transparent bg-transparent text-white"
      }`}
    >
      <div className="mx-auto flex h-[88px] w-full items-center justify-between gap-4 px-[clamp(32px,6vw,80px)] py-3">
        <div className="flex shrink-0 flex-col justify-center gap-0.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[0.08em] uppercase"
            translate="no"
          >
            <Mark />
            xperp
          </Link>
          <p
            className={`pl-[28px] text-[13px] font-medium tracking-[0.02em] ${
              lightText ? "text-white/70" : "text-white/55"
            }`}
          >
            on Elysium
          </p>
        </div>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-white/5 px-1.5 py-1 backdrop-blur-md md:flex"
          aria-label="Primary"
        >
          {CENTER.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors duration-150 ${
                  active
                    ? "bg-white text-[#0052cc] shadow-[0_4px_16px_rgba(0,0,0,0.2)]"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={walletConnected ? disconnectWallet : connectWallet}
            className="cta-btn cta-btn--light"
          >
            <span className="cta-btn__label">
              {walletConnected ? "Paper · 0x…a4f2" : "Paper trade"}
            </span>
            <span className="cta-btn__icon" aria-hidden>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

function Mark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <rect x="1" y="1" width="4" height="4" fill="currentColor" />
      <rect x="7" y="1" width="4" height="4" fill="currentColor" opacity="0.55" />
      <rect x="13" y="1" width="4" height="4" fill="currentColor" />
      <rect x="1" y="7" width="4" height="4" fill="currentColor" opacity="0.55" />
      <rect x="7" y="7" width="4" height="4" fill="currentColor" />
      <rect x="13" y="7" width="4" height="4" fill="currentColor" opacity="0.55" />
      <rect x="1" y="13" width="4" height="4" fill="currentColor" />
      <rect x="7" y="13" width="4" height="4" fill="currentColor" opacity="0.55" />
      <rect x="13" y="13" width="4" height="4" fill="currentColor" />
    </svg>
  );
}
