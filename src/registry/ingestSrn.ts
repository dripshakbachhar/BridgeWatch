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
import type { BridgeInventoryRecord, IngestionReport, ValidationDiagnostic } from './types';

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
  duplicateIdCount: number;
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
    retrievedAt: string | null;
  };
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

  const baseReport = runAdapter(adapter, parsed.rows);
  const existingById = new Map<string, BridgeInventoryRecord>();
  for (const rec of options.existingRecords ?? []) {
    existingById.set(rec.id, rec);
  }

  let verifiedOverwriteBlockedCount = 0;
  const finalRecords: BridgeInventoryRecord[] = [];
  const seenIds = new Set<string>();
  let duplicateIdCount = 0;

  for (const res of baseReport.results) {
    if (!res.accepted || !res.record) {
      continue;
    }

    if (seenIds.has(res.record.id)) {
      duplicateIdCount++;
      const dupId = res.record.id;
      res.accepted = false;
      res.record = null;
      if (!res.diagnostics.some((d: ValidationDiagnostic) => d.code === 'DUPLICATE_ID')) {
        res.diagnostics.push({
          field: 'id',
          severity: 'error',
          code: 'DUPLICATE_ID',
          message: `Duplicate Bridge ID "${dupId}" (sourceRecordId "${res.sourceRecordId}") rejected to preserve unique registry keys.`,
        });
      }
      continue;
    }
    seenIds.add(res.record.id);

    const existing = existingById.get(res.record.id);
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
      duplicateIdCount,
      verifiedOverwriteBlockedCount,
    },
    sourceMetadata: {
      sourceName: 'Comprehensive List of Main Bridges in the Strategic Road Network (SRN) of Nepal',
      sourceUrl: 'https://opendatanepal.com/dataset/list-of-main-bridges-of-srn',
      license: 'CC BY 4.0',
      sourceUpdatedDate,
      sha256: options.sha256 ?? null,
      retrievedAt: options.retrievedAt ?? null,
    },
  };
}
