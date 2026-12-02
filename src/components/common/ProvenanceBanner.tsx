import React from 'react';

export default function ProvenanceBanner() {
  return (
    <section className="provenance-banner" aria-labelledby="provenance-title">
      <div className="provenance-header">
        <div className="provenance-title-group">
          <span className="provenance-tag">DATA INTEGRITY & PROVENANCE NOTICE</span>
          <h2 id="provenance-title">Operational Data Classification</h2>
        </div>
        <span className="provenance-rule">Rule: Field validation requires verified asset-specific sensor contracts</span>
      </div>

      <div className="provenance-grid">
        <div className="provenance-card provenance-card-synthetic">
          <div className="provenance-card-header">
            <span className="provenance-badge badge-synthetic">SYNTHETIC SIMULATION</span>
            <strong>Structural Health Monitoring (SHM)</strong>
          </div>
          <p>
            The 8-channel virtual bridge sensor array (accelerometers, strain gauges, tiltmeter,
            displacement sensor, and temperature sensor) operates on a deterministic pseudo-random
            number generator (Box-Muller Gaussian noise + harmonic variation). It serves as a
            laboratory research prototype and does not represent live physical sensor readings from an
            in-service Nepal bridge.
          </p>
          <div className="provenance-meta">
            <span>Provider: In-Memory Generator (32-bit LCG)</span>
            <span>Ground Truth: Deterministic Calibration Seed</span>
          </div>
        </div>

        <div className="provenance-card provenance-card-external">
          <div className="provenance-card-header">
            <span className="provenance-badge badge-external">PUBLIC LIVE FEED</span>
            <strong>Regional Seismicity Context</strong>
          </div>
          <p>
            Earthquake events are queried in real time from the United States Geological Survey (USGS)
            ComCat API across the Nepal regional bounding box (26–31°N, 80–89°E). These events
            provide macro-seismic awareness and must not be interpreted as bridge damage reports or
            structural integrity verdicts.
          </p>
          <div className="provenance-meta">
            <span>Provider: USGS FDSN Event API (GeoJSON)</span>
            <span>Update Cadence: 5-minute automated refresh</span>
          </div>
        </div>

        <div className="provenance-card provenance-card-planned">
          <div className="provenance-card-header">
            <span className="provenance-badge badge-planned">HISTORICAL SOURCE · UNVERIFIED</span>
            <strong>SRN Bridge Inventory</strong>
          </div>
          <p>
            The Open Data Nepal / DoR SRN file contributes historical source-listed records under CC BY 4.0.
            It is not a complete or current national census, field verification is not performed, and missing
            width, construction and inspection information remains unavailable rather than inferred.
          </p>
          <div className="provenance-meta">
            <span>1,706 accepted source records · 1,693 source coordinates</span>
            <span>Source: Open Data Nepal SRN · CC BY 4.0</span>
          </div>
        </div>
      </div>
    </section>
  );
}
