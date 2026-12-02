import { useMemo, useState } from 'react';
import { BRIDGE_RECORDS, requireBridgeRecord } from '../../data/bridges';
import { searchBridgeRecords } from '../../data/bridgeSearch';
import type { BridgeInventoryRecord } from '../../registry/types';
import BridgeProfileCard from '../registry/BridgeProfileCard';

interface BridgeRegistryViewProps {
  selectedRecordId: string;
  onSelectRecord: (sourceRecordId: string) => void;
  onLaunchSimulator: () => void;
}

const PAGE_SIZE = 25;

function comparisonRows(
  left: BridgeInventoryRecord,
  right: BridgeInventoryRecord,
): Array<{ label: string; left: string; right: string }> {
  const display = (value: string | number | null | undefined) =>
    value === null || value === undefined || value === '' ? 'Not recorded' : String(value);
  const coordinate = (record: BridgeInventoryRecord) =>
    record.coordinate
      ? `${record.coordinate.latitude.toFixed(5)}, ${record.coordinate.longitude.toFixed(5)}`
      : 'Unavailable';

  return [
    { label: 'Source ID', left: left.sourceRecordId, right: right.sourceRecordId },
    { label: 'Province', left: display(left.admin.province), right: display(right.admin.province) },
    { label: 'District', left: display(left.admin.district), right: display(right.admin.district) },
    { label: 'Local level', left: display(left.admin.localLevel), right: display(right.admin.localLevel) },
    { label: 'Structural type', left: left.structuralType, right: right.structuralType },
    { label: 'Road class', left: left.roadClass, right: right.roadClass },
    { label: 'Length (m)', left: display(left.lengthM), right: display(right.lengthM) },
    { label: 'Width (m)', left: display(left.widthM), right: display(right.widthM) },
    { label: 'Span count', left: display(left.spanCount), right: display(right.spanCount) },
    { label: 'Coordinates', left: coordinate(left), right: coordinate(right) },
    { label: 'Source status', left: left.status, right: right.status },
  ];
}

export default function BridgeRegistryView({
  selectedRecordId,
  onSelectRecord,
  onLaunchSimulator,
}: BridgeRegistryViewProps) {
  const selectedRecord = requireBridgeRecord(selectedRecordId);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [comparisonSearch, setComparisonSearch] = useState('');
  const [comparisonId, setComparisonId] = useState('');
  const comparisonRecord = BRIDGE_RECORDS.find(
    (record) =>
      record.sourceRecordId === comparisonId &&
      record.sourceRecordId !== selectedRecord.sourceRecordId,
  );
  const comparisonResults = useMemo(
    () =>
      searchBridgeRecords(BRIDGE_RECORDS, comparisonSearch, 6).filter(
        (record) => record.sourceRecordId !== selectedRecord.sourceRecordId,
      ),
    [comparisonSearch, selectedRecord.sourceRecordId],
  );
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return BRIDGE_RECORDS;
    return BRIDGE_RECORDS.filter((record) =>
      [
        record.name,
        record.sourceRecordId,
        record.admin.district ?? '',
        record.admin.province ?? '',
        record.structuralType,
      ].some((value) => value.toLocaleLowerCase().includes(query))
    );
  }, [search]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRecords = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function updateSearch(value: string): void {
    setSearch(value);
    setPage(0);
  }

  return (
    <div className="bridge-registry-view">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">SOURCE INVENTORY · CC BY 4.0</div>
            <h2>SRN bridge registry</h2>
          </div>
          <span className="bridge-verification-badge">SOURCE-LISTED · UNVERIFIED</span>
        </div>
        <p>
          {BRIDGE_RECORDS.length.toLocaleString()} accepted records from the preserved Open Data
          Nepal / DoR SRN file. This historical dataset is not a comprehensive national inventory.
          Missing width, construction year and inspection history are not inferred.
        </p>
        <label className="registry-search">
          Search source records
          <input
            type="search"
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Bridge name, source ID, district or type"
          />
        </label>
        <div className="table-wrap">
          <table aria-label="Source-listed SRN bridges">
            <thead>
              <tr>
                <th scope="col">Bridge / khola</th>
                <th scope="col">Source ID</th>
                <th scope="col">District</th>
                <th scope="col">Type</th>
                <th scope="col">Length (m)</th>
                <th scope="col">Coordinates</th>
                <th scope="col">Source status</th>
              </tr>
            </thead>
            <tbody>
              {pageRecords.map((record) => (
                <tr
                  key={record.sourceRecordId}
                  className={record.sourceRecordId === selectedRecord.sourceRecordId ? 'selected-row' : ''}
                >
                  <td>
                    <button
                      type="button"
                      className="registry-record-link"
                      onClick={() => onSelectRecord(record.sourceRecordId)}
                    >
                      {record.name}
                    </button>
                  </td>
                  <td>{record.sourceRecordId}</td>
                  <td>{record.admin.district ?? '—'}</td>
                  <td>{record.structuralType}</td>
                  <td>{record.lengthM === null ? '—' : record.lengthM}</td>
                  <td>{record.coordinate ? 'Source-reported' : 'Unavailable'}</td>
                  <td>{record.status === 'incomplete' ? 'Incomplete' : 'Unverified'}</td>
                </tr>
              ))}
              {pageRecords.length === 0 && (
                <tr><td colSpan={7}>No source records match this search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="registry-pagination">
          <span role="status">
            {filtered.length === 0
              ? '0 records'
              : `${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
          </span>
          <div>
            <button type="button" onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0}>
              Previous
            </button>
            <span>Page {page + 1} of {pageCount}</span>
            <button type="button" onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} disabled={page >= pageCount - 1}>
              Next
            </button>
          </div>
        </div>
      </section>
      <BridgeProfileCard record={selectedRecord} onLaunchSimulator={onLaunchSimulator} />
      <section className="panel bridge-comparison-panel" aria-labelledby="bridge-comparison-title">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">SOURCE ATTRIBUTE COMPARISON</div>
            <h2 id="bridge-comparison-title">Compare bridge records</h2>
          </div>
          <span className="small-tag">Not a condition or safety comparison</span>
        </div>
        <label className="registry-search">
          Find another source record
          <input
            type="search"
            value={comparisonSearch}
            onChange={(event) => setComparisonSearch(event.target.value)}
            placeholder="Search name, source ID, district or type"
          />
        </label>
        {comparisonSearch.trim().length >= 2 && (
          <div className="bridge-compare-results" aria-label="Records to compare">
            {comparisonResults.length === 0 ? (
              <p role="status">No other source records match that search.</p>
            ) : (
              comparisonResults.map((record) => (
                <button
                  type="button"
                  key={record.sourceRecordId}
                  onClick={() => {
                    setComparisonId(record.sourceRecordId);
                    setComparisonSearch('');
                  }}
                >
                  {record.name} <span>{record.sourceRecordId}</span>
                </button>
              ))
            )}
          </div>
        )}
        {comparisonRecord ? (
          <>
            <div className="bridge-compare-headings">
              <strong>{selectedRecord.name}</strong>
              <strong>{comparisonRecord.name}</strong>
            </div>
            <div className="table-wrap">
              <table className="bridge-compare-table" aria-label="Bridge source attribute comparison">
                <thead>
                  <tr>
                    <th scope="col">Attribute</th>
                    <th scope="col">{selectedRecord.sourceRecordId}</th>
                    <th scope="col">{comparisonRecord.sourceRecordId}</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows(selectedRecord, comparisonRecord).map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.left}</td>
                      <td>{row.right}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="bridge-compare-note">
              Values reproduce the historical source snapshot. Missing fields are not inferred;
              coordinates and attributes are not independently field-verified.
            </p>
          </>
        ) : (
          <p className="bridge-compare-note" role="status">
            Search for a second source record to compare recorded attributes and missing-data
            states.
          </p>
        )}
      </section>
    </div>
  );
}
