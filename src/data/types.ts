export type DataProvenance =
  | 'verified-source-data'
  | 'public-live-observation'
  | 'permission-gated'
  | 'modelled-estimate'
  | 'illustrative'
  | 'synthetic-shm';

export type FeedAvailability =
  | 'live'
  | 'stale'
  | 'unavailable';

export interface FeedMetadata {
  sourceName: string;
  sourceUrl: string;
  provenance: DataProvenance;
  fetchedAt: number;
  observedAt: number | null;
  availability: FeedAvailability;
  recordCount: number;
  note: string;
}
