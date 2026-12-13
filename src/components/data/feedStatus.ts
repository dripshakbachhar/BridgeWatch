export type EarthquakeFeedAvailability =
  | 'LOADING'
  | 'UNAVAILABLE'
  | 'STALE'
  | 'LIVE';

export function getEarthquakeFeedAvailability(input: {
  hasSnapshot: boolean;
  loading: boolean;
  stale: boolean;
}): EarthquakeFeedAvailability {
  if (!input.hasSnapshot) {
    return input.loading ? 'LOADING' : 'UNAVAILABLE';
  }

  return input.stale ? 'STALE' : 'LIVE';
}
