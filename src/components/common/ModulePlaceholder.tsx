import React from 'react';
import { type SectionMeta, type PlatformSection } from '../../types/navigation';

interface ModulePlaceholderProps {
  section: SectionMeta;
  onNavigateToOverview: () => void;
  onNavigateToSection: (section: PlatformSection) => void;
}

export default function ModulePlaceholder({
  section,
  onNavigateToOverview,
  onNavigateToSection
}: ModulePlaceholderProps) {
  return (
    <article className="panel module-placeholder-panel" aria-labelledby="placeholder-title">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">
            {section.plannedPhase ? `${section.plannedPhase.toUpperCase()} MODULE` : 'PLANNED CAPABILITY'}
          </div>
          <h2 id="placeholder-title">{section.label}</h2>
        </div>
        <span className="small-tag placeholder-tag">{section.statusLabel}</span>
      </div>

      <div className="placeholder-hero">
        <div className="placeholder-icon" aria-hidden="true">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <div className="placeholder-hero-text">
          <h3>{section.tagline}</h3>
          <p className="placeholder-description">{section.description}</p>
        </div>
      </div>

      <div className="placeholder-details-grid">
        <div className="placeholder-detail-card">
          <h4>Engineering Scope</h4>
          <p>
            This module is planned under the BridgeWatch product roadmap. In accordance with platform integrity
            guidelines, operational metrics, bridge inventories, and structural damage reports are not simulated or
            fabricated prior to verified data integration.
          </p>
        </div>

        <div className="placeholder-detail-card">
          <h4>Required Data Sources & Standards</h4>
          {section.targetSources && section.targetSources.length > 0 ? (
            <ul className="placeholder-sources-list">
              {section.targetSources.map((source, idx) => (
                <li key={idx}>
                  <span className="source-bullet" />
                  <span>{source}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Subject to verified data provider registration in the Nepal Data Source Register.</p>
          )}
        </div>

        <div className="placeholder-detail-card">
          <h4>Integration Prerequisites</h4>
          <p>
            Requires completed license review, machine-readable API access verification, and schema normalization
            per the governance rules defined in <code>docs/NEPAL-DATA-SOURCES.md</code>.
          </p>
        </div>
      </div>

      <div className="placeholder-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onNavigateToOverview}
        >
          ← Return to Overview
        </button>

        <button
          type="button"
          className="btn-primary"
          onClick={() => onNavigateToSection('monitoring')}
        >
          Inspect Structural Monitoring Simulation →
        </button>
      </div>
    </article>
  );
}
