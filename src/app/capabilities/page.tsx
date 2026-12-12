import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CAPABILITIES } from '@/data/capabilities';

export const metadata: Metadata = {
  title: 'Capabilities',
  description:
    'BridgeWatch civil engineering research and digital innovation capabilities across structural mechanics, bridge systems, geospatial provenance, SHM, and reproducible scientific software.',
};

export default function CapabilitiesPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
      <header className="max-w-3xl border-b border-[var(--bw-rule)] pb-12">
        <div className="eyebrow-label">04 · Engineering &amp; Computational Capabilities</div>
        <h1 className="mt-4 font-serif text-5xl leading-tight">
          Grounded in structural theory, verifiable data systems, and reproducible code.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
          Every discipline below describes concrete engineering methods implemented, documented, and tested inside BridgeWatch rather than generic software promises.
        </p>
      </header>

      <div className="divide-y divide-[var(--bw-rule)]">
        {CAPABILITIES.map((cap) => (
          <section key={cap.id} id={cap.id} className="grid gap-8 py-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--bw-terracotta)]">
                Discipline {cap.index}
              </div>
              <h2 className="mt-3 font-serif text-3xl leading-snug">{cap.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                {cap.summary}
              </p>
              <div className="mt-5 border-l-2 border-[var(--bw-olive)] pl-3 font-mono text-[11px] text-[var(--bw-olive)]">
                {cap.platformReference}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-8">
              <div>
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-olive)]">
                  Practical Engineering Application
                </h3>
                <p className="mt-2.5 text-base leading-relaxed text-[var(--bw-charcoal-soft)]">
                  {cap.engineeringApplication}
                </p>
              </div>

              <div className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-charcoal)]">
                  Implemented Methods &amp; Artifacts
                </h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {cap.methodsAndArtifacts.map((artifact) => (
                    <li key={artifact} className="text-sm text-[var(--bw-charcoal-soft)]">
                      · {artifact}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--bw-rule)] pt-10">
        <p className="text-sm text-[var(--bw-charcoal-soft)]">
          Inspect how these six disciplines come together inside the deployed BridgeWatch workbench.
        </p>
        <Link
          href="/bridgewatch"
          className="inline-flex items-center gap-2 bg-[var(--bw-charcoal)] px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-ivory)] hover:bg-[var(--bw-terracotta)]"
        >
          Read Flagship Case Study
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
