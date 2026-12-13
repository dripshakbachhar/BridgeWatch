import normalizedRecords from '../../data/normalized/srn-bridges.json';
import type { BridgeInventoryRecord } from '../registry/types';
import { BRIDGE_DATASET } from './bridgeDataset';

export const BRIDGE_RECORDS = normalizedRecords as BridgeInventoryRecord[];

export const COORDINATED_BRIDGES = BRIDGE_RECORDS.filter(
  (record) => record.coordinate !== null
);

export function requireBridgeRecord(sourceRecordId: string): BridgeInventoryRecord {
  const record = BRIDGE_RECORDS.find((item) => item.sourceRecordId === sourceRecordId);
  if (!record) {
    throw new Error(`No normalized SRN bridge record found for "${sourceRecordId}".`);
  }
  return record;
}

export { BRIDGE_DATASET };
