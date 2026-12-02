import { describe, expect, it } from 'vitest';
import { BRIDGE_RECORDS } from '../data/bridges';
import { searchBridgeRecords } from '../data/bridgeSearch';

describe('global bridge search', () => {
  it('ranks an exact source identity ahead of partial text matches', () => {
    const results = searchBridgeRecords(BRIDGE_RECORDS, '10/H001/075');
    expect(results[0].sourceRecordId).toBe('10/H001/075');
  });

  it('searches names and administrative fields without inventing matches', () => {
    const nameResults = searchBridgeRecords(BRIDGE_RECORDS, 'Koshi Barrage');
    expect(nameResults.map((record) => record.sourceRecordId)).toContain('10/H001/075');
    expect(searchBridgeRecords(BRIDGE_RECORDS, 'no-such-source-record')).toEqual([]);
    expect(searchBridgeRecords(BRIDGE_RECORDS, 'Koshi Barrage', 0)).toEqual([]);
  });
});
