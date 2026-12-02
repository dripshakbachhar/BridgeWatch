# BridgeWatch

BridgeWatch is a Nepal-focused bridge data explorer and engineering research prototype. It combines:

- A searchable map and registry of historical, source-listed Strategic Road Network (SRN) bridges.
- Record profiles with source provenance and documented, record-specific image attribution where available.
- A 3D, interactive simply supported beam model with calculated reactions, shear, bending moment and deflection.
- Synthetic structural-health-monitoring (SHM) scenarios, EXP-01–07 research experiments and separate USGS earthquake context.

## Run locally

```bash
npm install
npm run dev
```

Run the test suite and production type-check/build with `npm test` and `npm run build`.
To verify and regenerate the normalized SRN dataset and ingestion report, run `npm run ingest:srn`.

Pull-request dependency review runs when the repository variable `DEPENDENCY_GRAPH_ENABLED` is set to `true` and GitHub's dependency graph is enabled. `npm audit --audit-level=high` remains part of CI for every push and pull request.

## Data and engineering scope

The SRN inventory is an attributed historical dataset, not a current or comprehensive national bridge census. Its bridge locations and attributes are source-reported and not independently field-verified. Missing values are not inferred. See [docs/NEPAL-DATA-SOURCES.md](docs/NEPAL-DATA-SOURCES.md) and [docs/REGISTRY-SCHEMA.md](docs/REGISTRY-SCHEMA.md).

The beam simulator uses user-supplied illustrative parameters and an analytical Euler–Bernoulli model; it is not calibrated to a selected bridge and is not an inspection, safety verdict, or design certification. The SHM measurements remain synthetic. Neither regional earthquakes nor simulations are evidence of bridge damage.
