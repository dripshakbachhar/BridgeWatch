import { useMemo, useState } from 'react';
import { BRIDGE_RECORDS, requireBridgeRecord } from '../../data/bridges';
import { BRIDGE_DATASET } from '../../data/bridgeDataset';
import BridgeMap from '../atlas/BridgeMap';
import BridgeProfileCard from '../registry/BridgeProfileCard';

interface BridgeExplorerViewProps {
  selectedRecordId: string;
  onSelectRecord: (sourceRecordId: string) => void;
  onLaunchSimulator: () => void;
}

const MARKER_LIMIT = 400;

export default function BridgeExplorerView({
  selectedRecordId,
  onSelectRecord,
  onLaunchSimulator,
}: BridgeExplorerViewProps) {
  const selectedRecord = requireBridgeRecord(selectedRecordId);
  const [search, setSearch] = useState('');
  const [provinceFilter, setProvinceFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');

  const provinces = useMemo(
    () =>
      [...new Set(BRIDGE_RECORDS.map((record) => record.admin.province ?? 'Unknown'))]
        .sort((a, b) => a.localeCompare(b)),
    []
  );
  const districts = useMemo(
    () =>
      [...new Set(BRIDGE_RECORDS.map((record) => record.admin.district ?? 'Unknown'))]
        .sort((a, b) => a.localeCompare(b)),
    []
  );
  const matches = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return BRIDGE_RECORDS.filter((record) => {
      const province = record.admin.province ?? 'Unknown';
      const district = record.admin.district ?? 'Unknown';
      if (provinceFilter !== 'all' && province !== provinceFilter) return false;
      if (districtFilter !== 'all' && district !== districtFilter) return false;
      if (!query) return true;
      return [
        record.name,
        record.sourceRecordId,
        district,
        province,
        record.structuralType,
      ].some((value) => value.toLocaleLowerCase().includes(query));
    });
  }, [districtFilter, provinceFilter, search]);

  const matchedCoordinates = useMemo(
    () => matches.filter((record) => record.coordinate !== null),
    [matches]
  );
  const markerRecords = matchedCoordinates;
  const markerRecords = useMemo(() => {
    const limited = matchedCoordinates.slice(0, MARKER_LIMIT);
    if (
      selectedRecord.coordinate &&
      matches.some((record) => record.sourceRecordId === selectedRecord.sourceRecordId) &&
      !limited.some((record) => record.sourceRecordId === selectedRecord.sourceRecordId)
    ) {
      return [...limited, selectedRecord];
    }
    return limited;
  }, [matchedCoordinates, matches, selectedRecord]);
  const searchResults = matches.slice(0, 12);

  function updateProvince(value: string): void {
    setProvinceFilter(value);
    setDistrictFilter('all');
  }

  return (
    <div className="bridge-explorer-view">
      <section className="panel bridge-explorer-intro">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">NEPAL · SOURCE-BASED GEOGRAPHIC EXPLORER</div>
            <h2>Explore SRN bridge locations</h2>
          </div>
          <span className="small-tag">Open Data Nepal · SRN snapshot</span>
        </div>
        <p>
          This is the preserved Strategic Road Network dataset, not a complete or current
          national bridge census. Locations and attributes are source-reported, historical,
          and not independently field-verified. The map contains no invented bridge points.
        </p>
        <div className="bridge-explorer-stats" aria-label="Dataset coverage">
          <div><strong>{BRIDGE_DATASET.acceptedRecordCount.toLocaleString()}</strong><span>accepted source records</span></div>
          <div><strong>{BRIDGE_DATASET.sourceCoordinateCount.toLocaleString()}</strong><span>with source coordinates</span></div>
          <div><strong>{(BRIDGE_DATASET.acceptedRecordCount - BRIDGE_DATASET.sourceCoordinateCount).toLocaleString()}</strong><span>coordinate unavailable</span></div>
        </div>
      </section>

      <section className="panel bridge-explorer-panel">
        <div className="bridge-search-controls">
          <label>
            Search name, SRN ID, district or type
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="e.g. Koshi Barrage or 10/H001/075"
            />
          </label>
          <label>
            Province
            <select value={provinceFilter} onChange={(event) => updateProvince(event.target.value)}>
              <option value="all">All source provinces</option>
              {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
            </select>
          </label>
          <label>
            District
            <select value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value)}>
              <option value="all">All source districts</option>
              {districts.map((district) => <option key={district} value={district}>{district}</option>)}
            </select>
          </label>
          <p className="bridge-search-count" role="status">
            {matches.length.toLocaleString()} matching records · {matchedCoordinates.length.toLocaleString()} with coordinates
          </p>
        </div>

        <div className="bridge-explorer-grid">
          <div className="bridge-map-column">
            <BridgeMap
              records={markerRecords}
              selectedRecordId={selectedRecord.sourceRecordId}
              matchedCount={matchedCoordinates.length}
              onSelectRecord={onSelectRecord}
            />
            {matchedCoordinates.length > MARKER_LIMIT && (
              <p className="map-limit-note">
                For map performance, only the first {MARKER_LIMIT} matches plus the selected
                location are drawn. Search or filter to narrow the results.
              </p>
            )}
            {matches.length === 0 ? (
              <p className="bridge-empty-state" role="status">No records match those filters.</p>
            ) : (
              <div className="bridge-search-results" aria-label="Matching bridge records">
                <h3>Matching records</h3>
                {searchResults.map((record) => (
                  <button
                    type="button"
                    key={record.sourceRecordId}
                    className={record.sourceRecordId === selectedRecord.sourceRecordId ? 'bridge-result is-selected' : 'bridge-result'}
                    onClick={() => onSelectRecord(record.sourceRecordId)}
                  >
                    <span><strong>{record.name}</strong><small>{record.sourceRecordId} · {record.admin.district ?? 'District unavailable'}</small></span>
                    <span className="bridge-result-coordinate">
                      {record.coordinate ? 'Map point' : 'No coordinates'}
                    </span>
                  </button>
                ))}
                {matches.length > searchResults.length && (
                  <p>Showing the first {searchResults.length} matches. Refine the search or use the Registry for pagination.</p>
                )}
              </div>
            )}
          </div>
          <BridgeProfileCard record={selectedRecord} onLaunchSimulator={onLaunchSimulator} />
        </div>
      </section>
    </div>
  );
}
