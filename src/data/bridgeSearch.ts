import type { BridgeInventoryRecord } from '../registry/types';

function searchFields(record: BridgeInventoryRecord): string[] {
  return [
    record.name,
    record.sourceRecordId,
    record.admin.district ?? '',
    record.admin.province ?? '',
    record.admin.localLevel ?? '',
    record.structuralType,
  ];
}

export function searchBridgeRecords(
  records: BridgeInventoryRecord[],
  query: string,
  limit = 8,
): BridgeInventoryRecord[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery || !Number.isInteger(limit) || limit < 1) return [];

  return records
    .map((record, index) => {
      const fields = searchFields(record).map((field) => field.toLocaleLowerCase());
      const identityMatch = record.sourceRecordId.toLocaleLowerCase() === normalizedQuery;
      const prefixMatch = fields.some((field) => field.startsWith(normalizedQuery));
      const containsMatch = fields.some((field) => field.includes(normalizedQuery));
      return {
        record,
        index,
        rank: identityMatch ? 0 : prefixMatch ? 1 : containsMatch ? 2 : 3,
      };
    })
    .filter((match) => match.rank < 3)
    .sort((left, right) => left.rank - right.rank || left.index - right.index)
    .slice(0, limit)
    .map(({ record }) => record);
}
