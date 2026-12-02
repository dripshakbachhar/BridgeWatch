import React from 'react';
import EarthquakeFeedPanel from '../data/EarthquakeFeedPanel';
import EnvironmentalAnalysis from '../engineering/EnvironmentalAnalysis';

export default function EnvironmentalView() {
  return (
    <div className="environmental-view">
      <section className="panel environmental-overview-panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">EVENTS & HAZARDS · EXTERNAL CONTEXT</div>
            <h2>Regional earthquakes and hazard-source status</h2>
          </div>
          <span className="small-tag feed-status-live">USGS ComCat · live query</span>
        </div>

        <p className="environmental-intro">
          Regional earthquake reports are available from the USGS ComCat catalogue. They provide
          geographic context only and are not linked to bridge damage or current asset condition.
          Flood, rainfall, river-level, landslide, road-closure, and bridge-damage feeds are not
          integrated in this workspace.
        </p>

        <div className="environmental-principles-grid">
          <div className="principle-card">
            <strong>Regional event coverage</strong>
            <p>
              The live query covers a Nepal-region bounding box and may include nearby border areas.
              It is not an official national boundary or a complete hazard register.
            </p>
          </div>

          <div className="principle-card">
            <strong>Other hazard feeds unavailable</strong>
            <p>
              BIPAD and DHM remain source-review candidates. No dashboard scraping or unverified
              observations are represented as a live BridgeWatch integration.
            </p>
          </div>

          <div className="principle-card">
            <strong>Separate research analysis</strong>
            <p>
              EXP-07 temperature compensation is a modelled analysis using synthetic data, not a
              weather feed, sensor observation, or hazard alert.
            </p>
          </div>
        </div>
      </section>

      {/* Live regional earthquake context */}
      <EarthquakeFeedPanel />

      <section className="panel environmental-model-note" aria-labelledby="environment-model-title">
        <div className="eyebrow">RESEARCH MODULE · SYNTHETIC DATA</div>
        <h2 id="environment-model-title">EXP-07 temperature compensation</h2>
        <p>
          The following analysis is a reproducible experiment on synthetic sensor signals. It is
          not an environmental observation or an asset-specific condition assessment.
        </p>
        <EnvironmentalAnalysis />
      </section>
    </div>
  );
}
