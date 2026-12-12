export interface CaseStudyExperiment {
  id: string;
  title: string;
  focus: string;
  keyFinding: string;
}

export interface TelemetryChannelSpec {
  id: string;
  type: string;
  component: string;
  unit: string;
  baselineMean: string;
  baselineStd: string;
}

export const BRIDGEWATCH_CASE_STUDY = {
  title: 'BridgeWatch — Nepal Bridge Intelligence & Structural Health Monitoring Platform',
  eyebrow: 'FLAGSHIP ENGINEERING PLATFORM · CASE STUDY 01',
  liveUrl: 'https://bridgewatch-src.vercel.app/',
  repoUrl: 'https://github.com/dripshakbachhar/BridgeWatch',
  summary:
    'An open-source civil engineering research and infrastructure intelligence platform unifying historical Strategic Road Network (SRN) bridge records, analytical Euler–Bernoulli 3D beam mechanics, synthetic SHM research experiments, and regional USGS seismic context.',
  srnStats: [
    { label: 'Raw CSV Rows Parsed', value: '1,709' },
    { label: 'Accepted Source Records', value: '1,706' },
    { label: 'Source-Reported Coordinates', value: '1,693' },
    { label: 'Records Missing Coordinates', value: '13' },
    { label: 'Duplicate Source IDs Rejected', value: '3' },
    { label: 'Malformation Errors', value: '0' },
  ],
  beamCapabilities: [
    {
      label: 'Structural Idealization',
      detail: 'Simply supported prismatic beam under Euler–Bernoulli flexural theory (small-deflection regime).',
    },
    {
      label: 'Inputs (SI Units)',
      detail: 'Span L (m), elastic modulus E (GPa → Pa), second moment of area I (m⁴), primary & additional point loads P (kN → N), load position a (m), and uniformly distributed load w (kN/m → N/m).',
    },
    {
      label: 'Calculated Outputs',
      detail: 'Support reactions R_A and R_B, piecewise shear force V(x), bending moment M(x), static deflection δ(x), zero-slope extremum via 80-step bisection, and multi-axle moving-load envelopes.',
    },
    {
      label: '3D Visual Coupling',
      detail: 'Three.js geometry vertices displaced directly from calculated δ(x) arrays with selectable undeformed, deformed, side, perspective, and shear/moment/deflection color-mapped views.',
    },
  ],
  telemetryChannels: [
    { id: 'ACC-01', type: 'Accelerometer', component: 'Beam 01 (BEAM-01)', unit: 'm/s²', baselineMean: '1.42', baselineStd: '0.17' },
    { id: 'ACC-02', type: 'Accelerometer', component: 'Pier 02 (PIER-02)', unit: 'm/s²', baselineMean: '1.18', baselineStd: '0.14' },
    { id: 'ACC-03', type: 'Accelerometer', component: 'Pier 03 (PIER-03)', unit: 'm/s²', baselineMean: '1.05', baselineStd: '0.13' },
    { id: 'STR-01', type: 'Strain Gauge', component: 'Beam 01 (BEAM-01)', unit: 'με', baselineMean: '180', baselineStd: '22' },
    { id: 'STR-02', type: 'Strain Gauge', component: 'Beam 02 (BEAM-02)', unit: 'με', baselineMean: '165', baselineStd: '20' },
    { id: 'TLT-01', type: 'Tiltmeter', component: 'Pier 02 (PIER-02)', unit: '°', baselineMean: '0.12', baselineStd: '0.03' },
    { id: 'DSP-01', type: 'Displacement', component: 'Main Deck (DECK-01)', unit: 'mm', baselineMean: '4.5', baselineStd: '0.7' },
    { id: 'TMP-01', type: 'Temperature', component: 'Main Deck (DECK-01)', unit: '°C', baselineMean: '22.0', baselineStd: '1.8' },
  ] satisfies TelemetryChannelSpec[],
  experiments: [
    {
      id: 'EXP-01',
      title: 'Normal Operation & Baseline Stability',
      focus: 'Calibration stability (50 points) and baseline false-alarm rate under normal synthetic signals (seed 7, threshold 1.5σ).',
      keyFinding: '39 false alarms out of 400 evaluation points (9.75% overall false-alarm rate without persistence); dropping to 3 at 2σ and 0 at 3σ.',
    },
    {
      id: 'EXP-02',
      title: 'Structural Anomaly Injection',
      focus: 'Detection rate and peak absolute Z-score on instrumented Pier 02 channels under injected structural anomaly scenarios.',
      keyFinding: 'Quantifies threshold sensitivity across ACC-02 and TLT-01 synthetic responses at 1.5σ, 2.0σ, and 3.0σ.',
    },
    {
      id: 'EXP-03',
      title: 'Anomaly Robustness Across Strengths',
      focus: 'Multi-seed robustness sweep across small (0.5×), medium (1.0×), and strong (1.5×) synthetic anomaly magnitudes (90 runs).',
      keyFinding: 'Maps missed-detection risk for weak anomalies as detection thresholds tighten from 1.5σ to 3.0σ.',
    },
    {
      id: 'EXP-04',
      title: 'Temporal Persistence Windows',
      focus: 'Effect of consecutive qualifying step counts (1, 2, 3, and 5 steps) across normal and anomalous synthetic traces.',
      keyFinding: 'Consecutive-point gating removes isolated single-step noise exceedances while retaining sustained anomalies.',
    },
    {
      id: 'EXP-05',
      title: 'False Positive vs. Detection Delay Trade-off',
      focus: 'Joint evaluation of false-positive rate, detection rate, and average detection delay across thresholds and persistence lengths.',
      keyFinding: 'In 1.5σ sweeps, increasing consecutive persistence from 1 to 5 steps reduces false-positive rate from 0.112 to 0.000 while increasing strong-anomaly delay from 3.9 to 8.6 steps.',
    },
    {
      id: 'EXP-06',
      title: 'Temporal Anomaly Patterns',
      focus: 'Comparative algorithmic behavior across progressive ramps, sudden-persistent shifts, intermittent bursts, and transient pulses.',
      keyFinding: 'Observed onset delays verify slower ramp emergence (10.4 steps mean delay) versus immediate step/pulse detection (0 steps).',
    },
    {
      id: 'EXP-07',
      title: 'Environmental Compensation & Coefficient Mismatch',
      focus: 'OLS temperature regression compensation under matched vs. mismatched generating coefficients (seeds 7, 17, 27; docs/EXP-07.md).',
      keyFinding: 'Matched compensation cut normal synthetic false alarms from 6.24 to 1.78 (-71.5%) with anomaly detection shifting from 98.89% to 93.61%; mismatched coefficients yielded 4.90 false alarms and 84.12% detection.',
    },
  ] satisfies CaseStudyExperiment[],
  techStack: [
    { layer: 'Web Framework', details: 'Next.js 16.4.6 (App Router) & React 19.3.0 with TypeScript 7.0.2' },
    { layer: '3D Structural Engine', details: 'Three.js 0.180.0 with OrbitControls driven by pure-TS Euler–Bernoulli calculations' },
    { layer: 'Geospatial Intelligence', details: 'Leaflet 1.9.4 + attributed OpenStreetMap tiles (ODbL) displaying 1,693 SRN points' },
    { layer: 'Data Pipeline', details: 'Custom zero-dependency RFC 4180 CSV parser, SHA-256 manifest, deterministic ID generator' },
    { layer: 'Hazard Feed', details: 'USGS FDSN Event Web Service (ComCat GeoJSON) with explicit fresh/stale/unavailable states' },
    { layer: 'AI Research Support', details: 'Optional Next.js server route (/api/assistant) with deterministic offline evidence fallback & rate limiting' },
    { layer: 'Testing & Hosting', details: '17+ automated Vitest test suites covering beam mechanics, ingestion, search & EXP-01–07; deployed on Vercel' },
  ],
  futureDirection: [
    'Verified field-sensor telemetry connectors once physical bridge instrumentation and ground-truth logs become available',
    'Continuous multi-span beam, frame, and thermal-gradient structural analysis modules beyond simply supported spans',
    'Verified integration of additional Nepali open infrastructure and hydrological datasets following formal API & license clearance',
    'Reproducible engineering calculation sheets and audit-ready PDF/JSON reporting exports',
    'Expanded administrative and watershed geospatial overlays with preserved release metadata',
    'Collaborative validation studies with Nepali civil engineering researchers, universities, and public road agencies',
  ],
} as const;
