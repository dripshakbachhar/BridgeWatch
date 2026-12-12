import type { Metadata } from 'next';
import WorkPortfolioClient from '@/components/work/WorkPortfolioClient';

export const metadata: Metadata = {
  title: 'Our Work',
  description:
    'BridgeWatch flagship engineering platform alongside clearly labelled research concepts across structural modelling, geospatial provenance, and SHM calibration.',
};

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
      <header className="max-w-3xl pb-12">
        <div className="eyebrow-label">02 · Portfolio &amp; Research Initiatives</div>
        <h1 className="mt-4 font-serif text-5xl leading-tight">
          Applied infrastructure engineering and documented system research.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
          Our public body of work centres on the deployed BridgeWatch platform. Complementary research initiatives below are explicitly labelled as architectural concepts rather than finished client deliveries or field deployments.
        </p>
      </header>

      <WorkPortfolioClient />
    </div>
  );
}
