import { useEffect, useMemo, useRef, useState } from 'react';
import type { BridgeInventoryRecord } from '../../registry/types';
import { searchBridgeRecords } from '../../data/bridgeSearch';

interface GlobalBridgeSearchProps {
  onSelectRecord: (sourceRecordId: string) => void;
}

export default function GlobalBridgeSearch({
  onSelectRecord,
}: GlobalBridgeSearchProps) {
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState<BridgeInventoryRecord[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const loadRequested = useRef(false);
  const normalizedQuery = query.trim();

  useEffect(() => {
    if (normalizedQuery.length < 2 || records || loadRequested.current) return;

    loadRequested.current = true;
    let started = false;
    const timer = window.setTimeout(() => {
      started = true;
      setLoading(true);
      void import('../../data/bridges')
        .then((module) => {
          setRecords(module.BRIDGE_RECORDS);
          setError('');
        })
        .catch((loadError: unknown) => {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Bridge records could not be loaded.',
          );
        })
        .finally(() => {
          setLoading(false);
        });
    }, 180);

    return () => {
      window.clearTimeout(timer);
      if (!started) loadRequested.current = false;
    };
  }, [normalizedQuery, records, retryToken]);

  const results = useMemo(
    () => (records ? searchBridgeRecords(records, normalizedQuery) : []),
    [normalizedQuery, records],
  );
  const showResults = expanded && normalizedQuery.length >= 2;

  function chooseRecord(record: BridgeInventoryRecord): void {
    onSelectRecord(record.sourceRecordId);
    setQuery('');
    setExpanded(false);
  }

  return (
    <div className="global-search">
      <label htmlFor="global-bridge-search">Find a bridge</label>
      <input
        id="global-bridge-search"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showResults}
        aria-controls="global-bridge-search-results"
        value={query}
        placeholder="Name, SRN ID, district…"
        onFocus={() => setExpanded(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setExpanded(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setExpanded(false);
        }}
      />
      {showResults && (
        <div
          className="global-search-results"
          id="global-bridge-search-results"
          role="listbox"
          aria-label="Bridge search results"
        >
          {loading && <p role="status">Loading source records…</p>}
          {error && (
            <div className="global-search-error" role="alert">
              <span>Search unavailable: {error}</span>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setRecords(null);
                  loadRequested.current = false;
                  setRetryToken((value) => value + 1);
                }}
              >
                Retry
              </button>
            </div>
          )}
          {!loading && !error && records && results.length === 0 && (
            <p role="status">No source records match “{normalizedQuery}”.</p>
          )}
          {results.map((record) => (
            <button
              type="button"
              role="option"
              aria-selected="false"
              key={record.sourceRecordId}
              onClick={() => chooseRecord(record)}
            >
              <strong>{record.name}</strong>
              <span>
                {record.sourceRecordId} · {record.admin.district ?? 'District unavailable'}
              </span>
            </button>
          ))}
          <small>Historical SRN records · source-listed, not field-verified</small>
        </div>
      )}
    </div>
  );
}
