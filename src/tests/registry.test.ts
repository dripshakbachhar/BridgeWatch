/**
 * BridgeWatch Nepal Bridge Registry — Tests
 *
 * Tests:
 *   1. Valid complete record passes validation
 *   2. Invalid ID format is rejected
 *   3. Missing name is rejected
 *   4. Coordinates outside Nepal bbox are rejected
 *   5. Missing coordinates produce a warning (not rejection)
 *   6. Invalid province name is rejected
 *   7. Negative bridge length is rejected
 *   8. Unusually large bridge length produces a warning
 *   9. Invalid span count is rejected
 *   10. Invalid construction year is rejected
 *   11. Missing provenance license is rejected
 *   12. Duplicate ID detection
 *   13. Verified record overwrite is blocked
 *   14. ID generator is deterministic
 *   15. ID generator produces distinct IDs for distinct inputs
 *   16. Adapter mapRow produces correct ID and provenance
 *   17. Adapter runner reports accepted/rejected/incomplete counts
 *   18. Adapter runner handles mapping exception without throwing
 *   19. Synthetic fixtures all have status 'fixture-synthetic'
 *   20. Synthetic fixtures all have distinct IDs
 *   21. Synthetic fixtures pass validation (fixture-synthetic ignores coord warnings)
 *   22. DMS coordinate parsing (degrees-minutes-seconds)
 *   23. Chainage parsing (plus format)
 */

import { describe, it, expect } from 'vitest';
import { validateBridgeRecord, detectDuplicateIds, checkVerifiedOverwrite } from '../registry/validation';
import { generateBridgeId } from '../registry/idGenerator';
import { openDataNepalSrnAdapter } from '../registry/adapters/openDataNepalSrn';
import { runAdapter } from '../registry/adapter';
import { SYNTHETIC_BRIDGE_FIXTURES } from '../registry/fixtures/syntheticBridges';
import type { BridgeInventoryRecord } from '../registry/types';
import type { ValidationDiagnostic } from '../registry/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeValidRecord(overrides: Partial<BridgeInventoryRecord> = {}): BridgeInventoryRecord {
  return {
    id: generateBridgeId('SRN', 'TEST-001'),
    name: 'Test Bagmati Bridge',
    sourceRecordId: 'TEST-001',
    admin: { province: 'Bagmati', district: 'Makwanpur' },
    coordinate: { latitude: 27.42, longitude: 85.03, crs: 'EPSG:4326' },
    structuralType: 'RCC',
    lengthM: 120,
    widthM: 7.3,
    spanCount: 3,
    roadClass: 'SRN-National',
    constructionYear: 2003,
    status: 'imported-unverified',
    provenance: {
      sourceName: 'Open Data Nepal SRN',
      sourceUrl: 'https://opendatanepal.com',
      sourceRecordId: 'TEST-001',
      license: 'CC BY 4.0',
      sourceUpdatedDate: null,
      ingestedAt: Date.now(),
      adapterName: 'OpenDataNepal-SRN-Bridges',
      adapterVersion: '1.0.0',
    },
    updatedAt: Date.now(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Validation tests
// ---------------------------------------------------------------------------

describe('Registry Validation', () => {
  it('1. valid complete record passes validation', () => {
    const result = validateBridgeRecord(makeValidRecord());
    expect(result.accepted).toBe(true);
    expect(result.diagnostics.filter((d: ValidationDiagnostic) => d.severity === 'error')).toHaveLength(0);
  });

  it('2. invalid ID format is rejected', () => {
    const result = validateBridgeRecord(makeValidRecord({ id: 'INVALID-ID' }));
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'ID_FORMAT_INVALID')).toBe(true);
  });

  it('3. missing name is rejected', () => {
    const result = validateBridgeRecord(makeValidRecord({ name: '' }));
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'NAME_MISSING')).toBe(true);
  });

  it('4. latitude outside Nepal bbox is rejected', () => {
    const result = validateBridgeRecord(
      makeValidRecord({ coordinate: { latitude: 15.0, longitude: 85.0, crs: 'EPSG:4326' } })
    );
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'COORDINATE_LAT_OUT_OF_RANGE')).toBe(true);
  });

  it('4b. longitude outside Nepal bbox is rejected', () => {
    const result = validateBridgeRecord(
      makeValidRecord({ coordinate: { latitude: 27.5, longitude: 70.0, crs: 'EPSG:4326' } })
    );
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'COORDINATE_LON_OUT_OF_RANGE')).toBe(true);
  });

  it('5. null coordinate produces a warning but not a rejection', () => {
    const result = validateBridgeRecord(makeValidRecord({ coordinate: null }));
    expect(result.accepted).toBe(true);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'COORDINATE_MISSING' && d.severity === 'warning')).toBe(true);
  });

  it('6. unknown province name is rejected', () => {
    const result = validateBridgeRecord(
      makeValidRecord({ admin: { province: 'FakeProvince' as any, district: 'SomeDistrict' } })
    );
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'ADMIN_PROVINCE_UNKNOWN')).toBe(true);
  });

  it('7. negative bridge length is rejected', () => {
    const result = validateBridgeRecord(makeValidRecord({ lengthM: -10 }));
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'LENGTH_INVALID')).toBe(true);
  });

  it('8. unusually large bridge length produces a warning', () => {
    const result = validateBridgeRecord(makeValidRecord({ lengthM: 3000 }));
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'LENGTH_UNUSUALLY_LARGE' && d.severity === 'warning')).toBe(true);
  });

  it('9. non-integer span count is rejected', () => {
    const result = validateBridgeRecord(makeValidRecord({ spanCount: 2.5 }));
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'SPAN_COUNT_INVALID')).toBe(true);
  });

  it('10. construction year before 1900 is rejected', () => {
    const result = validateBridgeRecord(makeValidRecord({ constructionYear: 1850 }));
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'CONSTRUCTION_YEAR_INVALID')).toBe(true);
  });

  it('11. missing provenance license is rejected', () => {
    const record = makeValidRecord();
    record.provenance = { ...record.provenance, license: '' };
    const result = validateBridgeRecord(record);
    expect(result.accepted).toBe(false);
    expect(result.diagnostics.some((d: ValidationDiagnostic) => d.code === 'PROVENANCE_LICENSE_MISSING')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Duplicate ID detection
// ---------------------------------------------------------------------------

describe('Duplicate ID detection', () => {
  it('12. duplicate IDs produce error diagnostics', () => {
    const a = makeValidRecord({ id: 'BW-SRN-999999', sourceRecordId: 'A' });
    const b = makeValidRecord({ id: 'BW-SRN-999999', sourceRecordId: 'B' });
    const diags = detectDuplicateIds([a, b]);
    expect(diags.length).toBeGreaterThan(0);
    expect(diags[0].code).toBe('DUPLICATE_ID');
  });
});

// ---------------------------------------------------------------------------
// Verified overwrite protection
// ---------------------------------------------------------------------------

describe('Verified record overwrite protection', () => {
  it('13. overwriting a verified record returns a blocking diagnostic', () => {
    const verified = makeValidRecord({ status: 'verified' });
    const incoming = makeValidRecord({ status: 'imported-unverified' });
    const diag = checkVerifiedOverwrite(verified, incoming);
    expect(diag).not.toBeNull();
    expect(diag?.code).toBe('VERIFIED_RECORD_OVERWRITE_BLOCKED');
  });

  it('13b. overwriting a non-verified record is allowed', () => {
    const unverified = makeValidRecord({ status: 'imported-unverified' });
    const incoming = makeValidRecord({ status: 'imported-unverified' });
    const diag = checkVerifiedOverwrite(unverified, incoming);
    expect(diag).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// ID generator
// ---------------------------------------------------------------------------

describe('ID generator', () => {
  it('14. generateBridgeId is deterministic', () => {
    const id1 = generateBridgeId('SRN', '04/H001/001');
    const id2 = generateBridgeId('SRN', '04/H001/001');
    expect(id1).toBe(id2);
  });

  it('15. distinct inputs produce distinct IDs', () => {
    const id1 = generateBridgeId('SRN', '04/H001/001');
    const id2 = generateBridgeId('SRN', '04/H001/002');
    expect(id1).not.toBe(id2);
  });

  it('15b. different adapter codes produce distinct IDs for same source ID', () => {
    const id1 = generateBridgeId('SRN', 'TEST-001');
    const id2 = generateBridgeId('FIXTURE', 'TEST-001');
    expect(id1).not.toBe(id2);
  });

  it('15c. generated ID matches expected format', () => {
    const id = generateBridgeId('SRN', 'some-record-id');
    expect(id).toMatch(/^BW-SRN-[0-9A-F]+-[0-9A-F]+$/);
  });

  it('15d. preserves identity when adapter codes normalize to the same display code', () => {
    expect(generateBridgeId('S-RN', 'record')).not.toBe(generateBridgeId('SRN', 'record'));
  });
});

// ---------------------------------------------------------------------------
// Adapter
// ---------------------------------------------------------------------------

describe('Open Data Nepal SRN Adapter', () => {
  const validRow = {
    'Bridge Identification': '04/H001/001',
    'Name of Bridge/Khola': 'Koshi Nadi',
    'District': 'Sunsari',
    'Chainage': '324+750',
    'No of Spans': '9',
    'Type of Bridge': 'Steel',
    'Bridge Length': '540',
    'Latitude': '26.4669',
    'Longitude': '87.2718',
  };

  it('16. mapRow produces deterministic ID and correct provenance', () => {
    const record = openDataNepalSrnAdapter.mapRow(validRow, 0);
    expect(record.id).toBe(generateBridgeId('SRN', '04/H001/001'));
    expect(record.provenance.license).toBe('CC BY 4.0');
    expect(record.provenance.adapterName).toBe('OpenDataNepal-SRN-Bridges');
    expect(record.sourceRecordId).toBe('04/H001/001');
    expect(record.admin.province).toBe('Koshi');
    expect(record.chainageKm).toBeCloseTo(324.75, 2);
    expect(record.structuralType).toBe('Steel');
    expect(record.lengthM).toBe(540);
    expect(record.spanCount).toBe(9);
  });

  it('17. runAdapter reports correct counts for mixed rows', () => {
    const rows = [
      validRow,
      // Invalid: bad latitude
      { ...validRow, 'Bridge Identification': 'BAD-LAT', 'Latitude': '0.0' },
      // Missing name (uses fallback "Bridge X" in mapRow, so not really missing)
      { ...validRow, 'Bridge Identification': 'MISSING-NAME', 'Name of Bridge/Khola': '' },
    ];
    const report = runAdapter(openDataNepalSrnAdapter, rows);
    expect(report.inputRowCount).toBe(3);
    // BAD-LAT will be rejected due to coordinate out of range
    expect(report.rejectedCount).toBeGreaterThanOrEqual(1);
  });

  it('18. runAdapter handles a row that causes mapRow to throw', () => {
    const crashAdapter = {
      adapterName: 'CrashTest',
      adapterVersion: '1.0.0',
      mapRow: (_row: unknown, _i: number): BridgeInventoryRecord => {
        throw new Error('intentional crash');
      },
    };
    const report = runAdapter(crashAdapter, [{}]);
    expect(report.rejectedCount).toBe(1);
    expect(report.results[0].diagnostics[0].code).toBe('MAPPING_EXCEPTION');
  });

  it('22. DMS coordinate parsing produces correct decimal degrees', () => {
    // 26°38'38.4" should be ~26.6440
    const row = { ...validRow, 'Latitude': "26°38'38.4\"", 'Longitude': "88°10'8.4\"" };
    const record = openDataNepalSrnAdapter.mapRow(row, 0);
    expect(record.coordinate?.latitude).toBeCloseTo(26.6440, 2);
    expect(record.coordinate?.longitude).toBeCloseTo(88.1690, 2);
  });

  it('23. chainage plus format parsed correctly', () => {
    const row = { ...validRow, 'Chainage': '12+345' };
    const record = openDataNepalSrnAdapter.mapRow(row, 0);
    expect(record.chainageKm).toBeCloseTo(12.345, 3);
  });
});

// ---------------------------------------------------------------------------
// Synthetic fixtures
// ---------------------------------------------------------------------------

describe('Synthetic fixtures', () => {
  it('19. all fixtures have status fixture-synthetic', () => {
    for (const fixture of SYNTHETIC_BRIDGE_FIXTURES) {
      expect(fixture.status).toBe('fixture-synthetic');
    }
  });

  it('20. all fixture IDs are distinct', () => {
    const ids = SYNTHETIC_BRIDGE_FIXTURES.map((f) => f.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('21. fixtures pass validation (errors only — warnings expected for incomplete records)', () => {
    for (const fixture of SYNTHETIC_BRIDGE_FIXTURES) {
      const result = validateBridgeRecord(fixture);
      const errors = result.diagnostics.filter((d) => d.severity === 'error');
      expect(errors).toHaveLength(0);
    }
  });
});
