import React from 'react';
import EarthquakeFeedPanel from '../data/EarthquakeFeedPanel';
import EnvironmentalAnalysis from '../engineering/EnvironmentalAnalysis';

export default function EnvironmentalView() {
  return (
    <div className="environmental-view">
      <section className="panel environmental-overview-panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">ENVIRONMENTAL INTELLIGENCE · HIMALAYAN HAZARD CONTEXT</div>
            <h2>Macro-Environmental Context & Modelled Thermal Compensation</h2>
          </div>
          <span className="small-tag feed-status-live">Live USGS Feed + Simulation</span>
        </div>

        <p className="environmental-intro">
          Nepal’s bridge infrastructure operates in a dynamic natural environment characterized by
          severe monsoon runoff, flash floods, deep riverbed scour, and active continental-collision
          seismicity. This module unites external hazard observation feeds with mathematical
          temperature compensation models to contextualize structural monitoring data.
        </p>

        <div className="environmental-principles-grid">
          <div className="principle-card">
            <strong>1. Separation of Concerns</strong>
            <p>
              Regional earthquake reports and meteorological signals are external context indicators.
              They inform inspection planning and situational awareness but do not constitute asset-specific
              damage evidence or structural safety verdicts.
            </p>
          </div>

          <div className="principle-card">
            <strong>2. Modelled Thermal Normalization</strong>
            <p>
              Diurnal temperature swings induce thermal expansion and strain variations. Ordinary Least Squares
              (OLS) regression models temperature-correlated variation to evaluate residual deviations under
              specified assumptions; it does not determine true structural damage.
            </p>
          </div>

          <div className="principle-card">
            <strong>3. Hydrological Ingestion (Candidate Roadmap)</strong>
            <p>
              BIPAD and Department of Hydrology & Meteorology (DHM) river monitoring integrations are candidate
              official feeds for streamflow and flood stage alerts once verified access terms are secured.
            </p>
          </div>
        </div>
      </section>

      {/* 1. Live Regional Earthquake Context */}
      <EarthquakeFeedPanel />

      {/* 2. Temperature Compensation Analysis (EXP-07) */}
      <EnvironmentalAnalysis />
    </div>
  );
}
