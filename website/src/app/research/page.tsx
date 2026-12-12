import type { Metadata } from 'next';
import ResearchDirectoryClient from '@/components/research/ResearchDirectoryClient';

export const metadata: Metadata = {
  title: 'Research & Insights',
  description:
    'Technical explainers and editorial engineering articles covering Nepal SRN provenance, Euler–Bernoulli mechanics, SHM false-alarm trade-offs, and EXP-07 thermal compensation.',
};

export default function ResearchPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
      <header className="max-w-3xl pb-12">
        <div className="eyebrow-label">05 · Engineering Publication &amp; Technical Notes</div>
        <h1 className="mt-4 font-serif text-5xl leading-tight">
          Research &amp; Insights
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
          Editorial articles and technical explainers documenting the mathematics, data limitations, and algorithmic trade-offs explored within BridgeWatch. Every piece is explicitly labelled as an editorial or technical note rather than peer-reviewed literature.
        </p>
      </header>

      <ResearchDirectoryClient />
    </div>
  );
}
