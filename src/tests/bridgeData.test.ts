import { describe, expect, it } from 'vitest';
import { BRIDGE_RECORDS, COORDINATED_BRIDGES } from '../data/bridges';
import { BRIDGE_DATASET } from '../data/bridgeDataset';
import { getBridgePhotos } from '../data/bridgePhotos';
import { getBridgeDataCompleteness } from '../registry/completeness';
import { buildBridgeComparisonRows } from '../registry/comparison';

describe('SRN bridge source data', () => {
  it('keeps the dataset source-reported and identifies the curated coordinate match', () => {
    expect(BRIDGE_RECORDS).toHaveLength(1706);
    expect(COORDINATED_BRIDGES).toHaveLength(1693);
    expect(BRIDGE_RECORDS).toHaveLength(BRIDGE_DATASET.acceptedRecordCount);
    expect(COORDINATED_BRIDGES).toHaveLength(BRIDGE_DATASET.sourceCoordinateCount);
    expect(BRIDGE_DATASET.license).toBe('CC BY 4.0');

    const barrage = BRIDGE_RECORDS.find(
      (record) => record.sourceRecordId === '10/H001/075'
    );
    expect(barrage?.name).toBe('Koshi Barrage');
    expect(barrage?.status).toBe('imported-unverified');
    expect(barrage?.coordinate?.latitude).toBeCloseTo(26.523111, 5);
    expect(barrage?.coordinate?.longitude).toBeCloseTo(86.93175, 5);
  });

  it('associates licensed photographs only with the exact Koshi Barrage record', () => {
    const photos = getBridgePhotos('10/H001/075');
    expect(photos).toHaveLength(3);
    expect(photos.every((photo) => photo.commonsUrl.includes('commons.wikimedia.org'))).toBe(true);
    expect(photos.every((photo) => photo.license.startsWith('CC BY-SA'))).toBe(true);
    expect(getBridgePhotos('04/H001/001')).toHaveLength(0);
  });

  it('reports source-field completeness without treating inferred fields as source data', () => {
    const record = BRIDGE_RECORDS.find(
      (bridge) => bridge.sourceRecordId === '10/H001/075',
    );
    expect(record).toBeDefined();
    const completeness = getBridgeDataCompleteness(record!);

    expect(completeness.totalCount).toBe(10);
    expect(completeness.reportedCount).toBe(
      completeness.fields.filter((field) => field.reported).length,
    );
    expect(completeness.fields.find((field) => field.label === 'Coordinates')?.reported).toBe(true);
    expect(completeness.fields.find((field) => field.label === 'Width')?.reported).toBe(false);
    expect(completeness.fields.find((field) => field.label === 'Construction year')?.reported).toBe(false);
  });

  it('labels inferred and missing fields explicitly in record comparisons', () => {
    const record = BRIDGE_RECORDS.find(
      (bridge) => bridge.sourceRecordId === '10/H001/075',
    );
    expect(record).toBeDefined();
    const rows = buildBridgeComparisonRows(record!, record!);
    const rowValue = (label: string) => rows.find((row) => row.label === label)?.left;

    expect(rowValue('Province (inferred)')).toContain('(inferred from district)');
    expect(rowValue('Width (m)')).toBe('Not recorded');
    expect(rowValue('Construction year')).toBe('Not recorded');
    expect(rowValue('Source-field completeness')).toMatch(/^\d+\/10 fields$/);
  });
});
