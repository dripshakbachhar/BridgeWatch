import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import {
  BeamMechanicsDiagram,
  ProvenanceFlowDiagram,
} from '@/components/common/EngineeringDiagrams';
import PlatformScreenshot from '@/components/common/PlatformScreenshot';
import { BRIDGEWATCH_CASE_STUDY } from '@/data/caseStudy';

export const metadata: Metadata = {
  title: 'Flagship Platform Case Study',
  description:
    'Technical case study of the deployed BridgeWatch platform: Nepal SRN inventory (1,706 records), Three.js Euler–Bernoulli 3D beam simulator, 8-channel synthetic SHM, EXP-01–07, and USGS ComCat context.',
};

const SECTION_ANCHORS = [
  { id: 'section-a', label: 'A · Infrastructure Problem' },
  { id: 'section-b', label: 'B · National Bridge Intelligence' },
  { id: 'section-c', label: 'C · 3D Structural Simulator' },
  { id: 'section-d', label: 'D · Structural Health Monitoring' },
  { id: 'section-e', label: 'E · Research Laboratory' },
  { id: 'section-f', label: 'F · Environmental Intelligence' },
  { id: 'section-g', label: 'G · Technical Architecture' },
  { id: 'section-h', label: 'H · Future Direction' },
];

export default function BridgeWatchCaseStudyPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
      {/* CASE STUDY HEADER */}
      <header className="border-b border-[var(--bw-rule)] pb-12">
        <div className="eyebrow-label">{BRIDGEWATCH_CASE_STUDY.eyebrow}</div>
        <h1 className="mt-4 max-w-4xl font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
          {BRIDGEWATCH_CASE_STUDY.title}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[var(--bw-charcoal-soft)]">
          {BRIDGEWATCH_CASE_STUDY.summary}
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={BRIDGEWATCH_CASE_STUDY.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[var(--bw-charcoal)] px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-ivory)] hover:bg-[var(--bw-terracotta)]"
          >
            Open Live Platform
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={BRIDGEWATCH_CASE_STUDY.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[var(--bw-charcoal)] px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] hover:bg-[var(--bw-sandstone)]/45"
          >
            Inspect GitHub Repository
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Sticky-friendly jump index */}
        <nav aria-label="Case study sections" className="mt-10 flex flex-wrap gap-2">
          {SECTION_ANCHORS.map((anchor) => (
            <a
              key={anchor.id}
              href={`#${anchor.id}`}
              className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] px-3 py-1.5 font-mono text-[11px] text-[var(--bw-charcoal)] hover:border-[var(--bw-charcoal)]"
            >
              {anchor.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-12 space-y-20">
        {/* SECTION A — THE INFRASTRUCTURE PROBLEM */}
        <section id="section-a" className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="eyebrow-label">Section A · Context &amp; Motivation</div>
            <h2 className="mt-3 font-serif text-3xl leading-snug">
              The infrastructure problem: fragmented records and silent assumptions.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
              BridgeWatch does not claim to solve Nepal’s physical bridge maintenance or inspection challenges. Instead, it investigates how digital infrastructure tools can surface engineering evidence clearly—without hiding historical data limitations behind polished dashboards.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                title: 'Fragmented bridge records',
                body: 'Inventory snapshots frequently sit inside legacy tables with mixed coordinate notation, unstandardized bridge type abbreviations, and missing construction or width fields.',
              },
              {
                title: 'Information & verification gaps',
                body: 'Historical Strategic Road Network listings are not equivalent to live field inspections. Treating unverified source spreadsheets as current physical truth risks misallocation.',
              },
              {
                title: 'Value of structural modelling',
                body: 'Explicit equilibrium mechanics allow students and researchers to inspect how span, flexural rigidity EI, and moving axle loads change shear, moment, and deflection.',
              },
              {
                title: 'Monitoring research & provenance',
                body: 'SHM detection thresholds and environmental compensation models need transparent seeded testing long before field claims are made.',
              },
            ].map((item) => (
              <div key={item.title} className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-5">
                <h3 className="font-serif text-xl">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION B — NATIONAL BRIDGE INTELLIGENCE */}
        <section id="section-b" className="border-t border-[var(--bw-rule)] pt-16">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5">
              <div className="eyebrow-label">Section B · Historical Registry &amp; GIS</div>
              <h2 className="mt-3 font-serif text-3xl leading-snug">
                National Bridge Intelligence &amp; SRN Workspace
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                Using a strict RFC 4180 CSV parser and verifiable SHA-256 manifest, BridgeWatch ingests the Open Data Nepal Strategic Road Network snapshot attributed to the Department of Roads (DoR SSRN 2015/16, CC BY 4.0).
              </p>
              <p className="mt-3 border-l-2 border-[var(--bw-terracotta)] pl-4 text-sm font-medium text-[var(--bw-charcoal)]">
                Important limitation: the 1,693 coordinates shown on the OpenStreetMap Leaflet explorer are source-reported historical coordinates and are not independently field-verified. Missing width and construction years are kept null rather than estimated.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-3">
                {BRIDGEWATCH_CASE_STUDY.srnStats.map((stat) => (
                  <div key={stat.label} className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-3.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--bw-olive)]">
                      {stat.label}
                    </dt>
                    <dd className="mt-1 font-serif text-2xl">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="min-w-0 space-y-6 lg:col-span-7">
              <PlatformScreenshot
                src="/images/bridgewatch/national-bridge-intelligence.png"
                alt="BridgeWatch National Bridge Intelligence screen showing Leaflet OpenStreetMap explorer with Nepal SRN bridge coordinates."
                moduleName="02 · National Bridge Intelligence"
                provenanceTag="1,693 Source Coordinates · Unverified"
                caption="Geographic exploration filtered by province, district, structural type, and source ID with explicit attribution."
              />
              <PlatformScreenshot
                src="/images/bridgewatch/bridge-workspace.png"
                alt="BridgeWatch Bridge Workspace view listing paginated SRN bridge rows, bridge profile details, and side-by-side comparison."
                moduleName="03 · Bridge Workspace"
                provenanceTag="Historical Source Snapshot"
                caption="Paginated registry browser, side-by-side record comparison, and documented Wikimedia Commons image attribution solely where verified."
              />
            </div>
          </div>

          <div className="mt-8">
            <ProvenanceFlowDiagram />
          </div>
        </section>

        {/* SECTION C — 3D STRUCTURAL SIMULATOR */}
        <section id="section-c" className="border-t border-[var(--bw-rule)] pt-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <PlatformScreenshot
                src="/images/bridgewatch/structural-simulator.png"
                alt="BridgeWatch 3D Structural Simulator displaying Three.js deformed prismatic beam and load arrows."
                moduleName="04 · 3D Structural Simulator"
                provenanceTag="Illustrative · Not Calibrated Digital Twin"
                caption="Three.js 3D structural response driven directly by closed-form Euler–Bernoulli deflection samples δ(x)."
              />
            </div>
            <div className="lg:col-span-5">
              <div className="eyebrow-label">Section C · Analytical Mechanics</div>
              <h2 className="mt-3 font-serif text-3xl leading-snug">
                3D Structural Simulator powered by Euler–Bernoulli beam theory.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                Every rendered 3D deflection curve, support reaction, shear-force diagram, and bending-moment diagram is calculated analytically from user-supplied SI parameters inside <code>src/engineering/beam.ts</code>. Selecting an SRN bridge record provides context only—the mechanical parameters remain illustrative and are never assumed to match an uninspected bridge cross-section.
              </p>

              <div className="mt-6 space-y-4">
                {BRIDGEWATCH_CASE_STUDY.beamCapabilities.map((item) => (
                  <div key={item.label} className="border-b border-[var(--bw-rule)] pb-3 last:border-b-0">
                    <h3 className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--bw-terracotta)]">
                      {item.label}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--bw-charcoal-soft)]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <BeamMechanicsDiagram />
          </div>
        </section>

        {/* SECTION D — STRUCTURAL HEALTH MONITORING */}
        <section id="section-d" className="border-t border-[var(--bw-rule)] pt-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5">
              <div className="eyebrow-label">Section D · Virtual Sensor Telemetry</div>
              <h2 className="mt-3 font-serif text-3xl leading-snug">
                Eight-channel synthetic Structural Health Monitoring environment.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                BridgeWatch models an eight-channel virtual array across deck, beam, pier, and foundation zones under six deterministic scenarios: normal operation, heavy traffic, increased vibration, temperature change, structural anomaly, and sensor failure.
              </p>
              <p className="mt-3 border-l-2 border-[var(--bw-terracotta)] pl-4 text-sm font-medium text-[var(--bw-charcoal)]">
                Explicit clarification: all eight channels are generated by a deterministic 32-bit seeded synthetic simulator for algorithmic research and reproducibility. Zero physical sensors are installed on Nepalese bridges.
              </p>

              <div className="mt-6 overflow-x-auto border border-[var(--bw-rule)]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] font-mono uppercase tracking-[0.08em] text-[var(--bw-olive)]">
                    <tr>
                      <th className="px-3 py-2.5">Channel</th>
                      <th className="px-3 py-2.5">Type</th>
                      <th className="px-3 py-2.5">Zone</th>
                      <th className="px-3 py-2.5">Unit</th>
                      <th className="px-3 py-2.5">Nominal Mean ± SD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--bw-rule)]">
                    {BRIDGEWATCH_CASE_STUDY.telemetryChannels.map((ch) => (
                      <tr key={ch.id} className="bg-[var(--bw-ivory)]">
                        <td className="px-3 py-2 font-mono font-medium">{ch.id}</td>
                        <td className="px-3 py-2">{ch.type}</td>
                        <td className="px-3 py-2 text-[var(--bw-charcoal-soft)]">{ch.component}</td>
                        <td className="px-3 py-2 font-mono">{ch.unit}</td>
                        <td className="px-3 py-2 font-mono">
                          {ch.baselineMean} ± {ch.baselineStd}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-7">
              <PlatformScreenshot
                src="/images/bridgewatch/structural-monitoring.png"
                alt="BridgeWatch Structural Monitoring workspace displaying 8 synthetic channels, Z-score thresholds, persistence runs, and signal traces."
                moduleName="07 · Structural Monitoring"
                provenanceTag="Synthetic Telemetry · Zero Field Sensors"
                caption="Deterministic time-series inspection, persistence filtering, component cross-sensor corroboration, and reproducible CSV export."
              />
            </div>
          </div>
        </section>

        {/* SECTION E — RESEARCH LABORATORY */}
        <section id="section-e" className="border-t border-[var(--bw-rule)] pt-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <div className="eyebrow-label">Section E · Reproducible Benchmarks</div>
              <h2 className="mt-3 font-serif text-3xl leading-snug">
                Research Laboratory: EXP-01 through EXP-07.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                Every threshold, consecutive-step window, and thermal compensation parameter in BridgeWatch is evaluated against fixed 32-bit random seeds inside automated Vitest tests. These experiments benchmark algorithmic behavior on synthetic signals—they do not substitute for field validation on operating infrastructure.
              </p>
            </div>
            <div className="lg:col-span-6">
              <PlatformScreenshot
                src="/images/bridgewatch/research-laboratory.png"
                alt="BridgeWatch Research Laboratory view showing EXP-01 to EXP-07 and EXP-07 interactive environmental compensation."
                moduleName="08 · Research Laboratory"
                provenanceTag="7 Seeded Benchmarks"
                caption="Live Research Laboratory directory paired with interactive EXP-07 matched vs. mismatched thermal compensation analysis."
              />
            </div>
          </div>

          <div className="mt-8 overflow-x-auto border border-[var(--bw-rule)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] font-mono text-xs uppercase tracking-[0.08em] text-[var(--bw-olive)]">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Experiment</th>
                  <th className="px-4 py-3">Experimental Scope</th>
                  <th className="px-4 py-3">Verified Synthetic Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bw-rule)]">
                {BRIDGEWATCH_CASE_STUDY.experiments.map((exp) => (
                  <tr key={exp.id} className="align-top bg-[var(--bw-ivory)]">
                    <td className="px-4 py-3.5 font-mono text-xs font-medium text-[var(--bw-terracotta)]">
                      {exp.id}
                    </td>
                    <td className="px-4 py-3.5 font-medium">{exp.title}</td>
                    <td className="px-4 py-3.5 text-xs leading-relaxed text-[var(--bw-charcoal-soft)]">
                      {exp.focus}
                    </td>
                    <td className="px-4 py-3.5 text-xs leading-relaxed text-[var(--bw-charcoal)]">
                      {exp.keyFinding}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION F — ENVIRONMENTAL INTELLIGENCE */}
        <section id="section-f" className="border-t border-[var(--bw-rule)] pt-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <PlatformScreenshot
                src="/images/bridgewatch/events-hazards.png"
                alt="BridgeWatch Events and Hazards view showing live USGS ComCat regional earthquake catalog and unavailable feed disclosures."
                moduleName="05 · Events & Hazards"
                provenanceTag="USGS FDSN ComCat Feed"
                caption="Regional seismic catalog kept distinct from synthetic monitoring, with unintegrated portals clearly labelled."
              />
            </div>
            <div className="lg:col-span-5">
              <div className="eyebrow-label">Section F · Regional Hazard Context</div>
              <h2 className="mt-3 font-serif text-3xl leading-snug">
                Environmental Intelligence via USGS ComCat.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                BridgeWatch queries the public United States Geological Survey (USGS) FDSN ComCat GeoJSON API across the Nepal regional bounding box (26–31°N, 80–89°E) with explicit live, stale, and unavailable states.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
                Crucially, regional earthquake reports provide macro-seismic situational awareness only—they are never translated into structural damage claims or safety verdicts for any individual bridge, and external flood/river portals (BIPAD, DHM) remain explicitly unintegrated candidates.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION G — TECHNICAL ARCHITECTURE */}
        <section id="section-g" className="border-t border-[var(--bw-rule)] pt-16">
          <div className="eyebrow-label">Section G · Verified Implementation Stack</div>
          <h2 className="mt-3 font-serif text-3xl leading-snug">
            Technical Architecture (audited from repository)
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--bw-charcoal-soft)]">
            Pure TypeScript mathematical and ingestion kernels remain isolated from Next.js client UI views so calculations run identically inside headless Vitest regression suites and interactive browser workspaces.
          </p>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRIDGEWATCH_CASE_STUDY.techStack.map((item) => (
              <div key={item.layer} className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-5">
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-olive)]">
                  {item.layer}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-[var(--bw-charcoal)]">
                  {item.details}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* SECTION H — FUTURE DIRECTION */}
        <section id="section-h" className="border-t border-[var(--bw-rule)] pt-16">
          <div className="border border-[var(--bw-rule)] bg-[var(--bw-ivory-soft)] p-8 lg:p-10">
            <div className="eyebrow-label">Section H · Future Research Roadmap</div>
            <h2 className="mt-3 font-serif text-3xl leading-snug">
              Planned directions—strictly future work, not current capabilities.
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {BRIDGEWATCH_CASE_STUDY.futureDirection.map((item) => (
                <li
                  key={item}
                  className="border-l-2 border-[var(--bw-olive)] bg-[var(--bw-ivory)] px-4 py-3 text-sm text-[var(--bw-charcoal-soft)]"
                >
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-4 border-t border-[var(--bw-rule)] pt-6">
              <a
                href={BRIDGEWATCH_CASE_STUDY.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[var(--bw-charcoal)] px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--bw-ivory)] hover:bg-[var(--bw-terracotta)]"
              >
                Explore bridgewatch-src.vercel.app
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={BRIDGEWATCH_CASE_STUDY.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--bw-charcoal)] px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] hover:bg-[var(--bw-sandstone)]/45"
              >
                View Source on GitHub
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
