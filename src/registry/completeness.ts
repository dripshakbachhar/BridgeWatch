import type { BridgeInventoryRecord } from './types';

export interface BridgeCompletenessField {
  label: string;
  value: string;
  reported: boolean;
}

export interface BridgeDataCompleteness {
  reportedCount: number;
  totalCount: number;
  percentage: number;
  fields: BridgeCompletenessField[];
}

export function getBridgeDataCompleteness(
  record: BridgeInventoryRecord,
): BridgeDataCompleteness {
  const coordinate = record.coordinate
    ? `${record.coordinate.latitude.toFixed(5)}, ${record.coordinate.longitude.toFixed(5)}`
    : null;
  const fields: BridgeCompletenessField[] = [
    { label: 'Bridge / khola name', value: record.name, reported: record.name.trim().length > 0 },
    { label: 'Source record ID', value: record.sourceRecordId, reported: record.sourceRecordId.length > 0 },
    { label: 'District', value: record.admin.district ?? 'Not recorded', reported: Boolean(record.admin.district) },
    { label: 'Coordinates', value: coordinate ?? 'Not recorded', reported: coordinate !== null },
    {
      label: 'Structural type',
      value: record.structuralType === 'Unknown' ? 'Not recorded' : record.structuralType,
      reported: record.structuralType !== 'Unknown',
    },
    {
      label: 'Road class',
      value: record.roadClass === 'Unknown' ? 'Not recorded' : record.roadClass,
      reported: record.roadClass !== 'Unknown',
    },
    {
      label: 'Length',
      value: record.lengthM === null ? 'Not recorded' : `${record.lengthM} m`,
      reported: record.lengthM !== null,
    },
    {
      label: 'Width',
      value: record.widthM === null ? 'Not recorded' : `${record.widthM} m`,
      reported: record.widthM !== null,
    },
    {
      label: 'Span count',
      value: record.spanCount === null ? 'Not recorded' : String(record.spanCount),
      reported: record.spanCount !== null,
    },
    {
      label: 'Construction year',
      value: record.constructionYear === null ? 'Not recorded' : String(record.constructionYear),
      reported: record.constructionYear !== null,
    },
  ];
  const reportedCount = fields.filter((field) => field.reported).length;

  return {
    reportedCount,
    totalCount: fields.length,
    percentage: Math.round((reportedCount / fields.length) * 100),
    fields,
  };
}
