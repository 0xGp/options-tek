import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, RESEARCH_ARTICLES } from "@/lib/researchArticles";

export function generateStaticParams() {
  return RESEARCH_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Research — xperp" };
  return {
    title: `${article.title} — xperp`,
    description: article.excerpt,
  };
}

export default async function ResearchArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <article className="min-h-[100dvh] bg-white pt-[100px] text-[#0052cc]">
      <div className="section-pad mx-auto w-full max-w-[720px]">
        <Link
          href="/research"
          className="text-[13px] font-medium text-[#0052cc]/70 hover:text-[#0052cc]"
        >
          ← All research
        </Link>
        <div className="mt-8 flex flex-wrap gap-2">
          <span className="rounded-md bg-[#d6e6ff] px-2.5 py-1 text-[11px] font-medium">
            {article.tag}
          </span>
          <span className="rounded-md bg-[#d6e6ff] px-2.5 py-1 text-[11px] font-medium tabular-nums">
            {article.date}
          </span>
        </div>
        <h1
          className="mt-5 font-semibold tracking-[-0.03em]"
          style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)", lineHeight: 1.1 }}
        >
          {article.title}
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-[#0052cc]/75">
          {article.excerpt}
        </p>
        <div className="mt-10 space-y-5 text-[16px] leading-relaxed text-[#0052cc]/85">
          {article.body.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3 border-t border-[#0052cc]/12 pt-8">
          <Link href="/terminal" className="cta-btn cta-btn--brand">
            <span className="cta-btn__label">Open terminal</span>
            <span className="cta-btn__icon border-white/25" aria-hidden>
              →
            </span>
          </Link>
          <Link
            href="/#research"
            className="inline-flex min-h-8 items-center rounded-lg border border-[#0052cc]/25 px-4 text-[14px] font-semibold"
          >
            FAQ
          </Link>
        </div>
      </div>
    </article>
  );
}
