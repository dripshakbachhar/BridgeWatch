import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';

export const metadata: Metadata = {
  title: 'About BridgeWatch',
  description:
    'Philosophy, engineering principles, research focus across Nepal and international contexts, and attribution of the BridgeWatch initiative.',
};

const PRINCIPLES = [
  {
    index: '01',
    title: 'Evidence Over Visual Theatre',
    description:
      'Every number shown in software should trace back cleanly to its source record, mathematical equation, or synthetic simulation seed. Unknown properties stay unknown.',
  },
  {
    index: '02',
    title: 'Mechanics Inside the Codebase',
    description:
      '3D geometry and interactive charts should be driven by auditable physical equilibrium—such as closed-form Euler–Bernoulli equations—never decorative animations.',
  },
  {
    index: '03',
    title: 'Explicit Boundaries on Synthetic Research',
    description:
      'Simulated sensor traces and reproducible benchmarks (EXP-01–07) exist to stress-test algorithms transparently. They must never be misread as physical measurements on in-service bridges.',
  },
  {
    index: '04',
    title: 'Local Infrastructure Context, Global Rigour',
    description:
      'Focused on Nepal’s Himalayan river crossings and Strategic Road Network while drawing on open engineering standards and software practices usable internationally.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
      <header className="grid gap-10 border-b border-[var(--bw-rule)] pb-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="eyebrow-label">06 · Studio Philosophy &amp; Identity</div>
          <h1 className="mt-4 font-serif text-5xl leading-tight">
            Independent engineering research &amp; digital innovation.
          </h1>
        </div>
        <div className="lg:col-span-7">
          <blockquote className="border-l-2 border-[var(--bw-terracotta)] pl-6 font-serif text-2xl leading-relaxed text-[var(--bw-charcoal)] sm:text-3xl">
            &ldquo;{SITE_CONFIG.philosophy}&rdquo;
          </blockquote>
          <p className="mt-6 text-base leading-relaxed text-[var(--bw-charcoal-soft)]">
            BridgeWatch is an independent civil engineering research and software initiative. Rather than operating behind generic consulting claims, the project builds open, inspectable engineering tools—beginning with Nepal’s historical Strategic Road Network bridge inventory, analytical structural mechanics, and reproducible monitoring research.
          </p>
        </div>
      </header>

      {/* PRINCIPLES */}
      <section className="py-16">
        <div className="eyebrow-label">Engineering Principles</div>
        <h2 className="mt-3 font-serif text-4xl">How we approach infrastructure problems</h2>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {PRINCIPLES.map((principle) => (
            <div key={principle.index} className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-7">
              <div className="font-mono text-xs text-[var(--bw-terracotta)]">{principle.index}</div>
              <h3 className="mt-3 font-serif text-2xl">{principle.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FOCUS & PROFILE */}
      <section className="grid gap-10 border-t border-[var(--bw-rule)] pt-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="eyebrow-label">Research Scope &amp; Geographic Context</div>
          <h2 className="mt-3 font-serif text-3xl">Nepal Corridors &amp; International Dialogue</h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--bw-charcoal-soft)]">
            Across Nepal’s Terai plains, mid-hill gorges, and active seismic belts, transportation resilience depends on understanding aging bridge inventories alongside environmental triggers. BridgeWatch studies how lightweight, browser-accessible engineering software can preserve source provenance while helping researchers, students, and practitioners examine structural mechanics and SHM trade-offs systematically.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[var(--bw-charcoal-soft)]">
            Long-term direction includes connecting verified field datasets when formally accessible, extending analytical beam mechanics toward continuous multi-span structures, and collaborating with university researchers and civil engineering teams internationally.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/bridgewatch"
              className="inline-flex items-center gap-2 bg-[var(--bw-charcoal)] px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-ivory)] hover:bg-[var(--bw-terracotta)]"
            >
              Inspect Flagship Platform Case Study
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 border border-[var(--bw-charcoal)] px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] hover:bg-[var(--bw-sandstone)]/40"
            >
              Start a conversation
            </Link>
          </div>
        </div>

        <aside className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-7 lg:col-span-5">
          <div className="eyebrow-label">Project Attribution &amp; Maintainer</div>
          <h2 className="mt-3 font-serif text-2xl">{SITE_CONFIG.founder.name}</h2>
          <p className="mt-1 font-mono text-xs text-[var(--bw-olive)]">
            {SITE_CONFIG.founder.role} · {SITE_CONFIG.founder.githubHandle}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
            {SITE_CONFIG.founder.note}
          </p>
          <p className="mt-4 border-t border-[var(--bw-rule)] pt-4 text-xs leading-relaxed text-[var(--bw-charcoal-soft)]">
            Integrity note: BridgeWatch does not list fabricated staff, unverified corporate registrations, paid client endorsements, or professional engineering licenses on this website.
          </p>
          <a
            href={SITE_CONFIG.founder.githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 border border-[var(--bw-charcoal)] px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] hover:bg-[var(--bw-charcoal)] hover:text-[var(--bw-ivory)]"
          >
            GitHub Profile
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </aside>
      </section>
    </div>
  );
}
