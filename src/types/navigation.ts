export type PlatformSection =
  | 'overview'
  | 'atlas'
  | 'registry'
  | 'simulator'
  | 'monitoring'
  | 'environmental'
  | 'condition'
  | 'deterioration'
  | 'maintenance'
  | 'research';

export type SectionStatus =
  | 'active-prototype'
  | 'source-data'
  | 'engineering-model'
  | 'external-feed'
  | 'research-suite'
  | 'planned';

export interface SectionMeta {
  id: PlatformSection;
  label: string;
  category: 'core' | 'operations' | 'analysis' | 'science';
  status: SectionStatus;
  statusLabel: string;
  tagline: string;
  description: string;
  plannedPhase?: string;
  targetSources?: string[];
}

export const PLATFORM_SECTIONS: Record<PlatformSection, SectionMeta> = {
  overview: {
    id: 'overview',
    label: 'Overview',
    category: 'core',
    status: 'active-prototype',
    statusLabel: 'Operational Overview',
    tagline: 'Platform Mission & Status Summary',
    description:
      'Executive dashboard organizing live external hazard context, synthetic SHM simulation status, data provenance, and platform module access.'
  },
  atlas: {
    id: 'atlas',
    label: 'Bridge Atlas',
    category: 'operations',
    status: 'source-data',
    statusLabel: 'Source locations · unverified',
    tagline: 'Searchable SRN Bridge Location Explorer',
    description:
      'Explore source-reported SRN bridge points on an attributed OpenStreetMap basemap. The historical dataset is not a comprehensive national inventory and locations are not independently field-verified.',
    targetSources: [
      'Open Data Nepal SRN Bridges (CC BY 4.0)',
      'OpenStreetMap tiles (ODbL attribution)',
      'USGS ComCat regional context (public feed)'
    ]
  },
  registry: {
    id: 'registry',
    label: 'Bridge Registry',
    category: 'operations',
    status: 'source-data',
    statusLabel: 'Historical source snapshot',
    tagline: 'Searchable SRN Source Records & Profiles',
    description:
      'Browse source-listed names, coordinates, districts, types and recorded measurements with provenance, missing-data states and a record-specific image only where its identity and reuse license are documented.',
    targetSources: [
      'Open Data Nepal / DoR SSRN 2015/16 (CC BY 4.0)',
      'Wikimedia Commons image metadata (record-specific attribution)'
    ]
  },
  simulator: {
    id: 'simulator',
    label: 'Beam Simulator',
    category: 'core',
    status: 'engineering-model',
    statusLabel: 'Illustrative analytical model',
    tagline: 'Interactive 3D Euler–Bernoulli Beam Analysis',
    description:
      'Calculate reactions, shear, bending moment and static deflection for an illustrative simply supported prismatic beam. Model parameters are not calibrated to a selected bridge.',
    targetSources: [
      'Analytical Euler–Bernoulli beam equations',
      'User-supplied SI parameters; not bridge-specific measurements'
    ]
  },
  monitoring: {
    id: 'monitoring',
    label: 'Structural Monitoring',
    category: 'core',
    status: 'active-prototype',
    statusLabel: 'Active Prototype',
    tagline: 'Virtual Multi-Channel Telemetry & Anomaly Detection',
    description:
      'Interactive 8-channel virtual bridge sensor array analyzing simulated vibration, strain, tilt, and displacement with statistical Z-scores and spatial corroboration.'
  },
  environmental: {
    id: 'environmental',
    label: 'Environmental Intelligence',
    category: 'analysis',
    status: 'external-feed',
    statusLabel: 'External Feed Active',
    tagline: 'Regional Seismicity & Hydro-Meteorology',
    description:
      'External environmental hazard observation layer integrating live USGS ComCat regional seismicity and modelled temperature compensation algorithms.'
  },
  condition: {
    id: 'condition',
    label: 'Condition Assessment',
    category: 'analysis',
    status: 'planned',
    statusLabel: 'Planned (Phase 3)',
    tagline: 'Structural Defect & Integrity Rating',
    description:
      'Planned condition appraisal framework referencing candidate inspection guidelines (e.g., DoR and standard element-level condition state models) once verified.',
    plannedPhase: 'Phase 3',
    targetSources: [
      'DoR Bridge Inspection Guidelines (Candidate reference)',
      'Element-Level Condition State Models (Candidate reference)'
    ]
  },
  deterioration: {
    id: 'deterioration',
    label: 'Deterioration Analysis',
    category: 'analysis',
    status: 'planned',
    statusLabel: 'Planned (Phase 3)',
    tagline: 'Scour, Fatigue & Seismic Degradation Models',
    description:
      'Planned predictive degradation models accounting for Himalayan riverbed scour during monsoon season, traffic overload fatigue, and seismic shaking cycles.',
    plannedPhase: 'Phase 3',
    targetSources: [
      'DHM Monsoon Discharge & Hydrology Records (Candidate: permission-gated)',
      'Pier Scour & Fatigue Calculation Frameworks (Candidate: engineering reference)'
    ]
  },
  maintenance: {
    id: 'maintenance',
    label: 'Maintenance & Cost Intelligence',
    category: 'analysis',
    status: 'planned',
    statusLabel: 'Planned (Phase 4)',
    tagline: 'Lifecycle Budgeting & Intervention Prioritization',
    description:
      'Planned decision-support framework calculating cost-benefit ratios, lifecycle maintenance schedules, and intervention priorities across bridge assets.',
    plannedPhase: 'Phase 4',
    targetSources: [
      'Nepal Public Procurement Rate Analysis for Civil Works (Candidate reference)',
      'Life-Cycle Cost Analysis (LCCA) Frameworks (Candidate reference)'
    ]
  },
  research: {
    id: 'research',
    label: 'Research Laboratory',
    category: 'science',
    status: 'research-suite',
    statusLabel: 'Research Suite',
    tagline: 'Reproducible Synthetic-Data Experiments',
    description:
      'Experimental testbench executing EXP-01 through EXP-07, evaluating algorithmic false alarm rates, detection delays, temporal patterns, and coefficient mismatch trade-offs under synthetic conditions.'
  }
};
