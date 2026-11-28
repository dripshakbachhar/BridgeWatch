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
            <h2>Macro-Environmental & Thermal Monitoring</h2>
          </div>
          <span className="small-tag feed-status-live">Live Feeds + Compensation</span>
        </div>

        <p className="environmental-intro">
          Nepal’s bridge infrastructure operates in a highly dynamic natural environment characterized by
          severe monsoon runoff, flash floods, deep riverbed scour, and active continental-collision
          seismicity. This module brings together external hazard observation feeds and mathematical
          temperature compensation models to contextualize structural monitoring data.
        </p>

        <div className="environmental-principles-grid">
          <div className="principle-card">
            <strong>1. Separation of Concerns</strong>
            <p>
              Regional earthquake reports and meteorological signals are external context indicators.
              They inform maintenance scheduling and inspection alerts but do not replace asset-specific
              sensor observations.
            </p>
          </div>

          <div className="principle-card">
            <strong>2. Thermal Normalization</strong>
            <p>
              Diurnal temperature swings induce thermal expansion and strain variations. Ordinary Least Squares
              (OLS) regression compensates for ambient temperature effects to isolate true structural anomalies.
            </p>
          </div>

          <div className="principle-card">
            <strong>3. Hydrological Ingestion (Roadmap)</strong>
            <p>
              BIPAD and Department of Hydrology & Meteorology (DHM) river monitoring integrations will provide
              real-time flood level alerts once formal data agreements are established.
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
