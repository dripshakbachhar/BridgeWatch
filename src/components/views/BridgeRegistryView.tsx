import { useMemo, useState } from 'react';
import { BRIDGE_RECORDS, requireBridgeRecord } from '../../data/bridges';
import BridgeProfileCard from '../registry/BridgeProfileCard';

interface BridgeRegistryViewProps {
  selectedRecordId: string;
  onSelectRecord: (sourceRecordId: string) => void;
  onLaunchSimulator: () => void;
}

const PAGE_SIZE = 25;

export default function BridgeRegistryView({
  selectedRecordId,
  onSelectRecord,
  onLaunchSimulator,
}: BridgeRegistryViewProps) {
  const selectedRecord = requireBridgeRecord(selectedRecordId);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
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
    </div>
  );
}
