'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ARTICLE_CATEGORIES, ARTICLES, type ArticleCategory } from '@/data/articles';
import { assetPath } from '@/lib/assetPath';

export default function ResearchDirectoryClient() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ArticleCategory>('All');

  const visibleArticles = useMemo(() => {
    if (selectedCategory === 'All') return ARTICLES;
    return ARTICLES.filter((article) => article.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter articles by research topic"
        className="flex flex-wrap gap-2 border-b border-[var(--bw-rule)] pb-6"
      >
        {(['All', ...ARTICLE_CATEGORIES] as const).map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(category)}
              className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
                active
                  ? 'border-[var(--bw-charcoal)] bg-[var(--bw-charcoal)] text-[var(--bw-ivory)]'
                  : 'border-[var(--bw-rule)] bg-transparent text-[var(--bw-charcoal)] hover:border-[var(--bw-charcoal)]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <p className="mt-4 font-mono text-xs text-[var(--bw-olive)]" role="status">
        {visibleArticles.length} technical {visibleArticles.length === 1 ? 'article' : 'articles'}
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {visibleArticles.map((article) => (
          <article
            key={article.slug}
            className="flex flex-col justify-between border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)]"
          >
            <div>
              <div className="overflow-hidden border-b border-[var(--bw-rule)] bg-[#081018]">
                <img
                  src={assetPath(article.coverImage.src)}
                  alt={article.coverImage.alt}
                  className="aspect-[16/9] w-full object-cover object-top"
                />
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
                  <span className="text-[var(--bw-olive)]">{article.category}</span>
                  <span className="border border-[var(--bw-terracotta)]/40 px-2 py-0.5 text-[10px] text-[var(--bw-terracotta)]">
                    {article.kind}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-2xl leading-snug">
                  <Link href={`/research/${article.slug}`} className="hover:text-[var(--bw-terracotta)]">
                    {article.title}
                  </Link>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                  {article.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--bw-rule)] px-6 py-4 font-mono text-xs text-[var(--bw-charcoal-soft)]">
              <span>
                {article.publishedAt} · {article.readingTime}
              </span>
              <Link
                href={`/research/${article.slug}`}
                className="inline-flex items-center gap-1.5 text-[var(--bw-charcoal)] underline-offset-4 hover:underline"
              >
                Read article
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
