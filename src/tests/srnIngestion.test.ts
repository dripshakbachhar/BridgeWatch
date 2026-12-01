/**
 * BridgeWatch Nepal Bridge Registry — SRN Dataset Ingestion Tests
 *
 * Covers:
 *   - Strict RFC 4180 CSV parsing (BOM, quotes, escaped quotes, malformed rows, empty input)
 *   - Malformed rows and missing required headers
 *   - Missing fields preserved as null/undefined (no invented values)
 *   - Duplicate source IDs rejected cleanly with diagnostics
 *   - Coordinate conversion (U+00B0, U+2070 superscript zero, decimal) & out-of-range rejection
 *   - Measurement units (lengthM, chainageKm, spanCount)
 *   - Provenance preservation and verified-record overwrite protection
 *   - Deterministic repeated imports
 *   - Real preserved SRN CSV checksum & deterministic normalized output verification
 */

import { describe, it, expect } from 'vitest';
import { parseStrictCsv } from '../registry/csv';
import { openDataNepalSrnAdapter } from '../registry/adapters/openDataNepalSrn';
import {
  assertNoGeneratedIdCollisions,
  GeneratedIdCollisionError,
  ingestSrnCsv,
  SRN_REQUIRED_HEADERS,
} from '../registry/ingestSrn';
import type {
  BridgeInventoryRecord,
  RecordValidationResult,
  ValidationDiagnostic,
} from '../registry/types';
import rawCsvText from '../../data/raw/opendatanepal-srn-bridges.csv?raw';
import manifest from '../../data/raw/opendatanepal-srn-bridges.manifest.json';
import storedRecords from '../../data/normalized/srn-bridges.json';

const SAMPLE_HEADER = SRN_REQUIRED_HEADERS.join(',');

describe('Strict RFC 4180 CSV Parser', () => {
  it('parses BOM, CRLF, quoted fields, and escaped quotes', () => {
    const csv =
      '\uFEFF' +
      SAMPLE_HEADER +
      '\r\n' +
      '04/H001/001,0+000,"Mechi, East",RCC,583.00,20,Jhapa,"26°38\'38.4""","88°10\'8.4"""\r\n';

    const res = parseStrictCsv(csv, SRN_REQUIRED_HEADERS);
    expect(res.malformedRows).toHaveLength(0);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0]['Name of Bridge/Khola']).toBe('Mechi, East');
    expect(res.rows[0]['Latitude']).toBe('26°38\'38.4"');
  });

  it('reports malformed row with wrong column count without discarding valid rows', () => {
    const csv = [
      SAMPLE_HEADER,
      '04/H001/001,0+000,Mechi,RCC,583.00,20,Jhapa,"26°38\'38.4""","88°10\'8.4"""',
      'BAD/ROW,ONLY_THREE_COLS,XYZ',
      '04/H001/002,1+500,Kali Khola,RCC,26.40,3,Jhapa,"26°38\'52.8""","88°08\'56.4"""',
    ].join('\n');

    const res = parseStrictCsv(csv, SRN_REQUIRED_HEADERS);
    expect(res.rows).toHaveLength(2);
    expect(res.malformedRows).toHaveLength(1);
    expect(res.malformedRows[0].lineNumber).toBe(3);
    expect(res.malformedRows[0].reason).toContain('Expected 9 columns, found 3');
  });

  it('rejects CSV missing a required header column', () => {
    const csv = 'Bridge Identification,District\n04/H001/001,Jhapa\n';
    const res = parseStrictCsv(csv, SRN_REQUIRED_HEADERS);
    expect(res.rows).toHaveLength(0);
    expect(res.malformedRows.length).toBeGreaterThan(0);
    expect(res.malformedRows[0].reason).toContain('Missing required CSV header column');
  });

  it('reports empty CSV as malformed', () => {
    const res = parseStrictCsv('   \n  ', SRN_REQUIRED_HEADERS);
    expect(res.rows).toHaveLength(0);
    expect(res.malformedRows).toHaveLength(1);
  });

  it('reports unclosed quoted field at EOF', () => {
    const csv = [
      SAMPLE_HEADER,
      '04/H001/001,0+000,"Unclosed,RCC,583.00,20,Jhapa,26.6,88.1',
    ].join('\n');
    const res = parseStrictCsv(csv, SRN_REQUIRED_HEADERS);
    expect(res.rows).toHaveLength(0);
    expect(res.malformedRows).toHaveLength(1);
    expect(res.malformedRows[0].reason).toContain('Unclosed quoted field');
  });
});

describe('SRN Ingestion Pipeline', () => {
  it('converts U+00B0 and U+2070 DMS coordinates and preserves units', () => {
    const csv = [
      SAMPLE_HEADER,
      '04/H007/001,4+730,Amal Khutta,Timber,20.00,1,Jhapa,"26⁰24\'02.1""","88⁰00\'26.8"""',
    ].join('\n');

    const out = ingestSrnCsv(csv, { ingestedAt: 1_700_000_000_000 });
    expect(out.summary.acceptedCount).toBe(1);
    expect(out.summary.rejectedCount).toBe(0);
    const rec = out.records[0];
    expect(rec.coordinate).not.toBeNull();
    expect(rec.coordinate?.crs).toBe('EPSG:4326');
    expect(rec.coordinate?.latitude).toBeCloseTo(26 + 24 / 60 + 2.1 / 3600, 5);
    expect(rec.coordinate?.longitude).toBeCloseTo(88 + 0 / 60 + 26.8 / 3600, 5);
    expect(rec.chainageKm).toBeCloseTo(4.73, 3);
    expect(rec.lengthM).toBe(20);
    expect(rec.spanCount).toBe(1);
    expect(rec.widthM).toBeNull();
    expect(rec.constructionYear).toBeNull();
    expect(rec.status).toBe('imported-unverified');
    expect(rec.provenance.license).toBe('CC BY 4.0');
  });

  it('preserves missing coordinates as null and marks status incomplete', () => {
    const csv = [
      SAMPLE_HEADER,
      '45/F009/001,10+000,Test Khola,RCC,45.00,2,Surkhet,-,-',
    ].join('\n');

    const out = ingestSrnCsv(csv, { ingestedAt: 1_700_000_000_000 });
    expect(out.summary.acceptedCount).toBe(1);
    expect(out.summary.incompleteCount).toBe(1);
    expect(out.records[0].coordinate).toBeNull();
    expect(out.records[0].status).toBe('incomplete');
  });

  it('rejects out-of-range coordinates without silently repairing them', () => {
    const csv = [
      SAMPLE_HEADER,
      'BAD/COORD/01,0+000,Bad Coord Bridge,RCC,30.00,1,Jhapa,10.0,85.0',
    ].join('\n');

    const out = ingestSrnCsv(csv, { ingestedAt: 1_700_000_000_000 });
    expect(out.summary.acceptedCount).toBe(0);
    expect(out.summary.rejectedCount).toBe(1);
    expect(
      out.report.results[0].diagnostics.some(
        (d: ValidationDiagnostic) => d.code === 'COORDINATE_LAT_OUT_OF_RANGE'
      )
    ).toBe(true);
  });

  it('rejects duplicate source IDs while preserving the first occurrence', () => {
    const csv = [
      SAMPLE_HEADER,
      '26/H003/003,12+000,First Bridge,RCC,50.00,2,Makwanpur,27.42,85.03',
      '26/H003/003,12+500,Duplicate Bridge,RCC,55.00,2,Makwanpur,27.43,85.04',
    ].join('\n');

    const out = ingestSrnCsv(csv, { ingestedAt: 1_700_000_000_000 });
    expect(out.summary.rawRowCount).toBe(2);
    expect(out.summary.acceptedCount).toBe(1);
    expect(out.summary.rejectedCount).toBe(1);
    expect(out.summary.duplicateSourceCount).toBe(1);
    expect(out.summary.generatedCollisionCount).toBe(0);
    expect(out.records).toHaveLength(1);
    expect(out.records[0].name).toBe('First Bridge');
    expect(out.report.results[0].diagnostics.filter((d) => d.severity === 'error')).toHaveLength(0);
    expect(out.report.results[1].diagnostics[0].code).toBe('DUPLICATE_SOURCE_ID');
    expect(out.report.results[1].diagnostics[0].message).toContain('data row 1 was retained');
  });

  it('blocks ingestion when one generated ID maps to distinct source IDs', () => {
    const first = openDataNepalSrnAdapter.mapRow({
      'Bridge Identification': 'SOURCE-A',
      'Name of Bridge/Khola': 'First',
      District: 'Jhapa',
      Chainage: '0+000',
      'No of Spans': '1',
      'Type of Bridge': 'RCC',
      'Bridge Length': '10',
      Latitude: '26.6',
      Longitude: '88.1',
    }, 0);
    const second: BridgeInventoryRecord = {
      ...openDataNepalSrnAdapter.mapRow({
        'Bridge Identification': 'SOURCE-B',
        'Name of Bridge/Khola': 'Second',
        District: 'Jhapa',
        Chainage: '0+000',
        'No of Spans': '1',
        'Type of Bridge': 'RCC',
        'Bridge Length': '10',
        Latitude: '26.6',
        Longitude: '88.1',
      }, 1),
      id: first.id,
    };
    const results: RecordValidationResult[] = [first, second].map((record) => ({
      sourceRecordId: record.sourceRecordId,
      accepted: true,
      record,
      diagnostics: [],
    }));

    let caught: unknown;
    try {
      assertNoGeneratedIdCollisions(results);
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(GeneratedIdCollisionError);
    if (caught instanceof GeneratedIdCollisionError) {
      expect(caught.diagnostic.code).toBe('GENERATED_ID_COLLISION');
      expect(caught.diagnostic.severity).toBe('error');
      expect(caught.diagnostic.message).toContain('Ingestion is blocked');
      expect(caught.diagnostic.message).toContain('SOURCE-A');
      expect(caught.diagnostic.message).toContain('SOURCE-B');
    }
  });

  it('blocks silent overwrites of verified records', () => {
    const csv = [
      SAMPLE_HEADER,
      '04/H001/001,0+000,Mechi Updated,RCC,600.00,20,Jhapa,26.644,88.169',
    ].join('\n');

    const first = ingestSrnCsv(csv, { ingestedAt: 1_700_000_000_000 });
    const verifiedExisting: BridgeInventoryRecord = {
      ...first.records[0],
      name: 'Mechi Verified',
      lengthM: 583,
      status: 'verified',
    };

    const second = ingestSrnCsv(csv, {
      ingestedAt: 1_700_000_001_000,
      existingRecords: [verifiedExisting],
    });

    expect(second.summary.verifiedOverwriteBlockedCount).toBe(1);
    expect(second.summary.rejectedCount).toBe(1);
    expect(second.records[0].name).toBe('Mechi Verified');
    expect(second.records[0].status).toBe('verified');
    expect(second.records[0].lengthM).toBe(583);
  });

  it('protects verified records using source identity after a legacy ID migration', () => {
    const csv = [
      SAMPLE_HEADER,
      '04/H001/001,0+000,Mechi Updated,RCC,600.00,20,Jhapa,26.644,88.169',
    ].join('\n');
    const incoming = ingestSrnCsv(csv, { ingestedAt: 1_700_000_000_000 }).records[0];
    const legacyVerified: BridgeInventoryRecord = {
      ...incoming,
      id: 'BW-SRN-372951',
      name: 'Mechi Verified',
      status: 'verified',
    };

    const outcome = ingestSrnCsv(csv, {
      ingestedAt: 1_700_000_001_000,
      existingRecords: [legacyVerified],
    });

    expect(outcome.summary.verifiedOverwriteBlockedCount).toBe(1);
    expect(outcome.summary.acceptedCount).toBe(0);
    expect(outcome.summary.rejectedCount).toBe(1);
    expect(outcome.records[0]).toEqual(legacyVerified);
  });

  it('produces identical deterministic output on repeated imports', () => {
    const csv = [
      SAMPLE_HEADER,
      '04/H001/001,0+000,Mechi,RCC,583.00,20,Jhapa,"26°38\'38.4""","88°10\'8.4"""',
      '04/H001/002,1+500,Kali Khola,RCC,26.40,3,Jhapa,"26°38\'52.8""","88°08\'56.4"""',
    ].join('\n');

    const run1 = ingestSrnCsv(csv, {
      ingestedAt: 1_700_000_000_000,
      sha256: 'abc123',
      retrievedAt: '2026-11-28T12:46:13Z',
    });
    const run2 = ingestSrnCsv(csv, {
      ingestedAt: 1_700_000_000_000,
      sha256: 'abc123',
      retrievedAt: '2026-11-28T12:46:13Z',
    });

    expect(JSON.stringify(run1)).toBe(JSON.stringify(run2));
  });

  it('handles failed import (empty input) gracefully without throwing', () => {
    const out = ingestSrnCsv('', { ingestedAt: 1_700_000_000_000 });
    expect(out.summary.acceptedCount).toBe(0);
    expect(out.summary.malformedRowCount).toBe(1);
    expect(out.summary.rejectedCount).toBe(1);
  });
});

describe('Preserved Open Data Nepal SRN Dataset', () => {
  it('verifies SHA-256 checksum, record counts, and deterministic normalized output', async () => {
    const committedCsvText = rawCsvText.replace(/\r\n/g, '\n');
    const encoded = new TextEncoder().encode(committedCsvText);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    const sha256 = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    expect(encoded.length).toBe(manifest.sizeBytes);
    expect(sha256).toBe(manifest.sha256);
    expect(manifest.sizeBytes).toBe(154872);
    expect(manifest.sha256).toBe('547b92cebe3bbaab322d0be12610a77b14e8dd40450b528a21b73f26f3c3b53b');

    const outcome = ingestSrnCsv(rawCsvText, {
      ingestedAt: Date.parse(manifest.retrievedAtUtc),
      sourceUpdatedDate: manifest.metadataModified,
      sha256,
      sizeBytes: encoded.length,
      retrievedAt: manifest.retrievedAtUtc,
    });

    expect(outcome.sourceMetadata.sha256).toBe(manifest.sha256);
    expect(outcome.sourceMetadata.sizeBytes).toBe(manifest.sizeBytes);
    expect(outcome.summary.rawRowCount).toBe(1709);
    expect(outcome.summary.malformedRowCount).toBe(0);
    expect(outcome.summary.acceptedCount).toBe(1706);
    expect(outcome.summary.rejectedCount).toBe(3);
    expect(outcome.summary.incompleteCount).toBe(13);
    expect(outcome.summary.duplicateSourceCount).toBe(3);
    expect(outcome.summary.generatedCollisionCount).toBe(0);
    expect(outcome.summary.acceptedCount + outcome.summary.rejectedCount).toBe(
      outcome.summary.rawRowCount
    );
    expect(outcome.report.acceptedCount).toBe(outcome.summary.acceptedCount);
    expect(outcome.report.rejectedCount).toBe(outcome.summary.rejectedCount);
    expect(
      outcome.report.results
        .filter((result) => result.accepted)
        .flatMap((result) => result.diagnostics)
        .filter((diagnostic) => diagnostic.severity === 'error')
    ).toHaveLength(0);

    const requiredSourceIds = ['35/F125/001', '69/F148/003', '35/F125/003', '69/F148/001'];
    const survivingSources = outcome.records.filter((record) =>
      requiredSourceIds.includes(record.sourceRecordId)
    );
    expect(survivingSources.map((record) => record.sourceRecordId).sort()).toEqual(
      requiredSourceIds.slice().sort()
    );
    expect(new Set(survivingSources.map((record) => record.id)).size).toBe(4);

    expect(storedRecords).toHaveLength(1706);
    expect(JSON.stringify(outcome.records)).toBe(JSON.stringify(storedRecords));
  });
});
