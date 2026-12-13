import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import PlatformScreenshot from '@/components/common/PlatformScreenshot';
import { PROJECTS, getProjectBySlug } from '@/data/projects';

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found' };
  return {
    title: project.title,
    description: project.subtitle,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const isFlagship = project.status === 'Live Research Platform';

  return (
    <article className="mx-auto max-w-5xl px-6 py-16 lg:px-10 lg:py-20">
      <Link
        href="/work"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-olive)] hover:text-[var(--bw-charcoal)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Our Work
      </Link>

      <header className="mt-8 border-b border-[var(--bw-rule)] pb-10">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.12em]">
          <span className="text-[var(--bw-olive)]">{project.category}</span>
          <span className="border border-[var(--bw-terracotta)]/50 px-2.5 py-0.5 text-[var(--bw-terracotta)]">
            {project.status}
          </span>
          <span className="text-[var(--bw-charcoal-soft)]">{project.timeframe}</span>
        </div>

        <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
          {project.subtitle}
        </p>

        <p className="mt-5 border-l-2 border-[var(--bw-terracotta)] bg-[var(--bw-ivory-soft)] px-4 py-3 text-sm text-[var(--bw-charcoal)]">
          <strong>Status &amp; Verification Note:</strong> {project.scopeNote}
        </p>

        {isFlagship && (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/bridgewatch"
              className="inline-flex items-center gap-1.5 bg-[var(--bw-charcoal)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-ivory)]"
            >
              Open Flagship 8-Section Case Study
            </Link>
            {project.externalLinks?.map((link) =>
              link.href.startsWith('/') ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center gap-1.5 border border-[var(--bw-charcoal)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em]"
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
                  className="inline-flex items-center gap-1.5 border border-[var(--bw-charcoal)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em]"
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ),
            )}
          </div>
        )}
      </header>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="font-serif text-2xl">1. Project Overview</h2>
          <p className="mt-3 leading-relaxed text-[var(--bw-charcoal-soft)]">{project.overview}</p>
        </section>

        <div className="grid gap-8 border-t border-[var(--bw-rule)] pt-8 md:grid-cols-2">
          <section>
            <h2 className="font-serif text-2xl">2. Problem Addressed</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">{project.problem}</p>
          </section>
          <section>
            <h2 className="font-serif text-2xl">3. Engineering Context</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">{project.engineeringContext}</p>
          </section>
        </div>

        <div className="grid gap-8 border-t border-[var(--bw-rule)] pt-8 md:grid-cols-2">
          <section>
            <h2 className="font-serif text-2xl">4. Technical Objectives</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--bw-charcoal-soft)]">
              {project.objectives.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl">5. Methodology</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--bw-charcoal-soft)]">
              {project.methodology.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="border-t border-[var(--bw-rule)] pt-8">
          <h2 className="font-serif text-2xl">6. Tools &amp; Technologies</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.tools.map((tool) => (
              <span
                key={tool}
                className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] px-3 py-1.5 font-mono text-xs text-[var(--bw-charcoal)]"
              >
                {tool}
              </span>
            ))}
          </div>
        </section>

        <div className="grid gap-8 border-t border-[var(--bw-rule)] pt-8 md:grid-cols-2">
          <section>
            <h2 className="font-serif text-2xl">7. Research Findings</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--bw-charcoal-soft)]">
              {project.findings.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl">8. Documented Limitations</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--bw-charcoal-soft)]">
              {project.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="border-t border-[var(--bw-rule)] pt-8">
          <h2 className="font-serif text-2xl">9. Visual Documentation</h2>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {project.visualDocumentation.map((doc) => (
              <PlatformScreenshot
                key={doc.caption}
                src={doc.src}
                alt={doc.alt}
                moduleName={project.category}
                provenanceTag={project.status}
                caption={doc.caption}
              />
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
