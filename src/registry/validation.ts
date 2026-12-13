/**
 * BridgeWatch Nepal Bridge Registry — Validation Engine
 *
 * Rules:
 *   - Every diagnostic is returned; nothing is silently discarded.
 *   - A record is rejected (accepted=false) only on 'error' severity issues.
 *   - 'warning' and 'info' diagnostics allow the record through with status 'incomplete'.
 *   - Bridges are NEVER merged on name or geographic similarity alone.
 *   - Verified records may not be silently overwritten by a re-import.
 *
 * @module registry/validation
 */

import type {
  BridgeInventoryRecord,
  BridgeCoordinate,
  RecordValidationResult,
  ValidationDiagnostic,
  NepalProvince,
} from './types';

// ---------------------------------------------------------------------------
// Nepal geographic bounding box (WGS-84 decimal degrees)
// ---------------------------------------------------------------------------
const NEPAL_BBOX = {
  latMin: 26.347,
  latMax: 30.447,
  lonMin: 80.058,
  lonMax: 88.201,
} as const;

// ---------------------------------------------------------------------------
// Valid province names
// ---------------------------------------------------------------------------
const VALID_PROVINCES: NepalProvince[] = [
  'Koshi',
  'Madhesh',
  'Bagmati',
  'Gandaki',
  'Lumbini',
  'Karnali',
  'Sudurpashchim',
];

// ---------------------------------------------------------------------------
// ID format
// ---------------------------------------------------------------------------
const BRIDGE_ID_RE =
  /^BW-(?:[A-Z0-9]+-\d{6}|[A-Z0-9]+-[0-9A-F]*-[0-9A-F]*)$/;

// ---------------------------------------------------------------------------
// Individual validators
// ---------------------------------------------------------------------------

function validateId(id: string, diags: ValidationDiagnostic[]): void {
  if (!id || id.trim() === '') {
    diags.push({
      field: 'id',
      severity: 'error',
      code: 'ID_MISSING',
      message: 'Bridge ID is required and must not be empty.',
    });
    return;
  }
  if (!BRIDGE_ID_RE.test(id)) {
    diags.push({
      field: 'id',
      severity: 'error',
      code: 'ID_FORMAT_INVALID',
      message: `Bridge ID "${id}" must use the lossless encoded identity form or a supported legacy ID form.`,
    });
  }
}

function validateName(name: string, diags: ValidationDiagnostic[]): void {
  if (!name || name.trim() === '') {
    diags.push({
      field: 'name',
      severity: 'error',
      code: 'NAME_MISSING',
      message: 'Bridge name is required.',
    });
  }
}

function validateSourceRecordId(srcId: string, diags: ValidationDiagnostic[]): void {
  if (!srcId || srcId.trim() === '') {
    diags.push({
      field: 'sourceRecordId',
      severity: 'error',
      code: 'SOURCE_RECORD_ID_MISSING',
      message: 'Source record ID must be preserved from the originating dataset.',
    });
  }
}

function validateAdmin(
  admin: BridgeInventoryRecord['admin'],
  diags: ValidationDiagnostic[]
): void {
  if (!admin.province && !admin.district) {
    diags.push({
      field: 'admin',
      severity: 'warning',
      code: 'ADMIN_NO_PROVINCE_OR_DISTRICT',
      message: 'Neither province nor district is recorded for this bridge.',
    });
  }
  if (admin.province && !VALID_PROVINCES.includes(admin.province as NepalProvince)) {
    diags.push({
      field: 'admin.province',
      severity: 'error',
      code: 'ADMIN_PROVINCE_UNKNOWN',
      message: `Province "${admin.province}" is not a recognised Nepal province.`,
    });
  }
}

function validateCoordinate(
  coord: BridgeCoordinate | null,
  diags: ValidationDiagnostic[]
): void {
  if (coord === null) {
    diags.push({
      field: 'coordinate',
      severity: 'warning',
      code: 'COORDINATE_MISSING',
      message: 'No coordinates are available for this bridge.',
    });
    return;
  }
  const { latitude: lat, longitude: lon } = coord;
  if (typeof lat !== 'number' || isNaN(lat)) {
    diags.push({
      field: 'coordinate.latitude',
      severity: 'error',
      code: 'COORDINATE_LAT_INVALID',
      message: `Latitude "${lat}" is not a valid number.`,
    });
  } else if (lat < NEPAL_BBOX.latMin || lat > NEPAL_BBOX.latMax) {
    diags.push({
      field: 'coordinate.latitude',
      severity: 'error',
      code: 'COORDINATE_LAT_OUT_OF_RANGE',
      message: `Latitude ${lat}° is outside Nepal bounding box (${NEPAL_BBOX.latMin}–${NEPAL_BBOX.latMax}°N).`,
    });
  }
  if (typeof lon !== 'number' || isNaN(lon)) {
    diags.push({
      field: 'coordinate.longitude',
      severity: 'error',
      code: 'COORDINATE_LON_INVALID',
      message: `Longitude "${lon}" is not a valid number.`,
    });
  } else if (lon < NEPAL_BBOX.lonMin || lon > NEPAL_BBOX.lonMax) {
    diags.push({
      field: 'coordinate.longitude',
      severity: 'error',
      code: 'COORDINATE_LON_OUT_OF_RANGE',
      message: `Longitude ${lon}° is outside Nepal bounding box (${NEPAL_BBOX.lonMin}–${NEPAL_BBOX.lonMax}°E).`,
    });
  }
  if (coord.crs !== 'EPSG:4326') {
    diags.push({
      field: 'coordinate.crs',
      severity: 'error',
      code: 'COORDINATE_CRS_UNSUPPORTED',
      message: `CRS "${coord.crs}" is not supported. Only EPSG:4326 (WGS-84) is accepted.`,
    });
  }
}

function validateMeasurements(
  record: BridgeInventoryRecord,
  diags: ValidationDiagnostic[]
): void {
  if (record.lengthM !== null) {
    if (typeof record.lengthM !== 'number' || isNaN(record.lengthM) || record.lengthM <= 0) {
      diags.push({
        field: 'lengthM',
        severity: 'error',
        code: 'LENGTH_INVALID',
        message: `Bridge length "${record.lengthM}" must be a positive number of metres.`,
      });
    } else if (record.lengthM > 2000) {
      // Longest bridge in Nepal (Koshi) ~600 m; 2 km is a generous sanity bound
      diags.push({
        field: 'lengthM',
        severity: 'warning',
        code: 'LENGTH_UNUSUALLY_LARGE',
        message: `Bridge length ${record.lengthM} m exceeds 2 000 m — please verify source value.`,
      });
    }
  }
  if (record.widthM !== null) {
    if (typeof record.widthM !== 'number' || isNaN(record.widthM) || record.widthM <= 0) {
      diags.push({
        field: 'widthM',
        severity: 'error',
        code: 'WIDTH_INVALID',
        message: `Bridge width "${record.widthM}" must be a positive number of metres.`,
      });
    }
  }
  if (record.spanCount !== null) {
    if (
      !Number.isInteger(record.spanCount) ||
      record.spanCount <= 0
    ) {
      diags.push({
        field: 'spanCount',
        severity: 'error',
        code: 'SPAN_COUNT_INVALID',
        message: `Span count "${record.spanCount}" must be a positive integer.`,
      });
    }
  }
  if (record.constructionYear !== null) {
    const year = record.constructionYear;
    if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear()) {
      diags.push({
        field: 'constructionYear',
        severity: 'error',
        code: 'CONSTRUCTION_YEAR_INVALID',
        message: `Construction year "${year}" must be a four-digit year between 1900 and the current year.`,
      });
    }
  }
  if (record.chainageKm !== undefined && record.chainageKm !== null) {
    if (typeof record.chainageKm !== 'number' || isNaN(record.chainageKm) || record.chainageKm < 0) {
      diags.push({
        field: 'chainageKm',
        severity: 'error',
        code: 'CHAINAGE_INVALID',
        message: `Chainage "${record.chainageKm}" must be a non-negative number of kilometres.`,
      });
    }
  }
}

function validateProvenance(
  provenance: BridgeInventoryRecord['provenance'],
  diags: ValidationDiagnostic[]
): void {
  if (!provenance.sourceName || provenance.sourceName.trim() === '') {
    diags.push({
      field: 'provenance.sourceName',
      severity: 'error',
      code: 'PROVENANCE_SOURCE_NAME_MISSING',
      message: 'Provenance source name is required.',
    });
  }
  if (!provenance.sourceUrl || provenance.sourceUrl.trim() === '') {
    diags.push({
      field: 'provenance.sourceUrl',
      severity: 'error',
      code: 'PROVENANCE_SOURCE_URL_MISSING',
      message: 'Provenance source URL is required.',
    });
  }
  if (!provenance.license || provenance.license.trim() === '') {
    diags.push({
      field: 'provenance.license',
      severity: 'error',
      code: 'PROVENANCE_LICENSE_MISSING',
      message: 'License must be recorded before a record is ingested.',
    });
  }
  if (!provenance.adapterName || provenance.adapterName.trim() === '') {
    diags.push({
      field: 'provenance.adapterName',
      severity: 'error',
      code: 'PROVENANCE_ADAPTER_MISSING',
      message: 'Adapter name is required for traceability.',
    });
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Validate a single BridgeInventoryRecord.
 *
 * Returns a RecordValidationResult with:
 *   - `accepted = true` when there are no 'error'-severity diagnostics.
 *   - `accepted = false` when at least one 'error' exists.
 *   - The original record (or null on rejection) for downstream use.
 */
export function validateBridgeRecord(
  record: BridgeInventoryRecord
): RecordValidationResult {
  const diags: ValidationDiagnostic[] = [];

  validateId(record.id, diags);
  validateName(record.name, diags);
  validateSourceRecordId(record.sourceRecordId, diags);
  validateAdmin(record.admin, diags);
  validateCoordinate(record.coordinate, diags);
  validateMeasurements(record, diags);
  validateProvenance(record.provenance, diags);

  const hasErrors = diags.some((d) => d.severity === 'error');
  return {
    sourceRecordId: record.sourceRecordId,
    accepted: !hasErrors,
    record: hasErrors ? null : record,
    diagnostics: diags,
  };
}

/**
 * Detect duplicate IDs within a collection of validated records.
 * Returns one diagnostic per duplicate ID found.
 *
 * Records MUST NOT be merged on name or coordinate similarity.
 * Only stable IDs may be used for deduplication.
 */
export function detectDuplicateIds(
  records: BridgeInventoryRecord[]
): ValidationDiagnostic[] {
  const seen = new Map<string, number>(); // id -> count
  for (const r of records) {
    seen.set(r.id, (seen.get(r.id) ?? 0) + 1);
  }
  const diags: ValidationDiagnostic[] = [];
  for (const [id, count] of seen.entries()) {
    if (count > 1) {
      diags.push({
        field: 'id',
        severity: 'error',
        code: 'DUPLICATE_ID',
        message: `Bridge ID "${id}" appears ${count} times in the ingested dataset. Each ID must be unique.`,
      });
    }
  }
  return diags;
}

/**
 * Guard against silently overwriting a 'verified' record.
 * Returns a diagnostic if an incoming import record would replace a verified one.
 */
export function checkVerifiedOverwrite(
  existing: BridgeInventoryRecord,
  incoming: BridgeInventoryRecord
): ValidationDiagnostic | null {
  if (existing.status === 'verified') {
    return {
      field: 'status',
      severity: 'error',
      code: 'VERIFIED_RECORD_OVERWRITE_BLOCKED',
      message: `Record "${existing.id}" has status "verified" and must not be silently overwritten by an import. ` +
        `Resolve the conflict manually before updating.`,
    };
  }
  return null;
}
