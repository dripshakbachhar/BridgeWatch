/**
 * BridgeWatch Nepal Bridge Registry — Core Type Definitions
 *
 * Separation of concerns:
 *   - BridgeInventoryRecord   : physical asset identity and location
 *   - BridgeInspectionRef     : placeholder reference (implemented in future phase)
 *   - BridgeSensorAssignment  : link between a registry entry and an SHM channel
 *
 * Units:
 *   - Lengths: metres (m)
 *   - Coordinates: decimal degrees, WGS-84 / EPSG:4326
 *   - Timestamps: Unix epoch milliseconds (UTC)
 *   - Chainage: kilometres from road start (km)
 *
 * @module registry/types
 */

// ---------------------------------------------------------------------------
// Administrative geography
// ---------------------------------------------------------------------------

/** Nepal's seven provinces (federal constitution, 2015). */
export type NepalProvince =
  | 'Koshi'               // Province No. 1
  | 'Madhesh'             // Province No. 2
  | 'Bagmati'             // Province No. 3
  | 'Gandaki'             // Province No. 4
  | 'Lumbini'             // Province No. 5
  | 'Karnali'             // Province No. 6
  | 'Sudurpashchim';      // Province No. 7

/** Canonical list of Nepal's 77 districts (2015 federal restructuring). */
export type NepalDistrict = string; // Refined to enum in future phase

/** Administrative boundary reference. All fields are optional because
 *  source records vary in administrative granularity. */
export interface AdminBoundaryRef {
  province?: NepalProvince;
  district?: NepalDistrict;
  /** Local-level unit name (municipality / gaupalika). */
  localLevel?: string;
}

// ---------------------------------------------------------------------------
// Coordinate representation
// ---------------------------------------------------------------------------

export type CoordinateReferenceSystem = 'EPSG:4326'; // WGS-84 decimal degrees

export interface BridgeCoordinate {
  /** Decimal degrees latitude.  Valid range: 26.347°N – 30.447°N (Nepal bbox). */
  latitude: number;
  /** Decimal degrees longitude.  Valid range: 80.058°E – 88.201°E (Nepal bbox). */
  longitude: number;
  crs: CoordinateReferenceSystem;
  /** Positional accuracy note from source, if provided. */
  accuracyNote?: string;
}

// ---------------------------------------------------------------------------
// Structural attributes
// ---------------------------------------------------------------------------

/** Structural / material type classification as recorded in DoR / SRN data. */
export type BridgeStructuralType =
  | 'RCC'                   // Reinforced Concrete
  | 'Steel'                 // Steel girder / plate
  | 'Suspension'            // Suspension (foot / vehicle)
  | 'Bailey'                // Bailey panel bridge
  | 'VentedPipe'            // Vented pipe culvert crossing
  | 'PrecastConcrete'       // Pre-stressed / pre-cast concrete
  | 'CompositeSteel'        // Composite steel-concrete
  | 'Timber'                // Timber deck
  | 'CableStayed'           // Cable-stayed
  | 'ArchRCC'               // RCC arch
  | 'Unknown';              // Type not recorded in source

/** Road classification along Nepal's strategic road network. */
export type RoadClass =
  | 'SRN-National'          // Strategic Road Network, national highway
  | 'SRN-FeederRoad'        // Strategic Road Network, feeder road
  | 'ProvincialRoad'
  | 'DistrictRoad'
  | 'LocalRoad'
  | 'Unknown';

// ---------------------------------------------------------------------------
// Provenance and verification
// ---------------------------------------------------------------------------

/**
 * Verification status of a registry record.
 *
 * Records MUST NOT be promoted to a higher status unless the
 * corresponding evidence gate is passed (see docs/REGISTRY-SCHEMA.md).
 */
export type RegistryRecordStatus =
  | 'verified'              // Cross-referenced with authoritative source; coordinates field-confirmed
  | 'imported-unverified'   // Ingested from licensed source; not yet independently checked
  | 'incomplete'            // Required fields missing; accepted with diagnostics
  | 'conflicting'           // Same bridge found in multiple sources with incompatible attributes
  | 'fixture-synthetic';    // Explicitly synthetic; never presented as a real Nepal bridge

/** Source of a registry record. */
export interface RegistryRecordProvenance {
  /** Human-readable name of the originating dataset. */
  sourceName: string;
  /** Canonical URL of the dataset or publisher. */
  sourceUrl: string;
  /** Unique record identifier as it appears in the source file. */
  sourceRecordId: string;
  /** Dataset-level license identifier (e.g. 'CC BY 4.0'). */
  license: string;
  /** ISO 8601 date string of the source dataset version or last update. */
  sourceUpdatedDate: string | null;
  /** Unix epoch ms when this record was ingested by BridgeWatch. */
  ingestedAt: number;
  /** Name and version of the adapter that produced this record. */
  adapterName: string;
  adapterVersion: string;
}

// ---------------------------------------------------------------------------
// Core bridge inventory record
// ---------------------------------------------------------------------------

/**
 * BridgeInventoryRecord is the canonical unit of the Bridge Registry.
 *
 * It represents a single physical bridge structure identified in a
 * licensed source dataset.  It does NOT contain:
 *   - inspection findings (future BridgeInspectionRecord)
 *   - SHM sensor readings (src/engineering/types.ts)
 *   - cost or maintenance projections (future phase)
 *   - damage assessments or safety conclusions
 */
export interface BridgeInventoryRecord {
  // ---- Identity -----------------------------------------------------------
  /**
   * Stable BridgeWatch identifier.  Format: BW-<uppercase-source-code>-<padded-seq>.
   * Generated deterministically from (adapterName + sourceRecordId).
   * Never re-use a retired ID; mark deleted records as archived instead.
   */
  id: string;

  /**
   * Bridge name or locally known name. May be the river/khola name when
   * a bridge-specific name is absent in the source.
   */
  name: string;

  /** Source record identifier verbatim (e.g. DoR bridge code "04/H001/001"). */
  sourceRecordId: string;

  // ---- Administrative location --------------------------------------------
  admin: AdminBoundaryRef;

  // ---- Physical location --------------------------------------------------
  /** Null when coordinates are absent or could not be parsed. */
  coordinate: BridgeCoordinate | null;

  /**
   * Chainage: distance along the road from the route start (km).
   * Present in DoR SRN data; absent for many other sources.
   */
  chainageKm?: number;

  // ---- Structural attributes ----------------------------------------------
  structuralType: BridgeStructuralType;

  /** Total bridge length (m).  Null when not recorded. */
  lengthM: number | null;

  /** Carriageway width (m).  Null when not recorded. */
  widthM: number | null;

  /** Number of spans.  Null when not recorded. */
  spanCount: number | null;

  /** Road or route classification. */
  roadClass: RoadClass;

  /**
   * Four-digit year of original construction.
   * Null when not available in source; do not estimate.
   */
  constructionYear: number | null;

  // ---- Provenance and status ----------------------------------------------
  status: RegistryRecordStatus;
  provenance: RegistryRecordProvenance;

  /** Unix epoch ms of the last update to this registry record. */
  updatedAt: number;
}

// ---------------------------------------------------------------------------
// Cross-references (stubs for future phases — not implemented here)
// ---------------------------------------------------------------------------

/**
 * Lightweight link between a registry entry and a future inspection record.
 * Not implemented in Phase 2 Task 1.
 */
export interface BridgeInspectionRef {
  bridgeId: string;
  inspectionId: string;
}

/**
 * Link between a registry entry and a BridgeWatch SHM virtual channel set.
 * Virtual channels remain synthetic until real sensors are commissioned.
 */
export interface BridgeSensorAssignment {
  bridgeId: string;
  /** SHM simulation scenario applied for this bridge (synthetic only). */
  simulationScenario: string;
  /** Explicit note that this is a synthetic assignment, not a real installation. */
  syntheticNote: 'This is a synthetic sensor assignment for research purposes only.';
}

// ---------------------------------------------------------------------------
// Validation types
// ---------------------------------------------------------------------------

export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface ValidationDiagnostic {
  field: string;
  severity: ValidationSeverity;
  code: string;
  message: string;
}

/** Full outcome of validating a single raw source row. */
export interface RecordValidationResult {
  sourceRecordId: string;
  accepted: boolean;
  record: BridgeInventoryRecord | null;
  diagnostics: ValidationDiagnostic[];
}

// ---------------------------------------------------------------------------
// Ingestion report
// ---------------------------------------------------------------------------

export interface IngestionReport {
  adapterName: string;
  adapterVersion: string;
  runAt: number;
  inputRowCount: number;
  acceptedCount: number;
  rejectedCount: number;
  incompleteCount: number;
  results: RecordValidationResult[];
}
