import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import {
  BeamMechanicsDiagram,
  ProvenanceFlowDiagram,
} from '@/components/common/EngineeringDiagrams';
import { ARTICLES, getArticleBySlug } from '@/data/articles';
import { assetPath } from '@/lib/assetPath';

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: 'Article Not Found' };
  return {
    title: article.title,
    description: article.subtitle,
  };
}

export default async function ResearchArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-4xl px-6 py-16 lg:px-10 lg:py-20">
      <Link
        href="/research"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-olive)] hover:text-[var(--bw-charcoal)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Research &amp; Insights
      </Link>

      <header className="mt-8 border-b border-[var(--bw-rule)] pb-10">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.12em]">
          <span className="text-[var(--bw-olive)]">{article.category}</span>
          <span className="border border-[var(--bw-terracotta)]/50 px-2.5 py-0.5 text-[var(--bw-terracotta)]">
            {article.kind}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
          {article.subtitle}
        </p>

        <div className="mt-6 flex flex-wrap gap-6 font-mono text-xs text-[var(--bw-charcoal-soft)]">
          <span>Author: {article.author}</span>
          <span>Published: {article.publishedAt}</span>
          <span>{article.readingTime}</span>
        </div>

        <p className="mt-5 border-l-2 border-[var(--bw-sandstone)] bg-[var(--bw-ivory-soft)] px-4 py-2.5 text-xs text-[var(--bw-charcoal-soft)]">
          Classification note: Published as a BridgeWatch technical explainer / editorial note for engineering discussion—not a peer-reviewed journal publication.
        </p>
      </header>

      <figure className="mt-10 overflow-hidden border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)]">
        <div className="bg-[#081018]">
          <img
            src={assetPath(article.coverImage.src)}
            alt={article.coverImage.alt}
            className="aspect-[16/9] w-full object-cover object-top"
          />
        </div>
        <figcaption className="border-t border-[var(--bw-rule)] px-4 py-3 text-xs text-[var(--bw-charcoal-soft)]">
          {article.coverImage.caption}
          {article.coverImage.attribution && (
            <span className="ml-2 font-mono text-[11px] text-[var(--bw-olive)]">
              ({article.coverImage.attribution})
            </span>
          )}
        </figcaption>
      </figure>

      <div className="mt-12 space-y-10">
        {article.sections.map((section) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="font-serif text-3xl leading-snug">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-[var(--bw-charcoal-soft)]">
                {paragraph}
              </p>
            ))}

            {section.equation && (
              <div className="my-6 border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--bw-olive)]">
                  {section.equation.label}
                </div>
                <pre className="mt-3 overflow-x-auto bg-[var(--bw-ivory)] p-4 font-mono text-sm text-[var(--bw-charcoal)]">
                  {section.equation.formula}
                </pre>
                <p className="mt-2.5 text-xs text-[var(--bw-charcoal-soft)]">
                  {section.equation.variables}
                </p>
              </div>
            )}
          </section>
        ))}

        <div className="pt-4">
          {article.diagramKind === 'beam' ? (
            <BeamMechanicsDiagram />
          ) : (
            <ProvenanceFlowDiagram />
          )}
        </div>

        <section className="border-t border-[var(--bw-rule)] pt-8">
          <h2 className="font-serif text-2xl">References &amp; Primary Sources</h2>
          <ul className="mt-4 space-y-3">
            {article.sources.map((src) => (
              <li
                key={src.label}
                className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-medium">
                  <span>{src.label}</span>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-[var(--bw-terracotta)] hover:underline"
                    >
                      Source
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--bw-charcoal-soft)]">{src.note}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
