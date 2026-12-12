export type ArticleCategory =
  | 'Structural Engineering'
  | 'Bridge Infrastructure'
  | 'Nepal Infrastructure'
  | 'Structural Health Monitoring'
  | 'Computational Modelling'
  | 'Engineering Data Systems'
  | 'Geospatial Infrastructure'
  | 'Civil Engineering Technology';

export type ArticleKind = 'Editorial Article' | 'Technical Explainer';

export interface ArticleEquation {
  label: string;
  formula: string;
  variables: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  equation?: ArticleEquation;
}

export interface ArticleRecord {
  slug: string;
  title: string;
  subtitle: string;
  category: ArticleCategory;
  kind: ArticleKind;
  author: string;
  publishedAt: string;
  readingTime: string;
  diagramKind: 'beam' | 'shm-pipeline' | 'provenance' | 'exp07';
  coverImage: {
    src: string;
    alt: string;
    caption: string;
    attribution?: string;
  };
  sections: ArticleSection[];
  sources: { label: string; url?: string; note: string }[];
}

export const ARTICLE_CATEGORIES: readonly ArticleCategory[] = [
  'Structural Engineering',
  'Bridge Infrastructure',
  'Nepal Infrastructure',
  'Structural Health Monitoring',
  'Computational Modelling',
  'Engineering Data Systems',
  'Geospatial Infrastructure',
  'Civil Engineering Technology',
];

export const ARTICLES: ArticleRecord[] = [
  {
    slug: 'provenance-first-bridge-inventories-nepal',
    title: 'Why Historical Bridge Inventories Require Provenance Before Prediction',
    subtitle:
      'Lessons from normalizing 1,709 raw Strategic Road Network rows across mixed coordinate encodings, duplicate keys, and unverified location attributes.',
    category: 'Nepal Infrastructure',
    kind: 'Technical Explainer',
    author: 'BridgeWatch Engineering Research',
    publishedAt: '2026-12-04',
    readingTime: '6 min read',
    diagramKind: 'provenance',
    coverImage: {
      src: '/images/nepal/koshi-barrage.jpg',
      alt: 'Koshi Barrage control gates crossing in Saptari, Nepal.',
      caption: 'Koshi Barrage (SRN record 10/H001/075) — documented explicitly in BridgeWatch with record-specific Wikimedia Commons licensing.',
      attribution: 'Sarbesh magdh, Wikimedia Commons, CC BY-SA 4.0',
    },
    sections: [
      {
        heading: 'The hidden gap inside public infrastructure spreadsheets',
        paragraphs: [
          'Across mountainous corridors and alluvial floodplains alike, engineers frequently start digital asset projects with legacy CSV tables or scanned ministry registers. On the surface, a table containing nearly two thousand bridge rows appears ready for risk scoring or machine learning. Closer inspection quickly proves otherwise.',
          'When ingesting the Open Data Nepal Strategic Road Network (SRN) snapshot originally compiled from Department of Roads records (SSRN 2015/16), deterministic parsing exposed three duplicated source record IDs, thirteen rows with missing geographic coordinates, absent deck-width and construction-year columns, and mixed degrees-minutes-seconds encodings including superscript characters.',
        ],
      },
      {
        heading: 'Refusing silent repair and fabricated completeness',
        paragraphs: [
          'Many dashboard pipelines silently discard malformed rows, guess missing coordinates from river names, or collapse disparate data classes into a single readiness metric. In civil engineering software, silent repair is worse than visible absence: it hides data uncertainty behind false precision.',
          'BridgeWatch enforces a strict separation of provenance states: raw files are preserved verbatim with SHA-256 checksums, missing dimensions remain null, duplicates emit explicit validation diagnostics, and imported records stay tagged as source-listed and unverified until confirmed independently in the field.',
        ],
      },
      {
        heading: 'From inventory hygiene to defensible engineering analysis',
        paragraphs: [
          'Transparent provenance does not solve physical maintenance deficits on Nepalese highways—only inspections, funding, and engineering judgment can. What disciplined data engineering provides is a reliable boundary between what the historical archive actually states and what an analytical model assumes.',
        ],
      },
    ],
    sources: [
      {
        label: 'Open Data Nepal — List of Main Bridges of SRN',
        url: 'https://opendatanepal.com/dataset/list-of-main-bridges-of-srn',
        note: 'Primary CC BY 4.0 historical inventory snapshot (1,709 raw rows / 1,706 accepted).',
      },
      {
        label: 'BridgeWatch Registry Schema & Source Register',
        url: 'https://github.com/dripshakbachhar/BridgeWatch/blob/main/docs/NEPAL-DATA-SOURCES.md',
        note: 'Documents ingestion rules, data classes, and non-verified boundaries.',
      },
    ],
  },
  {
    slug: 'euler-bernoulli-mechanics-in-interactive-3d',
    title: 'Driving 3D Bridge Visualizations Directly from Euler–Bernoulli Mechanics',
    subtitle:
      'How closed-form equilibrium, piecewise shear and bending moment integration, and bisection extrema keep browser-based 3D beam simulation honest.',
    category: 'Structural Engineering',
    kind: 'Technical Explainer',
    author: 'BridgeWatch Engineering Research',
    publishedAt: '2026-12-06',
    readingTime: '7 min read',
    diagramKind: 'beam',
    coverImage: {
      src: '/images/bridgewatch/structural-simulator.png',
      alt: 'BridgeWatch 3D Structural Simulator displaying deformed Euler-Bernoulli beam geometry and force diagrams.',
      caption: 'Calculated static deflection and bending moment distribution inside the BridgeWatch 3D Structural Simulator.',
    },
    sections: [
      {
        heading: 'Why engineering graphics should never be decoupled curves',
        paragraphs: [
          'Educational and preliminary structural tools sometimes animate deflected shapes using arbitrary sine curves unrelated to user-entered stiffness or load positions. While visually pleasing, decoupled geometry misleads students and practitioners whenever concentrated axle loads act asymmetrically along a span.',
          'In BridgeWatch’s beam simulator module, every Three.js mesh vertex is computed from exact analytical Euler–Bernoulli beam equations for a prismatic simply supported span carrying combined point loads and uniformly distributed loading.',
        ],
        equation: {
          label: 'Euler–Bernoulli Governing Flexural Relation & Uniform-Load Deflection',
          formula: 'E · I · (d⁴δ / dx⁴) = w(x)    |    δ_w(x) = [ w · x · (L³ − 2Lx² + x³) ] / (24 · E · I)',
          variables: 'E = elastic modulus (Pa), I = second moment of area (m⁴), L = span length (m), w = uniform load (N/m), x = axial coordinate (m).',
        },
      },
      {
        heading: 'Superposition and numerical extrema finding',
        paragraphs: [
          'For multi-load combinations—such as an eccentric vehicle axle alongside continuous dead weight—the maximum static deflection rarely coincides cleanly with mid-span. Rather than sampling coarsely, the solver computes the first derivative dδ/dx analytically by superposition and runs an 80-iteration bisection search across [0, L] to locate the zero-slope point.',
          'Similarly, maximum bending moment positions are inspected across support breakpoints and exact zero-shear roots within every load-free interval.',
        ],
      },
      {
        heading: 'Explicit scope limits of idealized beam analysis',
        paragraphs: [
          'A simply supported linear-elastic prismatic beam does not capture continuity over intermediate piers, composite slab action, support bearing flexibility, torsional warping, or cracked reinforced concrete behavior. Keeping those boundaries explicit transforms an interactive 3D simulator from a misleading toy into a trustworthy engineering scratchpad.',
        ],
      },
    ],
    sources: [
      {
        label: 'BridgeWatch Analytical Beam Engine (src/engineering/beam.ts)',
        url: 'https://github.com/dripshakbachhar/BridgeWatch/blob/main/src/engineering/beam.ts',
        note: 'Pure-TypeScript closed-form implementation verified against boundary conditions in beam.test.ts.',
      },
    ],
  },
  {
    slug: 'false-alarms-vs-detection-delay-in-synthetic-shm',
    title: 'False Alarms vs. Detection Delay: Exploring Persistence Filters in Synthetic SHM',
    subtitle:
      'Evaluating why single-sample Z-score thresholds break down under stationary vibration noise and what consecutive-step persistence costs in onset lag.',
    category: 'Structural Health Monitoring',
    kind: 'Technical Explainer',
    author: 'BridgeWatch Engineering Research',
    publishedAt: '2026-12-08',
    readingTime: '5 min read',
    diagramKind: 'shm-pipeline',
    coverImage: {
      src: '/images/bridgewatch/structural-monitoring.png',
      alt: 'BridgeWatch Structural Monitoring eight-channel virtual telemetry and cross-sensor evidence interface.',
      caption: 'Eight-channel deterministic synthetic monitoring workspace evaluating persistence and cross-sensor corroboration.',
    },
    sections: [
      {
        heading: 'Single-sample Z-scores under normal noise',
        paragraphs: [
          'In automated structural health monitoring concepts, normalizing incoming measurements against a baseline mean and standard deviation provides a clean dimensionless excursion metric. Yet even under benign stationary operation, low alert thresholds produce frequent nuisance excursions.',
          'In BridgeWatch EXP-01 (seed 7, 50 calibration samples, 50 evaluation steps across eight synthetic channels totaling 400 evaluations), a 1.5σ threshold with no persistence filter yields 39 false alarms (9.75%). Raising the threshold to 2.0σ lowers false alarms to 3/400 (0.75%), and 3.0σ eliminates false alarms in that seed—but risks missing subtle progressive stiffness drift.',
        ],
        equation: {
          label: 'Standardized Residual Z-Score',
          formula: 'Z_t = (x_t − μ_cal) / max(σ_cal, 0.10 · σ_config)',
          variables: 'x_t = incoming channel measurement, μ_cal / σ_cal = calibration window mean and std, σ_config = nominal baseline std.',
        },
      },
      {
        heading: 'What consecutive-step persistence changes',
        paragraphs: [
          'EXP-04 and EXP-05 require k consecutive evaluation steps to cross threshold τ before triggering an alert. Across EXP-05 synthetic sweeps at 1.5σ, increasing required consecutive points from 1 to 5 reduces the normal-operation false-positive rate from 0.112 down to 0.000, while extending average detection delay on strong injected anomalies from 3.9 steps to 8.6 steps.',
          'These figures apply strictly to the synthetic signal generator; they motivate persistence logic conceptually without establishing operational thresholds for physical bridges.',
        ],
      },
    ],
    sources: [
      {
        label: 'BridgeWatch Experiments Module (EXP-01 through EXP-06)',
        url: 'https://github.com/dripshakbachhar/BridgeWatch/blob/main/src/engineering/experiments.ts',
        note: 'Deterministic 32-bit seeded synthetic benchmarks tested in src/tests/experiments.test.ts.',
      },
    ],
  },
  {
    slug: 'temperature-compensation-coefficient-mismatch-exp07',
    title: 'Temperature Compensation & Coefficient Mismatch: Inside BridgeWatch EXP-07',
    subtitle:
      'Why subtracting environmental thermal trends helps under matched calibration—and how scale floors and parameter mismatch complicate interpretation.',
    category: 'Computational Modelling',
    kind: 'Technical Explainer',
    author: 'BridgeWatch Engineering Research',
    publishedAt: '2026-12-09',
    readingTime: '8 min read',
    diagramKind: 'exp07',
    coverImage: {
      src: '/images/bridgewatch/research-laboratory.png',
      alt: 'BridgeWatch Research Laboratory view executing EXP-07 temperature compensation analysis.',
      caption: 'Live EXP-07 interactive sensitivity controls inside the BridgeWatch Research Laboratory.',
    },
    sections: [
      {
        heading: 'The environmental masking problem in bridge monitoring',
        paragraphs: [
          'Real bridge decks expand, bearings slide, and asphalt moduli soften as ambient temperature cycles daily and seasonally. Those benign thermal strains frequently exceed the early signature of localized cracking or boundary restraint.',
          'BridgeWatch EXP-07 isolates thermal compensation behavior in a controlled synthetic environment by generating series with true temperature coefficients (4, 8, and 12) and evaluating detection under assumed coefficients (0, 4, 8, 12, and 16).',
        ],
        equation: {
          label: 'Residual Standardization Sensitivity (Matched vs. Uncompensated)',
          formula: 'r_t = x_t − α_assumed · (T_t − T_ref)    |    Z_comp = (r_t − μ_r,cal) / max(σ_r,cal, 10⁻⁹)',
          variables: 'α_assumed = assumed thermal coefficient, T_t = deck temperature, μ_r,cal / σ_r,cal = calibration residual statistics.',
        },
      },
      {
        heading: 'Quantified trade-offs and methodological honesty',
        paragraphs: [
          'Under matched coefficients in synthetic EXP-07 sweeps (seeds 7, 17, 27), average normal-scenario false alarms fell from 6.24 to 1.78 (approx. 71.5% reduction), while structural-anomaly detection rate moved from 98.89% to 93.61%. When coefficients were mismatched, false-alarm reduction weakened to 4.90 (21.5%) and anomaly detection dropped to 84.12%.',
          'Just as importantly, BridgeWatch documentation explicitly flags a methodological nuance: uncompensated baselines enforce a 10% nominal-std floor whereas compensated residuals enforce a 1e-9 floor, meaning comparisons capture two complete processing pipelines rather than an isolated regression term alone.',
        ],
      },
    ],
    sources: [
      {
        label: 'EXP-07 Methodology Documentation (docs/EXP-07.md)',
        url: 'https://github.com/dripshakbachhar/BridgeWatch/blob/main/docs/EXP-07.md',
        note: 'Full experimental design, normalization caveat, and reproducible command instructions.',
      },
    ],
  },
  {
    slug: 'seismic-catalogs-vs-asset-damage-evidence',
    title: 'Regional Earthquake Catalogues Are Context, Not Structural Damage Proof',
    subtitle:
      'Designing hazard interfaces around live USGS ComCat feeds while preventing category errors between macro-seismicity and individual bridge safety.',
    category: 'Geospatial Infrastructure',
    kind: 'Editorial Article',
    author: 'BridgeWatch Engineering Research',
    publishedAt: '2026-12-10',
    readingTime: '5 min read',
    diagramKind: 'provenance',
    coverImage: {
      src: '/images/bridgewatch/events-hazards.png',
      alt: 'BridgeWatch Events and Hazards view showing regional USGS earthquake reports and unavailable feed notices.',
      caption: 'Events & Hazards view isolating live USGS ComCat reports from unintegrated flood or road feeds.',
    },
    sections: [
      {
        heading: 'Separating regional observation from bridge-specific assessment',
        paragraphs: [
          'Nepal sits along the active Main Himalayan Thrust. Integrating regional seismicity from the USGS FDSN Event API gives infrastructure researchers useful situational awareness—showing recent crustal events across a defined bounding box alongside historical bridge locations.',
          'However, an earthquake epicentre 40 kilometres from a bridge coordinate reveals nothing by itself about local site amplification, liquefaction potential, pier ductility, scour condition, or post-event serviceability.',
        ],
      },
      {
        heading: 'Communicating staleness and missing feeds cleanly',
        paragraphs: [
          'Good engineering interfaces expose failure and absence openly. BridgeWatch tracks explicit feed states—loading, live, stale, and unavailable—for USGS ComCat while keeping hydrology, rainfall, and road-closure adapters explicitly marked as unintegrated candidates rather than scraping unverified public dashboards.',
        ],
      },
    ],
    sources: [
      {
        label: 'USGS FDSN Event Web Service (ComCat)',
        url: 'https://earthquake.usgs.gov/fdsnws/event/1/',
        note: 'Public GeoJSON seismic catalog integrated for regional situational awareness.',
      },
    ],
  },
  {
    slug: 'browser-native-geospatial-registries-for-engineers',
    title: 'Engineering Software Without Black Boxes: Client-Side Reproducibility in Civil Systems',
    subtitle:
      'Architectural choices behind pairing Next.js App Router, pure TypeScript engineering kernels, and automated scientific regression tests.',
    category: 'Civil Engineering Technology',
    kind: 'Editorial Article',
    author: 'BridgeWatch Engineering Research',
    publishedAt: '2026-12-11',
    readingTime: '6 min read',
    diagramKind: 'beam',
    coverImage: {
      src: '/images/bridgewatch/bridge-workspace.png',
      alt: 'BridgeWatch Bridge Workspace displaying paginated SRN records and comparison tools.',
      caption: 'Bridge Workspace comparing source-listed SRN records side by side with full attribution.',
    },
    sections: [
      {
        heading: 'Keep calculation physics out of UI components',
        paragraphs: [
          'One recurring failure mode in technical web software is scattering formulas across JSX handlers and chart callbacks, making independent verification impossible. BridgeWatch separates every mathematical kernel—beam equilibrium, coordinate parsing, baseline statistics, and OLS temperature regression—into framework-free TypeScript modules.',
          'Those modules run identically under headless Vitest suites in CI and interactively inside the browser on Next.js.',
        ],
      },
      {
        heading: 'Transparent software boundaries build engineering trust',
        paragraphs: [
          'By exporting deterministic telemetry CSVs, printing raw CSV SHA-256 hashes inside the provenance view, and grounding optional AI research summaries strictly in supplied record facts, civil engineering software becomes inspectable rather than opaque.',
        ],
      },
    ],
    sources: [
      {
        label: 'BridgeWatch Repository Architecture',
        url: 'https://github.com/dripshakbachhar/BridgeWatch',
        note: 'Modular separation across src/engineering/, src/registry/, src/data/, and src/components/.',
      },
    ],
  },
];

export function getArticleBySlug(slug: string): ArticleRecord | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}
