export interface CapabilitySection {
  id: string;
  index: string;
  title: string;
  summary: string;
  engineeringApplication: string;
  methodsAndArtifacts: string[];
  platformReference: string;
}

export const CAPABILITIES: CapabilitySection[] = [
  {
    id: 'structural-engineering',
    index: '01',
    title: 'Structural Engineering Research',
    summary:
      'Analytical mechanics, boundary-condition formulation, load-effect evaluation, and disciplined physical interpretation.',
    engineeringApplication:
      'Rather than treating geometry as decorative 3D graphics, we derive structural response directly from governing equilibrium and flexural compatibility equations. In BridgeWatch, every displaced deck coordinate, support reaction, shear diagram V(x), and bending moment diagram M(x) flows from deterministic Euler–Bernoulli mechanics under explicit prismatic and boundary assumptions.',
    methodsAndArtifacts: [
      'Closed-form simply supported beam reactions, piecewise shear, and bending moment integration',
      'Static flexural deflection δ(x) and slope zero-finding via bisection for true extrema positioning',
      'Multi-axle moving-load envelope sweeps across user-defined spatial increments',
      'Clear separation between illustrative analytical sensitivity studies and code-based design certification',
    ],
    platformReference: 'Implemented in src/engineering/beam.ts and tested in src/tests/beam.test.ts',
  },
  {
    id: 'bridge-engineering',
    index: '02',
    title: 'Bridge Engineering & Asset Systems',
    summary:
      'Structured bridge taxonomies, span-length and structural-type normalization, and transparent distinction between inventory metadata and physical condition.',
    engineeringApplication:
      'Meaningful bridge engineering begins with knowing what an inventory actually records—and what it omits. Highway inventories across mountainous networks contain legacy naming variations, mixed DMS/decimal coordinates, and missing deck widths or construction dates. Our workflows preserve those gaps explicitly rather than silently fabricating parameters.',
    methodsAndArtifacts: [
      'Normalization across RCC, PSC, steel truss, suspension, Bailey, timber, and composite bridge descriptors',
      'Deterministic separation between static inventory attributes, inspection records, and monitoring telemetry',
      'Strict verified-record overwrite guards preventing automated imports from clobbering field confirmations',
      'Documented record-level photographic attribution (e.g., CC BY-SA Koshi Barrage documentation)',
    ],
    platformReference: 'Implemented in src/registry/validation.ts and src/registry/adapters/openDataNepalSrn.ts',
  },
  {
    id: 'infrastructure-intelligence',
    index: '03',
    title: 'Infrastructure Intelligence & Provenance',
    summary:
      'Turning heterogeneous public datasets, geospatial layers, and external feeds into auditable, source-aware decision-support environments.',
    engineeringApplication:
      'Civil engineers cannot rely on dashboards that blur historical snapshots, synthetic simulations, and live feeds together. Our architecture attaches explicit provenance classes, retrieval timestamps, cryptographic SHA-256 file checksums, and coverage limits to every displayed record.',
    methodsAndArtifacts: [
      'RFC 4180 strict CSV ingestion with explicit malformed-row and duplicate-ID diagnostics',
      'Immutable raw-source manifests capturing retrieval timestamps, license metadata, and SHA-256 digests',
      'Dedicated source register contrasting historical CC BY 4.0 inventories against public USGS feeds and unintegrated candidates',
      'Evidence-grounded query tooling designed to surface record uncertainty rather than invent answers',
    ],
    platformReference: 'Implemented in src/registry/ingestSrn.ts and documented in docs/NEPAL-DATA-SOURCES.md',
  },
  {
    id: 'structural-health-monitoring',
    index: '04',
    title: 'Structural Health Monitoring Research',
    summary:
      'Multi-channel sensor concepts, baseline Z-score standardization, consecutive persistence logic, and cross-sensor corroboration.',
    engineeringApplication:
      'Before field sensors are ever mounted on a bridge pier or girder, monitoring algorithms must be stress-tested against noise, seasonal temperature drift, intermittent dropouts, and competing anomaly shapes. BridgeWatch provides a deterministic eight-channel virtual array to measure false-alarm vs. detection-delay trade-offs.',
    methodsAndArtifacts: [
      'Eight synthetic channels spanning acceleration (m/s²), microstrain (με), pier tilt (°), deck displacement (mm), and temperature (°C)',
      'Statistical calibration baseline evaluation and absolute Z-score anomaly flagging',
      'Consecutive-step temporal persistence filters suppressing isolated single-point noise spikes',
      'Component-level cross-sensor corroboration distinguishing localized sensor faults from structural patterns',
    ],
    platformReference: 'Implemented across src/engineering/anomaly.ts, persistence.ts, correlation.ts, and generator.ts',
  },
  {
    id: 'computational-engineering',
    index: '05',
    title: 'Computational Engineering & Simulation Software',
    summary:
      'Browser-native scientific computing in strict TypeScript, reproducible seeded models, and real-time 3D structural visualization.',
    engineeringApplication:
      'Technical web platforms should execute deterministic physics and statistical pipelines reliably on standard client hardware without opaque black boxes. We architect decoupled pure-TypeScript engineering cores paired with Three.js 3D scenes, vector SVG engineering plots, and reproducible CSV/JSON telemetry exports.',
    methodsAndArtifacts: [
      'Strict TypeScript numerical kernels separated cleanly from React presentation components',
      'Three.js 3D beam geometry driven directly by calculated flexural displacements and response color maps',
      'Deterministic 32-bit PRNG experiment execution guaranteeing byte-for-byte repeatable benchmark outputs',
      'Client-safe validation boundaries rejecting non-finite, out-of-range, or contradictory physical inputs',
    ],
    platformReference: 'Implemented in src/components/engineering/BeamScene3D.tsx and src/engineering/',
  },
  {
    id: 'research-and-development',
    index: '06',
    title: 'Applied Research & Documentation',
    summary:
      'Controlled numerical experimentation, reproducible test suites, explicit methodological limitations, and open technical writing.',
    engineeringApplication:
      'Engineering credibility depends on stating what a model does not prove. Our research methodology documents exact seeds, parameter sweeps, edge cases, and normalization caveats—such as demonstrating how temperature compensation coefficient mismatch alters both false alarms and anomaly detection rates in EXP-07.',
    methodsAndArtifacts: [
      'Seven formal synthetic experiments (EXP-01 through EXP-07) codified directly inside automated test suites',
      'Explicit methodology write-ups recording known confounding effects and scale-floor sensitivity',
      'External public catalog separation ensuring regional seismicity overlays never masquerade as asset damage verdicts',
      'Open-source inspection enabling external engineers and researchers to audit every threshold and seed',
    ],
    platformReference: 'Codified in src/engineering/experiments.ts, src/tests/experiments.test.ts, and docs/EXP-07.md',
  },
];
