import React from 'react';

interface TopHeaderProps {
  activeSectionTitle?: string;
}

export default function TopHeader({ activeSectionTitle }: TopHeaderProps) {
  return (
    <header className="topbar">
      <div>
        <div className="eyebrow">
          NEPAL BRIDGE INTELLIGENCE & STRUCTURAL HEALTH MONITORING
        </div>

        <h1>BridgeWatch</h1>

        <p className="subtitle">
          Engineering decision-support platform for multi-sensor bridge structural
          health monitoring, regional hazard intelligence, and infrastructure resilience.
        </p>
      </div>

      <div className="topbar-status-group">
        <div className="status-badge-container">
          <span className="platform-phase-pill">NEPAL BRIDGE MVP</span>
          <span className="provenance-pill provenance-pill-external">
            SRN: SOURCE-LISTED
          </span>
          <span className="provenance-pill provenance-pill-synthetic">
            SHM: SYNTHETIC SIMULATION
          </span>
          <span className="provenance-pill provenance-pill-model">
            BEAM: ILLUSTRATIVE MODEL
          </span>
          <span className="provenance-pill provenance-pill-external">
            HAZARD: USGS LIVE API
          </span>
        </div>
        {activeSectionTitle && (
          <div className="active-section-breadcrumb">
            Active view: <strong>{activeSectionTitle}</strong>
          </div>
        )}
      </div>
    </header>
  );
}
