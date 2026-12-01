# Nepal Data Source Register

**Status:** Initial source assessment  
**Scope:** Candidate datasets for the BridgeWatch Nepal infrastructure context  
**Rule:** A public webpage is not automatically an open API, and a mapped asset is not automatically a verified construction project.

## Source and integration register

| Domain | Candidate source | What it can contribute | Current integration decision |
|---|---|---|---|
| Strategic Road Network (SRN) main bridges | [Open Data Nepal — Comprehensive List of Main Bridges in the SRN](https://opendatanepal.com/dataset/list-of-main-bridges-of-srn) (DoR SSRN 2015/16) | Bridge ID, chainage, name/khola, structural type, length (m), span count, district, WGS-84 coordinates (1,709 raw rows / 1,706 accepted) | **Ingested (Phase 2, Task 2.1).** Verified CC BY 4.0 (`cc-by`) via `api.opendatanepal.com`. Raw CSV preserved at `data/raw/opendatanepal-srn-bridges.csv` (154,872 committed bytes; SHA-256 `547b92ce3be3bbaab322d0be12610a77b14e8dd40450b528a21b73f26f3c3b53b`). Three repeated source IDs are rejected after the first occurrence; the four distinct records previously lost to generated-ID collisions are retained. Records remain `imported-unverified` or `incomplete`. |
| Rainfall, river watch, road status | [BIPAD Portal – real-time dashboard](https://bipadportal.gov.np/realtime/) | National rain-watch, river-watch and road-watch observations/status displayed by the portal | Candidate source only. Verify documented API, terms, stable identifiers, update cadence and redistribution permission before automated ingestion. Do not scrape the dashboard as a substitute for an API. |
| Hydrology and streamflow | [Government Hydrology portal](https://hydrology.gov.np/) | River watch, rainfall watch, streamflow and flood-forecast information | Candidate official source. Public display is confirmed; direct machine-readable access and reuse terms remain to be verified. |
| Meteorological and hydrological observations | [Department of Hydrology and Meteorology data service](https://www.dhm.gov.np/request-data) | Official observation datasets through a formal request process | Permission-gated. Obtain and preserve the applicable terms before importing, storing, redistributing or publishing any supplied data. |
| Earthquake events | [USGS FDSN Event API](https://earthquake.usgs.gov/fdsnws/event/1/) | Queryable earthquake catalogue, including GeoJSON responses | Initial API candidate for regional seismic context. Record event origin time, update time, magnitude type, location, depth, event identifier and source. Do not interpret regional event records as bridge-specific damage evidence. |
| National geospatial layers | [National Geoportal](https://www.nationalgeoportal.gov.np/) | Government geospatial datasets, metadata, map services and downloads | Dataset-by-dataset review required. Some downloads require login. Record publisher, metadata, license/terms, version and date before use. |
| Administrative boundaries | [LocalBoundaries of Nepal](https://localboundries.oknp.org/download/) | 7 provinces, 77 districts and local-level boundaries in GeoJSON/TopoJSON and other formats | Strong candidate for the first atlas layer. The catalog states WGS84 (EPSG:4326) and CC BY 4.0. Note: its district polygons are dissolved from local-level boundaries; retain that provenance and verify the exact release before use. |
| Nepal geospatial catalogue | [GeoNepal](https://geonepal.info/) | Discovery of transportation, boundaries, disaster, environment and other layers | Discovery catalogue, not blanket permission. Inspect the original publisher and license for every selected layer. |
| Base roads and geographic features | [OpenStreetMap](https://www.openstreetmap.org/) | Community-maintained road and geographic features | Candidate for a clearly attributed basemap/context layer. Review ODbL obligations, attribution requirements, extract provenance and update date before distribution. |

## Data classes shown in the product

Every imported record or displayed asset must carry a provenance class:

- **Verified source data:** obtained from an identified publisher with documented terms and metadata.
- **Public live observation:** a time-stamped observation from an identified public feed. It is not necessarily an official engineering inspection.
- **Permission-gated data:** not integrated until the required access and reuse permission are obtained.
- **Modelled estimate:** a computed value with a named method, inputs, units, uncertainty/limitations and calculation timestamp.
- **Illustrative asset:** used to explain the interface or geography; never presented as an actual construction project or monitored bridge.
- **Synthetic SHM measurement:** generated for simulation or controlled experiments; never presented as a field sensor reading.

## Required provenance fields

A source adapter should preserve, where available:

- publisher and source URL
- dataset/feed name and source record identifier
- observed time and fetched time (UTC internally; display Nepal time where useful)
- geographic coordinates and coordinate reference system
- measurement value, unit and quality/status flags
- license, terms or permission reference
- dataset version or source update timestamp
- transformation/calculation name and version
- missing-data and stale-data state

## Integration gates

1. Confirm the source is authoritative for the data domain.
2. Identify a documented API, download, or explicitly permitted access method.
3. Check license, attribution, redistribution and retention conditions.
4. Confirm schema, units, coordinate reference system, station/asset identifiers and update cadence.
5. Validate timestamps, missing values, duplicates, outliers and station metadata.
6. Store the raw source record separately from transformed values.
7. Show last successful fetch, observation time, source status and staleness in the UI.
8. Never convert weather, rainfall, river, road or earthquake context into a structural safety verdict without a validated engineering model and appropriate asset-specific evidence.

## First integration sequence

1. Implement the provider-neutral ingestion and provenance model.
2. Add the documented USGS earthquake feed as the first API-backed external context layer.
3. Use the LocalBoundaries Nepal administrative files as the initial atlas geometry after recording release metadata and CC BY 4.0 attribution.
4. Investigate BIPAD and DHM machine-readable access and permission; keep those adapters disabled until verified.
5. Add selected National Geoportal / GeoNepal / OpenStreetMap layers only after per-dataset license and metadata review.
6. Connect external environmental context to SHM only through explicit, documented analysis; keep it separate from direct structural sensor evidence.

## Important limitation

The existing BridgeWatch structural monitoring engine remains a synthetic-data research prototype until real, asset-specific sensor data and validation are available. External Nepal datasets enrich geographic and environmental context; they do not turn synthetic sensor simulations into real structural monitoring.
