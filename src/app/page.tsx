import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import PlatformScreenshot from '@/components/common/PlatformScreenshot';
import { ARTICLES } from '@/data/articles';
import { CAPABILITIES } from '@/data/capabilities';
import { SITE_CONFIG, VERIFIED_PLATFORM_METRICS } from '@/data/site';
import { assetPath } from '@/lib/assetPath';

export default function HomePage() {
  const featuredArticles = ARTICLES.slice(0, 3);

  return (
    <div>
      {/* HERO */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-14 lg:px-10 lg:pb-28 lg:pt-20">
        <div className="grid items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="eyebrow-label">
              Civil Engineering Research · Infrastructure Intelligence · Nepal &amp; International
            </div>
            <h1 className="mt-5 font-serif text-5xl leading-[1.06] tracking-tight sm:text-6xl lg:text-[4.25rem]">
              Engineering a more informed built environment.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
              BridgeWatch is an independent engineering research and digital innovation studio exploring the intersection of infrastructure, structural engineering, and computational technology.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/work"
                className="inline-flex items-center gap-2 bg-[var(--bw-charcoal)] px-6 py-3.5 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-ivory)] transition-colors hover:bg-[var(--bw-terracotta)]"
              >
                Explore our work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 border border-[var(--bw-charcoal)] px-6 py-3.5 font-mono text-xs uppercase tracking-[0.12em] transition-colors hover:bg-[var(--bw-sandstone)]/40"
              >
                About the studio
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bw-sandstone)]">
                <Image
                  src={assetPath('/images/nepal/koshi-barrage.jpg')}
                  alt="Koshi Barrage crossing and gated water control infrastructure in Saptari District, Nepal."
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 flex flex-col gap-1 border-t border-[var(--bw-rule)] pt-2.5 font-mono text-[11px] text-[var(--bw-charcoal-soft)]">
                <span className="text-[var(--bw-charcoal)]">
                  Koshi Barrage · Saptari, Nepal (SRN 10/H001/075)
                </span>
                <span>
                  Documentary record photograph: Sarbesh magdh, Wikimedia Commons (CC BY-SA 4.0)
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* FEATURED PLATFORM: BRIDGEWATCH */}
      <section className="border-t border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="eyebrow-label">Flagship Engineering Platform</div>
              <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
                Understanding infrastructure through engineering intelligence.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-[var(--bw-charcoal-soft)]">
                The BridgeWatch platform brings historical Strategic Road Network (SRN) bridge inventory records, analytical Euler–Bernoulli beam modelling, synthetic monitoring research, and regional seismic context into one transparent engineering workspace.
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <PlatformScreenshot
                src="/images/bridgewatch/overview.png"
                alt="Live BridgeWatch Overview dashboard showing SRN historical records, synthetic SHM channels, and USGS ComCat provenance panels."
                moduleName="BridgeWatch · 01 Overview Workspace"
                provenanceTag="Deployed Prototype"
                caption="Primary BridgeWatch interface classifying synthetic monitoring, public seismic feeds, and historical SRN inventory records separately."
                priority
              />
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-4">
              <div className="border border-[var(--bw-rule)] bg-[var(--bw-ivory)] p-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--bw-olive)]">
                  Nepal SRN Context &amp; Verified Metrics
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                  Mountain corridors and active Himalayan fault zones amplify the cost of fragmented infrastructure data. BridgeWatch preserves source records verbatim while isolating analytical and synthetic tools.
                </p>

                <dl className="mt-6 space-y-4 border-t border-[var(--bw-rule)] pt-5">
                  {VERIFIED_PLATFORM_METRICS.map((metric) => (
                    <div key={metric.label} className="border-b border-[var(--bw-rule)] pb-3 last:border-b-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-4">
                        <dt className="text-xs font-medium text-[var(--bw-charcoal)]">
                          {metric.label}
                        </dt>
                        <dd className="font-mono text-lg font-medium text-[var(--bw-terracotta)]">
                          {metric.value}
                        </dd>
                      </div>
                      <p className="mt-1 text-[11px] leading-normal text-[var(--bw-charcoal-soft)]">
                        {metric.note}
                      </p>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  href="/bridgewatch"
                  className="inline-flex items-center justify-between bg-[var(--bw-charcoal)] px-5 py-3.5 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-ivory)] transition-colors hover:bg-[var(--bw-terracotta)]"
                >
                  <span>Read Full Technical Case Study</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={SITE_CONFIG.livePlatformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between border border-[var(--bw-charcoal)] px-5 py-3.5 font-mono text-xs uppercase tracking-[0.12em] transition-colors hover:bg-[var(--bw-sandstone)]/45"
                >
                  <span>Launch bridgewatch-src.vercel.app</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <PlatformScreenshot
              src="/images/bridgewatch/national-bridge-intelligence.png"
              alt="BridgeWatch National Bridge Intelligence Leaflet map displaying SRN bridge coordinates in Nepal."
              moduleName="02 National Bridge Intelligence"
              provenanceTag="Open Data Nepal · CC BY 4.0"
              caption="Source-reported bridge points rendered on OpenStreetMap tiles (1,693 coordinates; not field-verified)."
            />
            <PlatformScreenshot
              src="/images/bridgewatch/structural-simulator.png"
              alt="BridgeWatch 3D Structural Simulator showing deflected beam geometry under point and uniform loads."
              moduleName="04 3D Structural Simulator"
              provenanceTag="Euler–Bernoulli Analytical Model"
              caption="Interactive Three.js deflected beam coupled directly to closed-form shear, bending moment, and static deflection solver."
            />
          </div>
        </div>
      </section>

      {/* STUDIO CAPABILITIES */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--bw-rule)] pb-8 md:flex-row md:items-end">
          <div>
            <div className="eyebrow-label">Core Disciplines</div>
            <h2 className="mt-3 font-serif text-4xl leading-tight">
              Where civil mechanics meets computational clarity.
            </h2>
          </div>
          <Link
            href="/capabilities"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] underline underline-offset-4 hover:text-[var(--bw-terracotta)]"
          >
            Explore all capabilities
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-px border border-[var(--bw-rule)] bg-[var(--bw-rule)] md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((cap) => (
            <div key={cap.id} className="flex flex-col justify-between bg-[var(--bw-ivory)] p-7">
              <div>
                <div className="font-mono text-xs text-[var(--bw-terracotta)]">{cap.index}</div>
                <h3 className="mt-3 font-serif text-2xl">{cap.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                  {cap.summary}
                </p>
              </div>
              <p className="mt-6 border-t border-[var(--bw-rule)] pt-3 font-mono text-[11px] text-[var(--bw-olive)]">
                {cap.platformReference}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* RESEARCH & INSIGHTS */}
      <section className="border-t border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-[var(--bw-rule)] pb-8 md:flex-row md:items-end">
            <div>
              <div className="eyebrow-label">Research &amp; Technical Writing</div>
              <h2 className="mt-3 font-serif text-4xl leading-tight">
                Notes on structural modelling, telemetry &amp; data provenance.
              </h2>
            </div>
            <Link
              href="/research"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] underline underline-offset-4 hover:text-[var(--bw-terracotta)]"
            >
              View publication archive
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {featuredArticles.map((article) => (
              <article
                key={article.slug}
                className="flex flex-col justify-between border border-[var(--bw-rule)] bg-[var(--bw-ivory)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                    <span className="text-[var(--bw-olive)]">{article.category}</span>
                    <span className="text-[var(--bw-terracotta)]">{article.kind}</span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl leading-snug">
                    <Link href={`/research/${article.slug}`} className="hover:text-[var(--bw-terracotta)]">
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                    {article.subtitle}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[var(--bw-rule)] pt-4 font-mono text-xs text-[var(--bw-charcoal-soft)]">
                  <span>{article.readingTime}</span>
                  <Link
                    href={`/research/${article.slug}`}
                    className="inline-flex items-center gap-1 text-[var(--bw-charcoal)] hover:text-[var(--bw-terracotta)]"
                  >
                    Read
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING INVITATION */}
      <section className="border-t border-[var(--bw-rule)] bg-[var(--bw-charcoal)] py-20 text-[var(--bw-ivory)] lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--bw-sandstone)]">
              Collaboration &amp; Research Dialogue
            </div>
            <h2 className="mt-3 font-serif text-4xl leading-tight text-[var(--bw-ivory)] sm:text-5xl">
              Good engineering begins with better questions.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--bw-sandstone)]/90">
              We welcome technical dialogue with structural engineers, researchers, students, and public infrastructure teams across Nepal and internationally.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[var(--bw-ivory)] px-6 py-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-charcoal)] transition-colors hover:bg-[var(--bw-sandstone)]"
          >
            Initiate a discussion
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
