import React from 'react';
import ProvenanceBanner from '../common/ProvenanceBanner';
import EarthquakeFeedPanel from '../data/EarthquakeFeedPanel';
import BridgeSchematic from '../engineering/BridgeSchematic';
import { PLATFORM_SECTIONS, type PlatformSection } from '../../types/navigation';
import type { Scenario, Severity, ComponentAssessment, SensorAnalysis } from '../../engineering/types';
import { sensors } from '../../engineering/sensorConfig';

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
      {/* 1. Concise Platform Overview Card */}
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
            Monitoring (SHM) platform specifically adapted for Nepal’s transportation network.
            The system combines physical sensor telemetry with macro-environmental hazard intelligence
            to support timely maintenance decisions across mountain highways, river crossings, and
            active Himalayan seismic zones.
          </p>

          <div className="overview-badges-row">
            <div className="overview-badge-item">
              <span className="badge-bullet status-dot-active" />
              <span>
                <strong>Structural Health Monitoring:</strong> 8-channel virtual sensor telemetry engine
              </span>
            </div>

            <div className="overview-badge-item">
              <span className="badge-bullet status-dot-live" />
              <span>
                <strong>Seismic Context:</strong> Real-time regional earthquake feed via USGS ComCat
              </span>
            </div>

            <div className="overview-badge-item">
              <span className="badge-bullet status-dot-research" />
              <span>
                <strong>Research Laboratory:</strong> 7 empirical validation experiments (EXP-01..07)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Visible Data Provenance & Status Area */}
      <ProvenanceBanner />

      {/* 3. Structural Health Monitoring Simulation Section */}
      <section className="panel shm-overview-section" aria-labelledby="shm-overview-heading">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">STRUCTURAL HEALTH MONITORING · PROTOTYPE</div>
            <h2 id="shm-overview-heading">Virtual Bridge Telemetry Console</h2>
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
            <span>Monitored channels</span>
            <strong>{sensors.length}</strong>
            <small className="metric-provenance">Synthetic model</small>
          </article>

          <article className="metric-card">
            <span>Active anomalies</span>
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
            <span>Composite Z-score</span>
            <strong>{highestAssessment?.score.toFixed(2) ?? '0.00'}</strong>
            <small className="metric-provenance">Mean absolute deviation</small>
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
            The simulated structure monitors an 8-channel array across deck, beam, pier, and foundation elements.
            Select any pier to review localized sensor observations and corroboration evidence.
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
          separate from physical sensor measurements and must never be interpreted as bridge damage evidence.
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
          <span className="small-tag">9 Integrated Modules</span>
        </div>

        <p className="modules-intro-text">
          BridgeWatch is architected as an integrated suite of operational and engineering modules.
          Modules currently in development display their design scope and candidate official data sources.
        </p>

        <div className="modules-grid">
          {sectionsList.map((sec) => {
            const isCurrent = sec.id === 'overview';
            const isPlanned = sec.status === 'planned';

            return (
              <article
                key={sec.id}
                className={`module-card ${isCurrent ? 'module-card-current' : ''}`}
                onClick={() => onNavigateToSection(sec.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigateToSection(sec.id);
                  }
                }}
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
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
