"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const COMPANY = [
  { href: "/", label: "Home" },
  { href: "/terminal", label: "Terminal" },
  { href: "/positions", label: "P&L" },
  { href: "/#desk", label: "Desk" },
];

const PRODUCT = [
  { href: "/terminal", label: "Open terminal" },
  { href: "/#stack", label: "Trading stack" },
  { href: "/#scroll-demo", label: "BTC tape" },
  { href: "/positions", label: "Paper / Live P&L" },
];

const MEDIA = [
  { href: "/#desk", label: "Desk" },
  { href: "/#research", label: "FAQ" },
];

/**
 * Cantor8-style footer: subscribe + columns + brand bar.
 */
export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true);
  };

  return (
    <footer
      data-nav-surface="dark"
      className="border-t border-white/10 bg-[#0b0b0b] text-white"
    >
      <div className="section-pad mx-auto grid w-full max-w-[1280px] gap-14 !pb-10 lg:grid-cols-[1.1fr_1.4fr]">
        <div data-aos="fade-up">
          <h2
            className="max-w-[14ch] font-semibold tracking-[-0.03em]"
            style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", lineHeight: 1.15 }}
          >
            Talk with the xperp desk
          </h2>
          <form
            onSubmit={onSubmit}
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch"
          >
            <label className="sr-only" htmlFor="footer-email">
              E-mail Address
            </label>
            <input
              id="footer-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="E-mail Address…"
              value={email}
              onChange={(e) => {
                setDone(false);
                setEmail(e.target.value);
              }}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-white/20 bg-transparent px-4 text-[15px] text-white outline-none placeholder:text-white/35 focus-visible:border-white/50"
            />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0052cc] px-5 text-[14px] font-semibold text-white"
            >
              {done ? "Subscribed" : "Subscribe"}
            </button>
          </form>
          <p className="mt-3 text-[12px] text-white/40" aria-live="polite">
            {done
              ? "You’re on the list — desk notes only."
              : "Product notes from the desk. No spam."}
          </p>
        </div>

        <div
          data-aos="fade-up"
          data-aos-delay="80"
          className="grid grid-cols-2 gap-8 sm:grid-cols-4"
        >
          <FooterCol title="Company" links={COMPANY} />
          <FooterCol title="Product" links={PRODUCT} />
          <FooterCol title="Media" links={MEDIA} />
          <div>
            <div className="text-[12px] font-medium text-white/45">Social</div>
            <ul className="mt-4 space-y-2.5 text-[13px] text-white/80">
              <li>
                <a href="https://x.com" target="_blank" rel="noreferrer">
                  X · xperp
                </a>
              </li>
              <li>
                <span className="text-white/45">Elysium</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-[clamp(32px,6vw,80px)] py-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <Mark />
            <div>
              <div className="text-[15px] font-semibold tracking-[0.12em] uppercase">
                xperp
              </div>
              <div className="text-[12px] text-white/45">© 2026 xperp</div>
            </div>
          </div>
          <ul className="space-y-1 text-[12px] text-white/55">
            <li>
              <a href="#desk">Privacy Policy</a>
            </li>
            <li>
              <a href="#desk">Terms &amp; Conditions</a>
            </li>
            <li>
              <a href="#desk">Cookie Policy</a>
            </li>
          </ul>
          <div className="text-[12px] text-white/45">All Rights Reserved.</div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <div className="text-[12px] font-medium text-white/45">{title}</div>
      <ul className="mt-4 space-y-2.5 text-[13px] text-white/80">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 18 18" aria-hidden>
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
