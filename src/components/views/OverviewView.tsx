import React from 'react';
import ProvenanceBanner from '../common/ProvenanceBanner';
import EarthquakeFeedPanel from '../data/EarthquakeFeedPanel';
import BridgeSchematic from '../engineering/BridgeSchematic';
import { PLATFORM_SECTIONS, type PlatformSection } from '../../types/navigation';
import type { Scenario, Severity, ComponentAssessment, SensorAnalysis } from '../../engineering/types';
import { sensors } from '../../engineering/sensorConfig';
import { BRIDGE_DATASET } from '../../data/bridgeDataset';

interface OverviewViewProps {
  scenario: Scenario;
  onScenarioChange: (scenario: Scenario) => void;
  activeAnomalies: SensorAnalysis[];
  highestAssessment?: ComponentAssessment;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
  onNavigateToSection: (section: PlatformSection) => void;
}

const scenarios: { value: Scenario; label: string }[] = [
  { value: 'normal', label: 'Normal operation' },
  { value: 'heavy-traffic', label: 'Heavy traffic' },
  { value: 'increased-vibration', label: 'Increased vibration' },
  { value: 'temperature-change', label: 'Temperature change' },
  { value: 'structural-anomaly', label: 'Structural anomaly' },
  { value: 'sensor-failure', label: 'Sensor failure' }
];

const severityLabel: Record<Severity, string> = {
  normal: 'NORMAL',
  watch: 'WATCH',
  elevated: 'ELEVATED',
  high: 'HIGH PRIORITY'
};

export default function OverviewView({
  scenario,
  onScenarioChange,
  activeAnomalies,
  highestAssessment,
  selectedComponentId,
  onSelectComponent,
  onNavigateToSection
}: OverviewViewProps) {
  const sectionsList = Object.values(PLATFORM_SECTIONS);

  return (
    <div className="overview-view">
      {/* 1. Platform Overview & Scope Card */}
      <section className="panel platform-overview-card" aria-labelledby="platform-mission-title">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">PLATFORM ARCHITECTURE & SCOPE</div>
            <h2 id="platform-mission-title">Nepal Bridge Intelligence System</h2>
          </div>
          <span className="small-tag prototype-pill">Phase 1 Foundation</span>
        </div>

        <div className="overview-hero-content">
          <p className="overview-lead">
            BridgeWatch is being engineered into a standalone intelligence and Structural Health
            Monitoring (SHM) platform concept tailored for Nepal’s transportation corridors.
            The system couples simulated multi-sensor telemetry with macro-environmental hazard context
            to study decision-support models for mountain river crossings and active Himalayan fault zones.
          </p>

          <div className="overview-badges-row">
            <div className="overview-badge-item">
              <span className="badge-bullet status-dot-active" />
              <span>
                <strong>Structural Health Monitoring:</strong> 8-channel synthetic sensor simulation engine
              </span>
            </div>

            <div className="overview-badge-item">
              <span className="badge-bullet status-dot-live" />
              <span>
                <strong>Seismic Context:</strong> Real-time regional earthquake feed via USGS ComCat API
              </span>
            </div>

            <div className="overview-badge-item">
              <span className="badge-bullet status-dot-research" />
              <span>
                <strong>Research Laboratory:</strong> 7 reproducible synthetic-data experiments (EXP-01..07)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Visible Data Provenance & Integrity Area */}
      <ProvenanceBanner />

      <section className="panel bridge-launch-panel" aria-labelledby="bridge-launch-title">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">SOURCE RECORDS → EXPLORER → STRUCTURAL MODEL</div>
            <h2 id="bridge-launch-title">Nepal SRN bridge workspace</h2>
          </div>
          <span className="small-tag">Not a comprehensive bridge census</span>
        </div>
        <p>
          Browse {BRIDGE_DATASET.acceptedRecordCount.toLocaleString()} accepted records from the historical Open Data Nepal SRN
          dataset; {BRIDGE_DATASET.sourceCoordinateCount.toLocaleString()} include source-reported coordinates.
          Every imported bridge record remains unverified until independently confirmed.
        </p>
        <div className="bridge-launch-actions">
          <button type="button" className="btn-primary" onClick={() => onNavigateToSection('atlas')}>
            Explore bridge locations
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigateToSection('registry')}>
            Open source registry
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigateToSection('simulator')}>
            Launch beam simulator
          </button>
        </div>
      </section>

      {/* 3. Structural Health Monitoring Simulation Section */}
      <section className="panel shm-overview-section" aria-labelledby="shm-overview-heading">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">STRUCTURAL HEALTH MONITORING · PROTOTYPE</div>
            <h2 id="shm-overview-heading">Synthetic Bridge Telemetry Console</h2>
          </div>
          {highestAssessment && (
            <div className={`status-pill status-${highestAssessment.severity}`}>
              SIMULATION: {severityLabel[highestAssessment.severity]}
            </div>
          )}
        </div>

        <div className="shm-overview-controls">
          <div className="shm-scenario-select-wrap">
            <label htmlFor="overview-scenario">Active simulation scenario:</label>
            <select
              id="overview-scenario"
              value={scenario}
              onChange={(e) => onScenarioChange(e.target.value as Scenario)}
            >
              {scenarios.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="shm-disclaimer-note">
            <span>
              100 deterministic measurements per channel · Box-Muller Gaussian noise · Seed 7
            </span>
          </div>
        </div>

        <div className="metrics-grid">
          <article className="metric-card">
            <span>Configured channels</span>
            <strong>{sensors.length}</strong>
            <small className="metric-provenance">Synthetic model</small>
          </article>

          <article className="metric-card">
            <span>Active deviations</span>
            <strong className={activeAnomalies.length > 0 ? 'metric-highlight-alert' : ''}>
              {activeAnomalies.length}
            </strong>
            <small className="metric-provenance">|z| ≥ 1.5σ threshold</small>
          </article>

          <article className="metric-card">
            <span>Highest priority component</span>
            <strong>{highestAssessment?.componentId ?? 'None'}</strong>
            <small className="metric-provenance">Worst-case severity</small>
          </article>

          <article className="metric-card">
            <span>Composite deviation score</span>
            <strong>{highestAssessment?.score.toFixed(2) ?? '0.00'}</strong>
            <small className="metric-provenance">Mean absolute Z-score</small>
          </article>
        </div>

        <div className="shm-schematic-preview">
          <BridgeSchematic
            highestComponentId={highestAssessment?.componentId ?? ''}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />
        </div>

        <div className="shm-section-footer">
          <p className="shm-footer-text">
            The synthetic simulation evaluates an 8-channel virtual array across deck, beam, pier, and foundation elements.
            Select any structural element to review localized telemetry observations and corroboration evidence.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigateToSection('monitoring')}
          >
            Launch Full Structural Monitoring Console →
          </button>
        </div>
      </section>

      {/* 4. Segregated External Hazard Context: USGS Earthquake Feed */}
      <section className="external-hazard-section" aria-labelledby="hazard-section-heading">
        <div className="section-divider">
          <span className="section-divider-line" />
          <span className="section-divider-title" id="hazard-section-heading">
            EXTERNAL HAZARD CONTEXT · MACRO-ENVIRONMENTAL MONITORING
          </span>
          <span className="section-divider-line" />
        </div>

        <p className="hazard-separation-note">
          <strong>Notice of Clear Separation:</strong> External regional seismic events are collected to
          provide environmental hazard context along Himalayan fault corridors. They are deliberately kept
          separate from synthetic structural telemetry and must never be interpreted as bridge damage evidence.
        </p>

        <EarthquakeFeedPanel />
      </section>

      {/* 5. Navigation to Planned Platform Modules */}
      <section className="panel platform-modules-directory" aria-labelledby="modules-directory-title">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">ROADMAP & ARCHITECTURE</div>
            <h2 id="modules-directory-title">BridgeWatch Platform Modules</h2>
          </div>
          <span className="small-tag">{sectionsList.length} modules</span>
        </div>

        <p className="modules-intro-text">
          BridgeWatch is architected as an integrated suite of operational and engineering modules.
          Modules currently in development display their design scope and candidate official data sources.
        </p>

        <div className="modules-grid" role="list">
          {sectionsList.map((sec) => {
            const isCurrent = sec.id === 'overview';
            const isPlanned = sec.status === 'planned';

            return (
              <button
                type="button"
                key={sec.id}
                className={`module-card ${isCurrent ? 'module-card-current' : ''}`}
                onClick={() => onNavigateToSection(sec.id)}
                aria-label={`Open ${sec.label} module`}
              >
                <div className="module-card-top">
                  <span className={`module-status-tag status-tag-${sec.status}`}>
                    {sec.statusLabel}
                  </span>
                  <span className="module-category-label">{sec.category.toUpperCase()}</span>
                </div>

                <h3 className="module-card-title">{sec.label}</h3>
                <p className="module-card-tagline">{sec.tagline}</p>
                <p className="module-card-description">{sec.description}</p>

                <div className="module-card-action">
                  <span>
                    {isCurrent
                      ? 'Currently viewing'
                      : isPlanned
                        ? 'View roadmap & sources →'
                        : 'Open module →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
