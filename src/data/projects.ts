export type WorkCategory =
  | 'Infrastructure Intelligence'
  | 'Structural Engineering'
  | 'Engineering Software'
  | 'Research and Development'
  | 'Computational Modelling'
  | 'Geospatial Technology';

export type ProjectStatus = 'Live Research Platform' | 'Research Concept';

export interface ProjectRecord {
  slug: string;
  title: string;
  subtitle: string;
  category: WorkCategory;
  secondaryCategories: WorkCategory[];
  status: ProjectStatus;
  scopeNote: string;
  timeframe: string;
  href: string;
  overview: string;
  problem: string;
  engineeringContext: string;
  objectives: string[];
  methodology: string[];
  tools: string[];
  findings: string[];
  limitations: string[];
  visualDocumentation: {
    src: string;
    alt: string;
    caption: string;
    attribution?: string;
    isPlatformShot?: boolean;
  }[];
  metrics?: { label: string; value: string }[];
  externalLinks?: { label: string; href: string }[];
}

export const WORK_CATEGORIES: readonly WorkCategory[] = [
  'Infrastructure Intelligence',
  'Structural Engineering',
  'Engineering Software',
  'Research and Development',
  'Computational Modelling',
  'Geospatial Technology',
];

export const PROJECTS: ProjectRecord[] = [
  {
    slug: 'bridgewatch-platform',
    title: 'BridgeWatch — Nepal Bridge Intelligence & SHM Platform',
    subtitle:
      'Flagship engineering platform integrating historical SRN bridge records, Euler–Bernoulli 3D beam mechanics, synthetic multi-channel SHM research, and regional seismic context.',
    category: 'Infrastructure Intelligence',
    secondaryCategories: [
      'Structural Engineering',
      'Engineering Software',
      'Research and Development',
      'Computational Modelling',
      'Geospatial Technology',
    ],
    status: 'Live Research Platform',
    scopeNote: 'Deployed open engineering prototype — historical source records & synthetic SHM.',
    timeframe: '2026 — Active Development',
    href: '/bridgewatch',
    overview:
      'BridgeWatch unifies 1,706 normalized historical Strategic Road Network (SRN) bridge records from Nepal with an interactive Three.js Euler–Bernoulli structural beam simulator, an eight-channel synthetic Structural Health Monitoring environment, seven seeded experiments (EXP-01 through EXP-07), and live USGS ComCat regional seismicity context.',
    problem:
      'Public civil infrastructure records across mountainous regions are frequently scattered across static PDFs, CSV snapshots with inconsistent coordinate encodings, and disconnected research scripts without transparent provenance.',
    engineeringContext:
      'Nepal’s Strategic Road Network spans flood-prone Terai rivers, steep mid-hill gorges, and active Himalayan seismic belts. Before field instrumentation or predictive modeling can be trusted, engineers need tools that keep historical inventory records, idealized mechanical calculations, external hazard feeds, and synthetic sensor benchmarks strictly separated.',
    objectives: [
      'Ingest and validate the Open Data Nepal / DoR SRN bridge dataset with deterministic IDs, strict RFC 4180 CSV parsing, and SHA-256 provenance tracking.',
      'Provide interactive geospatial exploration and bridge profiles without inventing missing measurements or unverified locations.',
      'Implement an analytical simply supported beam simulator driven directly by closed-form Euler–Bernoulli shear, moment, and deflection equations.',
      'Evaluate SHM anomaly detection, temporal persistence, and temperature compensation trade-offs in reproducible seeded synthetic benchmarks.',
    ],
    methodology: [
      'Strict ingestion pipeline with duplicate-source rejection, DMS/decimal coordinate parsing, and explicit incomplete-record flagging.',
      'Closed-form analytical beam solver supporting single point loads, uniformly distributed loads, moving axle envelopes, and Three.js 3D geometry displacement.',
      'Deterministic 32-bit seeded synthetic time-series generator across eight channels with Z-score thresholding, persistence runs, and OLS temperature residual compensation.',
    ],
    tools: [
      'Next.js 16 (App Router)',
      'React 19',
      'TypeScript',
      'Three.js',
      'Leaflet & OpenStreetMap',
      'USGS FDSN ComCat API',
      'Vitest',
      'Vercel',
    ],
    findings: [
      '1,706 of 1,709 raw SRN rows are accepted (3 duplicate source IDs rejected; 1,693 carry source-reported WGS-84 coordinates; 13 remain missing coordinates).',
      'In EXP-01 (seed 7, 1.5σ without persistence), normal synthetic evaluation produces 39/400 false alarms (9.75%); consecutive-step persistence suppresses transient excursions at the cost of measurable detection delay (EXP-05).',
      'In EXP-07 synthetic diagnostics, matched OLS temperature compensation reduces average false alarms from 6.24 to 1.78 while moving anomaly detection rate from 98.89% to 93.61%, demonstrating why calibration accuracy and normalization scaling must be inspected together.',
    ],
    limitations: [
      'The SRN dataset reflects a historical snapshot (DoR SSRN 2015/16 via Open Data Nepal) and is not a comprehensive or field-verified national census.',
      'The 3D beam simulator computes idealized prismatic Euler–Bernoulli responses from user-entered SI inputs and is not calibrated to any physical SRN bridge.',
      'All eight SHM telemetry channels are synthetic software signals; no physical field sensors are connected and USGS earthquake feeds do not establish asset damage.',
    ],
    visualDocumentation: [
      {
        src: '/images/bridgewatch/overview.png',
        alt: 'BridgeWatch platform overview screen showing active workspace metrics and provenance banners.',
        caption: 'Overview workspace separating SRN historical records, synthetic SHM telemetry, and USGS seismicity.',
        isPlatformShot: true,
      },
      {
        src: '/images/bridgewatch/national-bridge-intelligence.png',
        alt: 'BridgeWatch National Bridge Intelligence Leaflet map displaying SRN bridge locations across Nepal.',
        caption: 'National Bridge Intelligence map plotting 1,693 source-reported SRN coordinates on OpenStreetMap tiles.',
        isPlatformShot: true,
      },
      {
        src: '/images/bridgewatch/structural-simulator.png',
        alt: 'BridgeWatch 3D Structural Simulator showing deformed Euler-Bernoulli beam and shear/moment diagrams.',
        caption: '3D Structural Simulator pairing Three.js deformed geometry with analytical V(x), M(x), and δ(x) plots.',
        isPlatformShot: true,
      },
    ],
    metrics: [
      { label: 'Accepted SRN records', value: '1,706' },
      { label: 'Source coordinates', value: '1,693' },
      { label: 'Virtual telemetry channels', value: '8' },
      { label: 'Seeded experiments', value: 'EXP-01..07' },
    ],
    externalLinks: [
      { label: 'Launch live platform', href: 'https://bridgewatch-src.vercel.app/' },
      { label: 'Inspect GitHub repository', href: 'https://github.com/dripshakbachhar/BridgeWatch' },
    ],
  },
  {
    slug: 'himalayan-continuous-span-bench',
    title: 'Continuous-Span & Box-Girder Parametric Bench',
    subtitle:
      'Conceptual analytical extension investigating multi-span influence lines and thermal gradient curvature beyond simply supported beam assumptions.',
    category: 'Structural Engineering',
    secondaryCategories: ['Computational Modelling', 'Research and Development'],
    status: 'Research Concept',
    scopeNote: 'Research Concept — architectural specification stage; not yet released in BridgeWatch production.',
    timeframe: 'Exploratory Research Concept',
    href: '/work/himalayan-continuous-span-bench',
    overview:
      'A research concept exploring matrix stiffness and three-moment formulations for multi-span river crossings common along Nepal’s East–West and mid-hill highways, extending BridgeWatch’s single-span Euler–Bernoulli module.',
    problem:
      'Many medium-to-long-span highway bridges in mountainous terrain rely on continuous girder or box-girder superstructures over intermediate piers, where interior support hogging moments and differential settlement govern behavior differently from simply supported spans.',
    engineeringContext:
      'Nepal’s major river crossings—often spanning braided gravel floodplains or deep bedrock gorges—experience coupled live vehicle loads, scour-induced pier settlement hypotheses, and diurnal thermal gradients across deck depth.',
    objectives: [
      'Formulate a lightweight browser-executable 1D frame/beam matrix solver supporting unequal adjacent span lengths.',
      'Model uniform support settlement sensitivity alongside moving axle load envelopes.',
      'Maintain strict pedagogical separation between idealized elastic beam calculations and code-compliant bridge design checks.',
    ],
    methodology: [
      'Euler–Bernoulli Hermite cubic element stiffness assembly in TypeScript without external solver binaries.',
      'Symbolic comparison against closed-form simply supported benchmarks implemented in src/engineering/beam.ts.',
    ],
    tools: ['TypeScript', 'Matrix Stiffness Formulation', 'Euler–Bernoulli Mechanics', 'Vitest'],
    findings: [
      'Concept definition verified against existing single-span moving-load envelope contracts in BridgeWatch; solver implementation remains unstarted and unvalidated against field load tests.',
    ],
    limitations: [
      'Concept stage only: no production UI, nonlinear material behavior, cracked-section concrete stiffness, or code load combinations are implemented.',
    ],
    visualDocumentation: [
      {
        src: '/images/bridgewatch/structural-simulator.png',
        alt: 'Baseline single-span 3D structural simulator in BridgeWatch serving as foundation for this concept.',
        caption: 'Existing single-span BridgeWatch simulator providing the baseline moving-load and 3D visualization architecture.',
        isPlatformShot: true,
      },
    ],
  },
  {
    slug: 'nepal-multi-hazard-provenance-schema',
    title: 'Multi-Hazard Provenance & Hydrology Integration Protocol',
    subtitle:
      'Research initiative defining non-scraped API governance, spatial matching uncertainty, and evidentiary separation for Nepali hydrological and disaster portals.',
    category: 'Geospatial Technology',
    secondaryCategories: ['Infrastructure Intelligence', 'Engineering Software'],
    status: 'Research Concept',
    scopeNote: 'Research Concept — documented source governance specification from docs/NEPAL-DATA-SOURCES.md.',
    timeframe: 'Data Governance Research',
    href: '/work/nepal-multi-hazard-provenance-schema',
    overview:
      'A structured engineering data-governance design investigating how external hydrological, rainfall, and road-watch portals (such as BIPAD Portal and DHM Nepal) could be integrated alongside static bridge registries only after explicit license, API, and spatial-uncertainty verification.',
    problem:
      'Mixing public disaster dashboards, scraped HTML feeds, and bridge coordinate tables easily creates false authority—implying a river gauge anomaly proves bridge scour or structural distress.',
    engineeringContext:
      'BridgeWatch’s Nepal Data Source Register explicitly classifies BIPAD Portal, DHM request-gated meteorological datasets, National Geoportal layers, and LocalBoundaries GeoJSON as unintegrated candidates pending documented redistribution terms.',
    objectives: [
      'Define hard TypeScript contract gates requiring license, fetch timestamp, staleness window, and spatial distance bounds before rendering external feeds.',
      'Enforce explicit separation between basin-scale hydrological context and asset-level structural safety conclusions.',
    ],
    methodology: [
      'Extending BridgeWatch’s existing USGS ComCat feed status architecture (fresh, stale, unavailable states) to multi-source adapters.',
      'Prohibiting HTML scraping as a substitute for documented programmatic endpoints.',
    ],
    tools: ['TypeScript', 'GeoJSON / EPSG:4326', 'USGS ComCat Architecture', 'Provenance Metadata'],
    findings: [
      'Provenance gating patterns are active for USGS ComCat and Open Data Nepal SRN ingestion; BIPAD and DHM integrations remain deliberately disabled until formal access terms exist.',
    ],
    limitations: [
      'No automated flood, rainfall, scour, or road-closure feed is currently operational or verified.',
    ],
    visualDocumentation: [
      {
        src: '/images/bridgewatch/events-hazards.png',
        alt: 'BridgeWatch Events and Hazards view displaying live USGS ComCat regional earthquake context.',
        caption: 'Existing USGS ComCat regional hazard panel in BridgeWatch demonstrating explicit source boundaries.',
        isPlatformShot: true,
      },
    ],
  },
  {
    slug: 'synthetic-to-field-shm-calibration-framework',
    title: 'Synthetic-to-Field SHM Calibration & Mismatch Protocol',
    subtitle:
      'Research initiative extending EXP-07 normalization sensitivity analyses toward multi-seasonal environmental regression testing.',
    category: 'Research and Development',
    secondaryCategories: ['Computational Modelling', 'Structural Engineering'],
    status: 'Research Concept',
    scopeNote: 'Research Concept — extending documented EXP-07 normalization and coefficient mismatch work.',
    timeframe: 'Methodological Research',
    href: '/work/synthetic-to-field-shm-calibration-framework',
    overview:
      'Building directly on BridgeWatch EXP-07 findings, this research initiative outlines controlled normalization protocols so raw baselines and OLS-compensated residual pipelines can be compared without confounding normalization-scale differences.',
    problem:
      'As documented in BridgeWatch docs/EXP-07.md, raw baseline standardization (10% baseline-std floor) and residual standardization (1e-9 numerical floor) shift effective threshold sensitivity independently of thermal regression.',
    engineeringContext:
      'In Himalayan and subtropical corridors with wide daily and seasonal temperature swings, naive thermal subtraction can either leave false alarms unmitigated when coefficients drift or partially mask genuine stiffness loss.',
    objectives: [
      'Design held-scale comparison matrices isolating thermal regression effects from residual normalization scale effects.',
      'Prepare pre-deployment acceptance gates requiring documented field ground truth prior to any bridge-specific claims.',
    ],
    methodology: [
      'Seeded deterministic Monte Carlo sweeps extending src/engineering/experiments.ts.',
      'Sensitivity evaluation across varying calibration window lengths (30, 50, 100, 500 samples) and non-linear thermal assumptions.',
    ],
    tools: ['TypeScript', 'OLS Regression', 'Z-Score Statistics', 'Vitest'],
    findings: [
      'Baseline EXP-07 diagnostics confirm matched vs. mismatched coefficient behavior in synthetic runs; controlled fixed-scale sensitivity experiments are scoped as follow-up work.',
    ],
    limitations: [
      'Applies exclusively to deterministic synthetic signal models until paired with instrumented field bridge datasets.',
    ],
    visualDocumentation: [
      {
        src: '/images/bridgewatch/research-laboratory.png',
        alt: 'BridgeWatch Research Laboratory interface displaying EXP-01 through EXP-07 and interactive EXP-07 plots.',
        caption: 'BridgeWatch Research Laboratory executing seeded synthetic experiments EXP-01 through EXP-07.',
        isPlatformShot: true,
      },
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
