'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS, WORK_CATEGORIES, type WorkCategory } from '@/data/projects';
import { assetPath } from '@/lib/assetPath';

export default function WorkPortfolioClient() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | WorkCategory>('All');

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter(
      (project) =>
        project.category === selectedCategory ||
        project.secondaryCategories.includes(selectedCategory),
    );
  }, [selectedCategory]);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter projects by engineering discipline"
        className="flex flex-wrap gap-2 border-b border-[var(--bw-rule)] pb-6"
      >
        {(['All', ...WORK_CATEGORIES] as const).map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(category)}
              className={`border px-3.5 py-2 font-mono text-xs transition-colors ${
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
        Showing {filtered.length} of {PROJECTS.length} documented initiatives
      </p>

      <div className="mt-8 space-y-10">
        {filtered.map((project, index) => {
          const isFlagship = project.status === 'Live Research Platform';
          const leadVisual = project.visualDocumentation[0];

          return (
            <article
              key={project.slug}
              className="grid gap-8 border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-6 lg:grid-cols-12 lg:p-8"
            >
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs text-[var(--bw-olive)]">
                      0{index + 1} / {project.category.toUpperCase()}
                    </span>
                    <span
                      className={`border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] ${
                        isFlagship
                          ? 'border-[var(--bw-olive)] bg-[var(--bw-olive)]/12 text-[var(--bw-charcoal)]'
                          : 'border-[var(--bw-terracotta)]/50 text-[var(--bw-terracotta)]'
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-3xl leading-tight">
                    {project.title}
                  </h2>
                  <p className="mt-3 text-base text-[var(--bw-charcoal-soft)]">
                    {project.subtitle}
                  </p>

                  <p className="mt-4 border-l-2 border-[var(--bw-sandstone)] pl-4 text-sm text-[var(--bw-charcoal-soft)]">
                    <strong className="font-medium text-[var(--bw-charcoal)]">Scope note:</strong>{' '}
                    {project.scopeNote}
                  </p>

                  <div className="mt-6 grid gap-4 border-t border-[var(--bw-rule)] pt-5 sm:grid-cols-2">
                    <div>
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--bw-olive)]">
                        Engineering Problem
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                        {project.problem}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--bw-olive)]">
                        Key Limitation
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                        {project.limitations[0]}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[var(--bw-rule)] pt-5">
                  <Link
                    href={project.href}
                    className="inline-flex items-center gap-2 bg-[var(--bw-charcoal)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-ivory)] transition-colors hover:bg-[var(--bw-terracotta)]"
                  >
                    {isFlagship ? 'Read Full Case Study' : 'Inspect Concept Specification'}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  {project.externalLinks?.map((link) =>
                    link.href.startsWith('/') ? (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="inline-flex items-center gap-1.5 border border-[var(--bw-rule)] px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.1em] hover:border-[var(--bw-charcoal)]"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-[var(--bw-rule)] px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.1em] hover:border-[var(--bw-charcoal)]"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ),
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                {leadVisual && (
                  <div className="overflow-hidden border border-[var(--bw-rule)] bg-[#081018]">
                    <div className="flex items-center justify-between border-b border-[#1e2c38] bg-[#0d1721] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#99a8b7]">
                      <span>{isFlagship ? 'Live Platform Visual' : 'Foundation Reference'}</span>
                      <span>{project.timeframe}</span>
                    </div>
                    <img
                      src={assetPath(leadVisual.src)}
                      alt={leadVisual.alt}
                      className="aspect-[16/10] w-full object-cover object-top"
                    />
                    <p className="border-t border-[var(--bw-rule)] bg-[var(--bw-ivory)] px-3.5 py-2.5 text-xs text-[var(--bw-charcoal-soft)]">
                      {leadVisual.caption}
                    </p>
                  </div>
                )}

                {project.metrics && (
                  <dl className="mt-4 grid grid-cols-2 gap-3">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="border border-[var(--bw-rule)] bg-[var(--bw-ivory)] p-3"
                      >
                        <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--bw-olive)]">
                          {metric.label}
                        </dt>
                        <dd className="mt-1 font-serif text-xl text-[var(--bw-charcoal)]">
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
