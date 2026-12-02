# BridgeWatch

BridgeWatch is a Nepal-focused bridge intelligence and engineering research platform. Its seven primary workspaces combine:

- A searchable, clustered map and bridge workspace for historical, source-listed Strategic Road Network (SRN) records.
- Record profiles with source provenance and documented, record-specific image attribution where available.
- A 3D, interactive simply supported beam model with multiple point loads and a quasi-static moving-axle response envelope.
- Synthetic structural-health-monitoring (SHM) scenarios, EXP-01–07 research experiments and a separate live USGS earthquake feed.
- Infrastructure project source links with an explicit unavailable state until a verified project dataset and access method are established.

The header provides on-demand global bridge search. The navigation also retains a direct entry to the virtual SHM monitoring console.

## Run locally

```bash
npm install
npm run dev
```

Run the test suite and production type-check/build with `npm test` and `npm run build`.
To verify and regenerate the normalized SRN dataset and ingestion report, run `npm run ingest:srn`.

## Data and engineering scope

The SRN inventory is an attributed historical dataset, not a current or comprehensive national bridge census. Its bridge locations and attributes are source-reported and not independently field-verified. Missing values are not inferred. See [docs/NEPAL-DATA-SOURCES.md](docs/NEPAL-DATA-SOURCES.md) and [docs/REGISTRY-SCHEMA.md](docs/REGISTRY-SCHEMA.md).

The beam simulator uses user-supplied illustrative parameters and an analytical Euler–Bernoulli model; it is not calibrated to a selected bridge and is not an inspection, safety verdict, or design certification. The SHM measurements remain synthetic. Neither regional earthquakes nor simulations are evidence of bridge damage.

Moving axle results are quasi-static, use configurable vehicle-position steps and a sampled spatial envelope, and do not include vehicle dynamics, impact amplification or fatigue. Other hazard feeds (including flood, rainfall, river level, landslide, closures and bridge-damage reports) and a verified infrastructure project register are not integrated.
