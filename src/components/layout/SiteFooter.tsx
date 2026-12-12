import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] text-[var(--bw-charcoal)]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="eyebrow-label">BridgeWatch · Engineering &amp; Research</div>
            <h2 className="mt-3 font-serif text-3xl leading-tight">
              Infrastructure intelligence grounded in transparent evidence.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
              {SITE_CONFIG.philosophy}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={SITE_CONFIG.livePlatformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[var(--bw-charcoal)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-ivory)] transition-colors hover:bg-[var(--bw-olive)]"
              >
                Live Platform
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[var(--bw-charcoal)]/40 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] transition-colors hover:border-[var(--bw-charcoal)]"
              >
                GitHub Repository
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--bw-olive)]">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {SITE_CONFIG.navigation.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[var(--bw-charcoal)]/80 underline-offset-4 hover:text-[var(--bw-charcoal)] hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--bw-olive)]">
                Research Scope
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--bw-charcoal-soft)]">
                <li>Nepal SRN Bridge Intelligence</li>
                <li>Euler–Bernoulli 3D Beam Mechanics</li>
                <li>Synthetic Multi-Channel SHM</li>
                <li>EXP-01–07 Benchmark Suite</li>
                <li>USGS Regional Seismicity Context</li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--bw-olive)]">
                Provenance Notice
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-[var(--bw-charcoal-soft)]">
                SRN records (1,706 accepted) reflect a historical Open Data Nepal / DoR snapshot (CC BY 4.0) and are not field-verified. Virtual SHM signals and beam simulator runs are analytical and synthetic—never safety verdicts on physical bridges.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[var(--bw-rule)] pt-6 font-mono text-xs text-[var(--bw-charcoal-soft)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {SITE_CONFIG.copyrightYear} BridgeWatch Engineering Research Initiative. Nepal &amp; International.</p>
          <p>Source archive attribution: Open Data Nepal (CC BY 4.0) · OpenStreetMap (ODbL) · USGS ComCat</p>
        </div>
      </div>
    </footer>
  );
}
