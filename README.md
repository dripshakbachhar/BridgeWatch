# BridgeWatch

BridgeWatch is a Nepal-focused bridge data explorer and engineering research prototype. It combines:

- A searchable map and paginated registry of historical, source-listed Strategic Road Network (SRN) bridges.
- Record profiles with source provenance and documented, record-specific image attribution where available.
- A 3D, interactive simply supported beam model with calculated reactions, shear, bending moment and deflection.
- Explicitly synthetic structural-health-monitoring (SHM) scenarios, repeatable CSV export, EXP-01–07 research experiments and separate USGS earthquake context.
- A provenance register and an optional evidence-grounded assistant for source records, simulated monitoring and beam-model outputs.

## Run locally

```bash
npm install
npm run dev
```

BridgeWatch uses Next.js App Router. The interactive explorer, monitoring, research and simulator
remain client components; server routes handle provider-backed services without exposing secrets.
Run the test suite and production build with `npm test` and `npm run build`.
To verify and regenerate the normalized SRN dataset and ingestion report, run `npm run ingest:srn`.

The assistant works without external credentials using a deterministic evidence summary. To enable
provider-generated answers, configure all three server-only environment variables:

- `BRIDGEWATCH_AI_ENDPOINT` — HTTPS OpenAI-compatible chat-completions URL (HTTP localhost is allowed only in development).
- `BRIDGEWATCH_AI_API_KEY` — provider credential.
- `BRIDGEWATCH_AI_MODEL` — provider model name.

Do not prefix these variables with `NEXT_PUBLIC_` or expose them to client code. Configure all
three values together; partial configuration is reported as an error. Provider requests have a
12-second timeout and in-memory per-client and per-process rate limits; these limits are not
shared across multiple server instances. AI responses are untrusted research support, not safety
assessments or engineering certification.

Pull-request dependency review runs when the repository variable `DEPENDENCY_GRAPH_ENABLED` is set to `true` and GitHub's dependency graph is enabled. `npm audit --audit-level=high` remains part of CI for every push and pull request.

## Data and engineering scope

The SRN inventory is an attributed historical dataset, not a current or comprehensive national bridge census. Its bridge locations and attributes are source-reported and not independently field-verified. Missing values are not inferred. See [docs/NEPAL-DATA-SOURCES.md](docs/NEPAL-DATA-SOURCES.md) and [docs/REGISTRY-SCHEMA.md](docs/REGISTRY-SCHEMA.md).

The beam simulator uses user-supplied illustrative parameters and an analytical Euler–Bernoulli model; it is not calibrated to a selected bridge and is not an inspection, safety verdict, or design certification. The SHM measurements remain synthetic. Neither regional earthquakes nor simulations are evidence of bridge damage.
