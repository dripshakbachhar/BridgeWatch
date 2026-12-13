/**
 * BridgeWatch Nepal Bridge Registry — SRN Dataset Ingestion Pipeline
 *
 * Reproducibly ingests the Open Data Nepal Strategic Road Network (SRN) CSV
 * using the strict RFC 4180 CSV parser, `openDataNepalSrnAdapter`, and the
 * shared validation engine (`runAdapter` + `checkVerifiedOverwrite`).
 *
 * Guarantees:
 *   - Malformed CSV rows are captured explicitly, never silently dropped.
 *   - Source record IDs and provenance metadata are preserved verbatim.
 *   - Missing values remain null/undefined; questionable coordinates are not repaired.
 *   - Verified records are protected from silent overwrites.
 *   - Repeated runs with identical inputs and timestamps produce identical output.
 *
 * @module registry/ingestSrn
 */

import { parseStrictCsv, type MalformedCsvRow } from './csv';
import { runAdapter } from './adapter';
import { checkVerifiedOverwrite } from './validation';
import {
  createOpenDataNepalSrnAdapter,
  type OpenDataNepalSrnRawRow,
} from './adapters/openDataNepalSrn';
import type {
  BridgeInventoryRecord,
  IngestionReport,
  RecordValidationResult,
  ValidationDiagnostic,
} from './types';

export const SRN_REQUIRED_HEADERS: string[] = [
  'Bridge Identification',
  'Chainage',
  'Name of Bridge/Khola',
  'Type of Bridge',
  'Bridge Length',
  'No of Spans',
  'District',
  'Latitude',
  'Longitude',
];

export interface SrnIngestionOptions {
  /** Deterministic ingestion timestamp (Unix ms UTC). */
  ingestedAt?: number;
  /** Source dataset last-modified ISO 8601 string from CKAN metadata. */
  sourceUpdatedDate?: string | null;
  /** SHA-256 hex digest of the raw CSV file, if computed by caller. */
  sha256?: string;
  /** Byte size of the committed raw CSV representation, if computed by caller. */
  sizeBytes?: number;
  /** ISO 8601 UTC timestamp when the raw CSV was retrieved. */
  retrievedAt?: string;
  /** Existing registry records to protect verified entries against silent overwrites. */
  existingRecords?: BridgeInventoryRecord[];
}

export interface SrnIngestionSummary {
  rawRowCount: number;
  malformedRowCount: number;
  acceptedCount: number;
  rejectedCount: number;
  incompleteCount: number;
  duplicateSourceCount: number;
  generatedCollisionCount: number;
  verifiedOverwriteBlockedCount: number;
}

export interface SrnIngestionOutcome {
  records: BridgeInventoryRecord[];
  malformedRows: MalformedCsvRow[];
  report: IngestionReport;
  summary: SrnIngestionSummary;
  sourceMetadata: {
    sourceName: string;
    sourceUrl: string;
    license: string;
    sourceUpdatedDate: string | null;
    sha256: string | null;
    sizeBytes: number | null;
    retrievedAt: string | null;
  };
}

export class GeneratedIdCollisionError extends Error {
  readonly diagnostic: ValidationDiagnostic;

  constructor(diagnostic: ValidationDiagnostic) {
    super(diagnostic.message);
    this.name = 'GeneratedIdCollisionError';
    this.diagnostic = diagnostic;
  }
}

export function assertNoGeneratedIdCollisions(
  results: readonly RecordValidationResult[]
): void {
  const sourceIdByGeneratedId = new Map<string, string>();
  for (const result of results) {
    if (!result.accepted || !result.record) {
      continue;
    }

    const { id, sourceRecordId } = result.record;
    const previousSourceId = sourceIdByGeneratedId.get(id);
    if (previousSourceId !== undefined && previousSourceId !== sourceRecordId) {
      throw new GeneratedIdCollisionError({
        field: 'id',
        severity: 'error',
        code: 'GENERATED_ID_COLLISION',
        message:
          `Generated Bridge ID "${id}" maps to distinct source IDs ` +
          `"${previousSourceId}" and "${sourceRecordId}". Ingestion is blocked.`,
      });
    }
    sourceIdByGeneratedId.set(id, sourceRecordId);
  }
}

/**
 * Ingest raw Open Data Nepal SRN CSV text into validated BridgeInventoryRecords.
 */
export function ingestSrnCsv(
  csvText: string,
  options: SrnIngestionOptions = {}
): SrnIngestionOutcome {
  const ingestedAt = options.ingestedAt ?? Date.now();
  const sourceUpdatedDate = options.sourceUpdatedDate ?? '2026-06-14T16:36:46.741594';

  const parsed = parseStrictCsv<OpenDataNepalSrnRawRow>(csvText, SRN_REQUIRED_HEADERS);
  const adapter = createOpenDataNepalSrnAdapter({
    ingestedAt,
    sourceUpdatedDate,
  });

  const baseReport = runAdapter(adapter, parsed.rows, { detectDuplicateIds: false });
  assertNoGeneratedIdCollisions(baseReport.results);
  const existingById = new Map<string, BridgeInventoryRecord>();
  const existingBySourceId = new Map<string, BridgeInventoryRecord>();
  for (const rec of options.existingRecords ?? []) {
    existingById.set(rec.id, rec);
    if (rec.provenance.adapterName === adapter.adapterName) {
      existingBySourceId.set(rec.sourceRecordId, rec);
    }
  }

  let verifiedOverwriteBlockedCount = 0;
  const finalRecords: BridgeInventoryRecord[] = [];
  const firstSourceRow = new Map<string, number>();
  let duplicateSourceCount = 0;

  for (let rowIndex = 0; rowIndex < baseReport.results.length; rowIndex++) {
    const res = baseReport.results[rowIndex];
    const sourceRecordId = res.record?.sourceRecordId ?? res.sourceRecordId;
    const firstOccurrence = firstSourceRow.get(sourceRecordId);
    if (firstOccurrence !== undefined) {
      duplicateSourceCount++;
      res.accepted = false;
      res.record = null;
      if (!res.diagnostics.some((d) => d.code === 'DUPLICATE_SOURCE_ID')) {
        res.diagnostics.push({
          field: 'sourceRecordId',
          severity: 'error',
          code: 'DUPLICATE_SOURCE_ID',
          message:
            `Duplicate source record ID "${sourceRecordId}" at data row ${rowIndex + 1}; ` +
            `the first occurrence at data row ${firstOccurrence + 1} was retained.`,
        });
      }
      continue;
    }
    firstSourceRow.set(sourceRecordId, rowIndex);

    if (!res.accepted || !res.record) {
      continue;
    }

    const existing =
      existingById.get(res.record.id) ?? existingBySourceId.get(res.record.sourceRecordId);
    if (existing) {
      const overwriteDiag = checkVerifiedOverwrite(existing, res.record);
      if (overwriteDiag) {
        verifiedOverwriteBlockedCount++;
        res.accepted = false;
        res.record = null;
        res.diagnostics.push(overwriteDiag);
        finalRecords.push(existing);
        continue;
      }
    }

    finalRecords.push(res.record);
  }

  // Recompute counts if verified overwrite guard rejected any records,
  // and include malformed CSV rows in rejectedCount / inputRowCount.
  const acceptedCount = baseReport.results.filter((r) => r.accepted).length;
  const incompleteCount = baseReport.results.filter(
    (r) => r.accepted && r.diagnostics.some((d) => d.severity === 'warning')
  ).length;
  const rejectedCount =
    baseReport.results.filter((r) => !r.accepted).length + parsed.malformedRows.length;
  const rawRowCount = parsed.rows.length + parsed.malformedRows.length;

  const report: IngestionReport = {
    ...baseReport,
    runAt: ingestedAt,
    inputRowCount: rawRowCount,
    acceptedCount,
    rejectedCount,
    incompleteCount,
  };

  return {
    records: finalRecords,
    malformedRows: parsed.malformedRows,
    report,
    summary: {
      rawRowCount,
      malformedRowCount: parsed.malformedRows.length,
      acceptedCount,
      rejectedCount,
      incompleteCount,
      duplicateSourceCount,
      generatedCollisionCount: 0,
      verifiedOverwriteBlockedCount,
    },
    sourceMetadata: {
      sourceName: 'Comprehensive List of Main Bridges in the Strategic Road Network (SRN) of Nepal',
      sourceUrl: 'https://opendatanepal.com/dataset/list-of-main-bridges-of-srn',
      license: 'CC BY 4.0',
      sourceUpdatedDate,
      sha256: options.sha256 ?? null,
      sizeBytes: options.sizeBytes ?? null,
      retrievedAt: options.retrievedAt ?? null,
    },
  };
}
