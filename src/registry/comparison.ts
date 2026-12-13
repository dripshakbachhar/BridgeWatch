import { getBridgeDataCompleteness } from './completeness';
import type { BridgeInventoryRecord } from './types';

export interface BridgeComparisonRow {
  label: string;
  left: string;
  right: string;
}

function display(value: string | number | null | undefined): string {
  return value === null || value === undefined || (typeof value === 'string' && !value.trim())
    ? 'Not recorded'
    : String(value);
}

function province(record: BridgeInventoryRecord): string {
  return record.admin.province
    ? `${record.admin.province} (inferred from district)`
    : 'Not mapped from source district';
}

function coordinate(record: BridgeInventoryRecord): string {
  return record.coordinate
    ? `${record.coordinate.latitude.toFixed(5)}, ${record.coordinate.longitude.toFixed(5)} (source-reported)`
    : 'Not recorded';
}

function structuralType(record: BridgeInventoryRecord): string {
  return record.structuralType === 'Unknown' ? 'Not recorded' : record.structuralType;
}

function roadClass(record: BridgeInventoryRecord): string {
  return record.roadClass === 'Unknown' ? 'Not recorded' : record.roadClass;
}

export function buildBridgeComparisonRows(
  left: BridgeInventoryRecord,
  right: BridgeInventoryRecord,
): BridgeComparisonRow[] {
  const leftCompleteness = getBridgeDataCompleteness(left);
  const rightCompleteness = getBridgeDataCompleteness(right);

  return [
    { label: 'Source ID', left: left.sourceRecordId, right: right.sourceRecordId },
    { label: 'Province (inferred)', left: province(left), right: province(right) },
    { label: 'District', left: display(left.admin.district), right: display(right.admin.district) },
    { label: 'Local level', left: display(left.admin.localLevel), right: display(right.admin.localLevel) },
    { label: 'Structural type', left: structuralType(left), right: structuralType(right) },
    { label: 'Road class', left: roadClass(left), right: roadClass(right) },
    { label: 'Length (m)', left: display(left.lengthM), right: display(right.lengthM) },
    { label: 'Width (m)', left: display(left.widthM), right: display(right.widthM) },
    { label: 'Span count', left: display(left.spanCount), right: display(right.spanCount) },
    { label: 'Construction year', left: display(left.constructionYear), right: display(right.constructionYear) },
    { label: 'Coordinates', left: coordinate(left), right: coordinate(right) },
    {
      label: 'Source-field completeness',
      left: `${leftCompleteness.reportedCount}/${leftCompleteness.totalCount} fields`,
      right: `${rightCompleteness.reportedCount}/${rightCompleteness.totalCount} fields`,
    },
    { label: 'Source status', left: left.status, right: right.status },
  ];
}
