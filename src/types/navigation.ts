export type PlatformSection =
  | 'overview'
  | 'atlas'
  | 'registry'
  | 'monitoring'
  | 'environmental'
  | 'condition'
  | 'deterioration'
  | 'maintenance'
  | 'research';

export type SectionStatus =
  | 'active-prototype'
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
    status: 'planned',
    statusLabel: 'Planned (Phase 2)',
    tagline: 'Geospatial Nepal River Basin & Highway Map',
    description:
      'Planned national geospatial layer mapping strategic road bridges across Nepal’s 7 provinces, 77 districts, river basins, and seismic fault corridors.',
    plannedPhase: 'Phase 2',
    targetSources: [
      'LocalBoundaries of Nepal (Candidate: CC BY 4.0)',
      'OpenStreetMap Highway Geometries (Candidate: ODbL)',
      'National Geoportal Transport Layers (Candidate: subject to review)'
    ]
  },
  registry: {
    id: 'registry',
    label: 'Bridge Registry',
    category: 'operations',
    status: 'planned',
    statusLabel: 'Planned (Phase 2)',
    tagline: 'Nepal National Bridge Asset Inventory',
    description:
      'Planned inventory of physical and structural bridge assets along strategic road networks (SRN), subject to official data-sharing agreements.',
    plannedPhase: 'Phase 2',
    targetSources: [
      'Department of Roads (DoR) Bridge Branch Records (Candidate: permission-gated)',
      'Bridge Management System (BMS) Field Inventories (Candidate: permission-gated)'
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
