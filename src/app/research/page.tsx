import Link from "next/link";
import { RESEARCH_ARTICLES } from "@/lib/researchArticles";

export const metadata = {
  title: "Research — xperp",
  description: "Desk notes on perps, floors, and synthetic options on Elysium.",
};

export default function ResearchIndexPage() {
  return (
    <div className="min-h-[100dvh] bg-[#f4f7fb] pt-[100px] text-[#0052cc]">
      <div className="section-pad mx-auto w-full max-w-[880px]">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#0052cc]/60">
          Newsroom
        </p>
        <h1
          className="mt-3 font-semibold tracking-[-0.03em]"
          style={{ fontSize: "clamp(2.4rem, 5vw, 3.6rem)", lineHeight: 1.05 }}
        >
          Research
        </h1>
        <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#0052cc]/70">
          Perp primers, floor math, and product notes from the xperp desk.
        </p>
        <ul className="mt-12 space-y-4">
          {RESEARCH_ARTICLES.map((article) => (
            <li key={article.slug}>
              <Link
                href={`/research/${article.slug}`}
                className="soft-shadow-light block rounded-2xl border border-[#0052cc]/12 bg-white p-6 transition-colors hover:border-[#0052cc]/25"
              >
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-md bg-[#d6e6ff] px-2.5 py-1 text-[11px] font-medium">
                    {article.tag}
                  </span>
                  <span className="rounded-md bg-[#d6e6ff] px-2.5 py-1 text-[11px] font-medium tabular-nums">
                    {article.date}
                  </span>
                </div>
                <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.02em]">
                  {article.title}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#0052cc]/70">
                  {article.excerpt}
                </p>
                <span className="mt-4 inline-block text-[14px] font-medium">
                  Read article →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
