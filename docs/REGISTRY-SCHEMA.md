# BridgeWatch Bridge Registry — Schema, Sources & Import Guide

**Module:** `src/registry/`  
**Status:** Phase 2 — source-data explorer and ingestion-integrity implementation

---

## 1. Purpose

The Bridge Registry is the canonical inventory of physical bridge assets
identified in licensed Nepal datasets. It is strictly separated from:

- **SHM sensor readings** (`src/engineering/`) — remain synthetic until real
  field sensors are commissioned.
- **Inspection records** — defined in future Phase 3.
- **Cost projections and maintenance schedules** — defined in future Phase 4.
- **Safety conclusions** — no registry record may be used to assert bridge
  safety without a validated engineering model and appropriate field evidence.

---

## 2. Schema overview

```
src/registry/
├── types.ts               Core TypeScript types (schema)
├── validation.ts          Validation engine
├── idGenerator.ts         Deterministic stable ID generator
├── adapter.ts             Source adapter interface and runner
├── adapters/
│   └── openDataNepalSrn.ts   Open Data Nepal SRN CSV adapter
└── fixtures/
    └── syntheticBridges.ts   Explicitly labelled synthetic test fixtures
```

---

## 3. Record types

### `BridgeInventoryRecord` — primary unit

| Field | Type | Unit | Required | Notes |
|-------|------|------|----------|-------|
| `id` | `string` | — | ✓ | Deterministically encodes exact adapter code and source ID as uppercase UTF-16 code-unit hex; distinct identities cannot hash-collide. |
| `name` | `string` | — | ✓ | Bridge or river/khola name from source. |
| `sourceRecordId` | `string` | — | ✓ | Verbatim source record identifier. Never modified. |
| `admin.province` | `NepalProvince` | — | Recommended | One of 7 federal provinces. |
| `admin.district` | `string` | — | Recommended | One of 77 districts. |
| `admin.localLevel` | `string` | — | Optional | Municipality or gaupalika. |
| `coordinate.latitude` | `number` | Decimal degrees | Recommended | Nepal bbox: 26.347–30.447°N. |
| `coordinate.longitude` | `number` | Decimal degrees | Recommended | Nepal bbox: 80.058–88.201°E. |
| `coordinate.crs` | `'EPSG:4326'` | — | ✓ if coord | WGS-84 only. |
| `chainageKm` | `number` | km | Optional | Distance from route start. |
| `structuralType` | `BridgeStructuralType` | — | ✓ | Defaults to `'Unknown'` if not mappable. |
| `lengthM` | `number \| null` | metres | Optional | Total bridge length. |
| `widthM` | `number \| null` | metres | Optional | Carriageway width. |
| `spanCount` | `number \| null` | integer | Optional | Number of spans. |
| `roadClass` | `RoadClass` | — | ✓ | Defaults to `'Unknown'`. |
| `constructionYear` | `number \| null` | YYYY | Optional | No estimates — null if unknown. |
| `status` | `RegistryRecordStatus` | — | ✓ | See §4. |
| `provenance` | `RegistryRecordProvenance` | — | ✓ | All sub-fields required. |
| `updatedAt` | `number` | Unix ms UTC | ✓ | Last registry update timestamp. |

> [!NOTE] Width and construction year are **not available** in the Open Data Nepal SRN CSV. They remain `null` for all SRN-sourced records until a richer source is integrated.

---

## 4. Record status lifecycle

```
fixture-synthetic   → Never promoted to any other status.

imported-unverified → incomplete  (warnings found during validation)
                    → verified    (manual or cross-reference confirmation)
                    → conflicting (same bridge found with incompatible attributes in another source)
```

| Status | Meaning |
|--------|---------|
| `verified` | Cross-referenced with authoritative source; coordinates confirmed. May NOT be silently overwritten by re-import. |
| `imported-unverified` | Ingested from licensed source; not yet independently checked. |
| `incomplete` | Required optional fields (coordinate, dimensions) are missing. Accepted with diagnostics. |
| `conflicting` | Same asset appears in multiple sources with incompatible attributes. |
| `fixture-synthetic` | Explicitly synthetic. Never shown to users as a real Nepal bridge. |

---

## 5. Data sources

| Source | Publisher | URL | License | Coverage | Access | Status |
|--------|-----------|-----|---------|----------|--------|--------|
| Main Bridges in Nepal SRN | Gov. of Nepal, Dept. of Roads (via Open Data Nepal) | https://opendatanepal.com | **CC BY 4.0** | 1,700+ SRN bridges; attributes: code, name, district, chainage, spans, type, length, lat, lon | Public CSV download via CKAN API | **Integrated — adapter implemented** |
| DoR BMS Portal | Dept. of Roads | https://dor.gov.np | Not documented | Full SRN; interactive GIS; lookup by bridge code | Web dashboard; no documented public API | Candidate — verify API and terms before ingestion |
| Local Roads BIMS | Local Roads Bridge Programme | https://bims.lrbpnepal.org | Not documented | Local/rural bridges; separate from SRN | Public-facing view; authentication for data export | Candidate — verify terms |
| National Geoportal | Gov. of Nepal | https://nationalgeoportal.gov.np | Dataset-specific | Geospatial layers; some require login | Mixed | Candidate — per-dataset review required |
| LocalBoundaries Nepal | Open Knowledge Nepal | https://localboundries.oknp.org | **CC BY 4.0** | 7 provinces, 77 districts, 755 local levels | Public GeoJSON/TopoJSON download | Candidate; no boundary geometry currently rendered |
| OpenStreetMap | OSM community | https://openstreetmap.org | **ODbL** | Community map features | Public tiles | **Integrated as attributed map tiles**; no OSM assets are imported as SRN bridge records |
| USGS Earthquake Feed | USGS | https://earthquake.usgs.gov/fdsnws/event/1/ | Public domain | Regional seismicity | Live JSON/GeoJSON API | **Integrated** in Environmental module and optional map overlay |
| DHM Hydrology | Dept. of Hydrology & Meteorology | https://www.dhm.gov.np/request-data | Permission-gated | Rainfall, river, flood | Formal request process | **Not integrated** — obtain permission first |
| BIPAD Portal | NDRRMA | https://bipadportal.gov.np | Not documented | Road/river/rain watch | Dashboard only; no documented API | **Not integrated** — verify API and terms |

---

## 6. Validation rules

All rules are implemented in `src/registry/validation.ts`.

| Code | Severity | Field | Rule |
|------|----------|-------|------|
| `ID_MISSING` | error | id | ID must not be empty. |
| `ID_FORMAT_INVALID` | error | id | Must match the lossless encoded identity form or supported legacy ID form. |
| `NAME_MISSING` | error | name | Name must not be empty. |
| `SOURCE_RECORD_ID_MISSING` | error | sourceRecordId | Source ID must be preserved verbatim. |
| `ADMIN_NO_PROVINCE_OR_DISTRICT` | warning | admin | Neither province nor district recorded. |
| `ADMIN_PROVINCE_UNKNOWN` | error | admin.province | Province not in Nepal's 7 federal provinces. |
| `COORDINATE_MISSING` | warning | coordinate | No coordinates available. |
| `COORDINATE_LAT_INVALID` | error | coordinate.latitude | Not a valid number. |
| `COORDINATE_LAT_OUT_OF_RANGE` | error | coordinate.latitude | Outside 26.347–30.447°N. |
| `COORDINATE_LON_INVALID` | error | coordinate.longitude | Not a valid number. |
| `COORDINATE_LON_OUT_OF_RANGE` | error | coordinate.longitude | Outside 80.058–88.201°E. |
| `COORDINATE_CRS_UNSUPPORTED` | error | coordinate.crs | Only EPSG:4326 accepted. |
| `LENGTH_INVALID` | error | lengthM | Must be a positive number of metres. |
| `LENGTH_UNUSUALLY_LARGE` | warning | lengthM | Exceeds 2 000 m — verify source. |
| `WIDTH_INVALID` | error | widthM | Must be a positive number of metres. |
| `SPAN_COUNT_INVALID` | error | spanCount | Must be a positive integer. |
| `CONSTRUCTION_YEAR_INVALID` | error | constructionYear | Must be 1900–current year. |
| `CHAINAGE_INVALID` | error | chainageKm | Must be a non-negative number of km. |
| `PROVENANCE_SOURCE_NAME_MISSING` | error | provenance.sourceName | Required. |
| `PROVENANCE_SOURCE_URL_MISSING` | error | provenance.sourceUrl | Required. |
| `PROVENANCE_LICENSE_MISSING` | error | provenance.license | Required before ingestion. |
| `PROVENANCE_ADAPTER_MISSING` | error | provenance.adapterName | Required for traceability. |
| `DUPLICATE_ID` | error | id | Generic adapter runner rejects later duplicate generated IDs and keeps the first result diagnostic-free. |
| `DUPLICATE_SOURCE_ID` | error | sourceRecordId | SRN ingestion rejects later occurrences of a repeated source ID and traces the retained first row. |
| `GENERATED_ID_COLLISION` | error | id | Distinct accepted source IDs generated the same ID; the ingestion run is blocked. |
| `VERIFIED_RECORD_OVERWRITE_BLOCKED` | error | status | Verified records cannot be silently overwritten. |
| `MAPPING_EXCEPTION` | error | row | Adapter threw an exception during row mapping. |

> [!IMPORTANT] Records with any `error` diagnostic are **rejected** (not silently discarded). Records with only `warning` diagnostics are **accepted** with status `incomplete`. All diagnostics appear in `IngestionReport.results`.

---

## 7. Import procedure (Open Data Nepal SRN)

The SRN dataset has been preserved and ingested from the committed raw CSV under
`data/`. The manifest checksum/size describe the committed LF byte stream.
On Windows, Git may check the same file out with CRLF; the ingest script hashes
the LF representation in memory and never rewrites the raw CSV.

- **Raw source:** `data/raw/opendatanepal-srn-bridges.csv` (`154,872` committed bytes; Windows checkout may use CRLF)
- **Provenance manifest:** `data/raw/opendatanepal-srn-bridges.manifest.json`
- **SHA-256 checksum:** `547b92cebe3bbaab322d0be12610a77b14e8dd40450b528a21b73f26f3c3b53b`
- **Retrieved (UTC):** `2026-11-28T12:46:13Z`
- **CKAN API:** `https://api.opendatanepal.com/api/3/action/package_show?id=be592bda-0117-4b38-b0f7-a5d46b81069e`
- **Portal URL:** `https://opendatanepal.com/dataset/list-of-main-bridges-of-srn`
- **Publisher / Organization:** Department of Roads (DoR), Government of Nepal (from SSRN 2015/16)
- **License:** Creative Commons Attribution (`CC BY 4.0` / `cc-by`, `http://www.opendefinition.org/licenses/cc-by`)
- **Normalized output:** `data/normalized/srn-bridges.json` (`1,706` accepted records)
- **Ingestion report:** `data/normalized/srn-ingestion-report.json`

### Re-running ingestion

```bash
npm run ingest:srn
```

This runs `scripts/ingest-srn.mjs`, which verifies the raw CSV's SHA-256 digest
and byte size against the manifest before ingestion, parses all rows with `parseStrictCsv`, runs
`ingestSrnCsv` (reusing `openDataNepalSrnAdapter` and the shared validation
engine), and deterministically regenerates `data/normalized/srn-bridges.json`
and `data/normalized/srn-ingestion-report.json`.

### Observed ingestion counts (2026-11-28)

| Metric | Count | Notes |
|--------|-------|-------|
| Raw data rows | 1,709 | Excludes 1 header row |
| Malformed CSV rows | 0 | Strict RFC 4180 parse |
| Accepted records | 1,706 | `1,693` `imported-unverified`, `13` `incomplete`; accepted results have no error-level diagnostics |
| Rejected records | 3 | Later duplicate source IDs (`26/H003/003`, `27/H003/004`, `26/F103/001`); the first occurrence is retained |
| Incomplete records | 13 | Accepted with `COORDINATE_MISSING` warning (source contains non-numeric placeholders) |
| Duplicate source records | 3 | Counted among rejected rows; each rejection identifies the first and duplicate data-row positions |
| Generated-ID collisions | 0 | A distinct-source collision raises `GENERATED_ID_COLLISION` and blocks the run |

The four distinct source records `35/F125/001`, `69/F148/003`, `35/F125/003`,
and `69/F148/001` are all retained. They formerly shared truncated hash IDs
with one another. Verified records are guarded by exact generated ID and by
adapter/source identity, including records that still carry legacy IDs.

Attribution: "Data sourced from Open Data Nepal under CC BY 4.0 — Government of Nepal, Department of Roads."

---

## 8. Synthetic fixtures

`src/registry/fixtures/syntheticBridges.ts` contains 5 synthetic records for development and testing.

- All have `status: 'fixture-synthetic'` and `license: 'BridgeWatch-Internal-Fixture'`.
- IDs are prefixed `BW-FIXTURE-*`.
- **Never display fixture records to end users as real Nepal bridges.**
- Fixtures are not counted in any "real bridge" statistics in the UI.

---

## 9. Limitations

- The SRN adapter covers main bridges on the Strategic Road Network only (~1,700 records). Local and rural bridges are not covered by this dataset.
- Width and construction year are absent from the SRN CSV; they remain `null` for all SRN records.
- Province is inferred from district name via a static lookup table; districts not in the table produce `province: undefined`.
- Coordinates in the SRN dataset are reported by the source; positional accuracy is not documented.
- No live HTTP fetching is implemented in this phase; callers must supply pre-downloaded rows.
- The registry does not contain inspection histories, damage assessments, or safety conclusions.
- No bridges are merged, combined, or matched across sources without an exact ID match.

---

## 10. Current product integration and limits

- **Explorer:** `src/components/views/BridgeExplorerView.tsx` joins the normalized registry to an OpenStreetMap tile layer. Search and province/district filters are available; only records with source-reported coordinates can be plotted. All matching locations are included and nearby markers are grouped in screen-space clusters at regional zoom. A corresponding record list and the paginated Registry provide non-map access.
- **Registry / Bridge Workspace:** `src/components/views/BridgeRegistryView.tsx` provides text search, 25-record pagination and side-by-side comparison of source attributes. Selecting an entry updates the shared profile context. Comparison does not assess condition or safety.
- **Profiles:** source ID, coordinate availability, status, missing information and provenance are shown separately. Province is inferred from district; coordinates and attributes remain source-reported, not field-verified. Width, construction year and inspection history are not supplied by this dataset.
- **Images:** `src/data/bridgePhotos.ts` associates documented Wikimedia Commons images only with source record `10/H001/075` (Koshi Barrage). Each image displays its creator, date and CC BY-SA license. Other records receive an explicit no-verified-photo state, not a generic substitute.
- **Map context:** OpenStreetMap tile attribution is displayed on the map. A user may opt into the recent regional USGS ComCat overlay. This is geographic context only, not bridge-damage information. Administrative boundary geometry is not currently integrated.
- **Global search:** The app header loads normalized bridge records on demand and searches source identity, name, district, province, local level and structural type. An exact source ID match is ranked first.
- **Events & hazards:** The live feed currently covers USGS ComCat earthquake reports for a 24-hour Nepal-region bounding box. Flood, rainfall, river-level, landslide, road-closure and bridge-damage feeds are not integrated. EXP-07 is separately identified as a synthetic-data model.
- **Infrastructure projects:** The workspace links to official source portals but has no verified project register or machine-readable project feed. It does not invent project entries, statuses, budgets or dates.
- **Simulator:** `src/components/views/BeamSimulatorView.tsx` uses user-entered SI-converted parameters and the separate analytical module `src/engineering/beam.ts`. Selecting a source record supplies context only; registry dimensions are not silently copied into the structural model.

The beam model is a simply supported prismatic Euler–Bernoulli beam with constant E and I, linear elastic small-deflection assumptions, one or more downward static point loads and a full-span uniform static load. It calculates reactions and response using superposed closed-form solutions. Maximum moment candidates are the point-load discontinuities, supports and zero-shear locations; maximum deflection is found from the analytical slope root. The moving axle tool performs a user-configurable quasi-static sweep and reports an absolute response envelope on a 200-interval spatial grid. Refine the vehicle-position step and compare results to check convergence. It does not model vehicle dynamics, impact amplification or fatigue. The 3D deformation scale is visual exaggeration only. This educational/research model is not a calibrated bridge digital twin, inspection, safety verdict, or design certification.
- **Explorer:** `src/components/views/BridgeExplorerView.tsx` joins the normalized registry to an OpenStreetMap tile layer. Search and province/district filters are available; only records with source-reported coordinates can be plotted. To keep the map responsive, it draws at most 400 matching locations plus the selected record at a time. This is a display cap, not a dataset truncation.
- **Registry:** `src/components/views/BridgeRegistryView.tsx` provides text search and 25-record pagination. Selecting an entry updates the shared profile context.
- **Profiles:** source ID, coordinate availability, status, missing information and provenance are shown separately. Province is inferred from district; coordinates and attributes remain source-reported, not field-verified. Width, construction year and inspection history are not supplied by this dataset.
- **Images:** `src/data/bridgePhotos.ts` associates documented Wikimedia Commons images only with source record `10/H001/075` (Koshi Barrage). Each image displays its creator, date and CC BY-SA license. Other records receive an explicit no-verified-photo state, not a generic substitute.
- **Map context:** OpenStreetMap tile attribution is displayed on the map. A user may opt into the recent regional USGS ComCat overlay. This is geographic context only, not bridge-damage information. Administrative boundary geometry is not currently integrated.
- **Simulator:** `src/components/views/BeamSimulatorView.tsx` uses user-entered SI-converted parameters and the separate analytical module `src/engineering/beam.ts`. Selecting a source record supplies context only; registry dimensions are not silently copied into the structural model.

The beam model is a simply supported prismatic Euler–Bernoulli beam with constant E and I, linear elastic small-deflection assumptions, a single static point load and a full-span uniform static load. It calculates support reactions, sampled shear and bending moment, and superposed closed-form deflection. The 3D deformation scale is visual exaggeration only. Reported maxima are selected from a 1,000-interval grid (0.001L position resolution). This educational/research model is not a calibrated bridge digital twin, inspection, safety verdict, or design certification.

No inferred bridge data is generated to fill missing source fields. SHM/EXP-01–07 remain synthetic and unchanged; earthquake records remain external hazard context, not structural observations.
