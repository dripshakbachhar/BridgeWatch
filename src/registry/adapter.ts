/**
 * BridgeWatch Nepal Bridge Registry — Source Adapter Interface
 *
 * All source adapters implement SourceAdapter<RawRow>.
 * An adapter:
 *   1. Accepts raw source rows (typed per dataset).
 *   2. Maps each row to a BridgeInventoryRecord.
 *   3. Runs the shared validation engine on each record.
 *   4. Reports accepted, rejected, and incomplete counts.
 *   5. Never silently discards rows — all outcomes appear in IngestionReport.
 *
 * Adding a new real data source:
 *   - Confirm the source is accessible under a compatible license.
 *   - Implement SourceAdapter<YourRawRow> and export it.
 *   - Add a row to docs/REGISTRY-SCHEMA.md under the Sources table.
 *
 * @module registry/adapter
 */

import { validateBridgeRecord } from './validation';
import type { BridgeInventoryRecord, IngestionReport, RecordValidationResult } from './types';

// ---------------------------------------------------------------------------
// Adapter interface
// ---------------------------------------------------------------------------

export interface SourceAdapter<RawRow> {
  /** Short human-readable name, used in provenance and reports. */
  readonly adapterName: string;
  readonly adapterVersion: string;

  /** Parse and map one raw source row to a BridgeInventoryRecord. */
  mapRow(row: RawRow, index: number): BridgeInventoryRecord;
}

export interface RunAdapterOptions {
  /** Defer identity-aware duplicate handling to the source-specific ingestion layer. */
  detectDuplicateIds?: boolean;
}

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

/**
 * Run an adapter over a list of raw rows.
 *
 * - Validates each record after mapping.
 * - Rejects later duplicate IDs by default, leaving the first occurrence clean.
 * - Returns a complete, immutable IngestionReport.
 *
 * Records with only warnings are accepted with status 'incomplete'.
 * Records with errors are rejected and appear in results with accepted=false.
 */
export function runAdapter<RawRow>(
  adapter: SourceAdapter<RawRow>,
  rows: RawRow[],
  options: RunAdapterOptions = {}
): IngestionReport {
  const runAt = Date.now();
  const results: RecordValidationResult[] = [];
  for (let i = 0; i < rows.length; i++) {
    let record: BridgeInventoryRecord;
    try {
      record = adapter.mapRow(rows[i], i);
    } catch (err) {
      // Mapping errors are reported as rejected records, not thrown
      results.push({
        sourceRecordId: `row-${i}`,
        accepted: false,
        record: null,
        diagnostics: [
          {
            field: 'row',
            severity: 'error',
            code: 'MAPPING_EXCEPTION',
            message: `Adapter threw an error on row ${i}: ${String(err)}`,
          },
        ],
      });
      continue;
    }

    const validation = validateBridgeRecord(record);

    // Downgrade status if warnings present but no errors
    if (
      validation.accepted &&
      validation.diagnostics.some((d) => d.severity === 'warning') &&
      record.status !== 'fixture-synthetic'
    ) {
      record = { ...record, status: 'incomplete' };
      validation.record = record;
    }

    results.push(validation);
  }

  if (options.detectDuplicateIds !== false) {
    const seenIds = new Set<string>();
    for (const result of results) {
      if (!result.accepted || !result.record) {
        continue;
      }

      if (seenIds.has(result.record.id)) {
        const duplicateId = result.record.id;
        result.accepted = false;
        result.record = null;
        result.diagnostics.push({
          field: 'id',
          severity: 'error',
          code: 'DUPLICATE_ID',
          message: `Duplicate Bridge ID "${duplicateId}" rejected; the first occurrence was retained.`,
        });
      } else {
        seenIds.add(result.record.id);
      }
    }
  }

  const acceptedCount = results.filter((r) => r.accepted).length;
  const incompleteCount = results.filter(
    (r) => r.accepted && r.diagnostics.some((d) => d.severity === 'warning')
  ).length;
  const rejectedCount = results.filter((r) => !r.accepted).length;

  return {
    adapterName: adapter.adapterName,
    adapterVersion: adapter.adapterVersion,
    runAt,
    inputRowCount: rows.length,
    acceptedCount,
    rejectedCount,
    incompleteCount,
    results,
  };
}
