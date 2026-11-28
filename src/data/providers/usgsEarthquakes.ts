export interface UsgsEarthquakeEvent {
  id: string;
  place: string;
  magnitude: number | null;
  magnitudeType: string | null;
  depthKm: number | null;
  latitude: number;
  longitude: number;
  observedAt: number;
  updatedAt: number | null;
  significance: number | null;
  eventUrl: string | null;
  source: 'USGS ComCat';
}

export interface UsgsEarthquakeSnapshot {
  source: 'USGS ComCat';
  sourceUrl: string;
  fetchedAt: number;
  windowStart: number;
  windowEnd: number;
  events: UsgsEarthquakeEvent[];
  regionDescription: string;
}

export interface FetchNepalEarthquakesOptions {
  now?: Date;
  minMagnitude?: number;
  signal?: AbortSignal;
  fetcher?: typeof fetch;
}

interface GeoJsonFeatureCollection {
  features: unknown[];
}

const USGS_QUERY_URL =
  'https://earthquake.usgs.gov/fdsnws/event/1/query';

const REGION = {
  minLatitude: 26,
  maxLatitude: 31,
  minLongitude: 80,
  maxLongitude: 89
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : null;
}

function parseFeature(value: unknown): UsgsEarthquakeEvent | null {
  if (!isRecord(value) || !isRecord(value.properties)) {
    return null;
  }

  const geometry = isRecord(value.geometry)
    ? value.geometry
    : null;
  const coordinates = geometry?.coordinates;

  if (
    typeof value.id !== 'string' ||
    !Array.isArray(coordinates) ||
    coordinates.length < 2
  ) {
    return null;
  }

  const longitude = finiteNumber(coordinates[0]);
  const latitude = finiteNumber(coordinates[1]);
  const depthKm = finiteNumber(coordinates[2]);
  const observedAt = finiteNumber(value.properties.time);

  if (
    longitude === null ||
    latitude === null ||
    observedAt === null ||
    latitude < REGION.minLatitude ||
    latitude > REGION.maxLatitude ||
    longitude < REGION.minLongitude ||
    longitude > REGION.maxLongitude
  ) {
    return null;
  }

  const properties = value.properties;
  const magnitude = finiteNumber(properties.mag);
  const updatedAt = finiteNumber(properties.updated);
  const significance = finiteNumber(properties.sig);

  return {
    id: value.id,
    place:
      typeof properties.place === 'string'
        ? properties.place
        : 'Location not supplied',
    magnitude,
    magnitudeType:
      typeof properties.magType === 'string'
        ? properties.magType
        : null,
    depthKm,
    latitude,
    longitude,
    observedAt,
    updatedAt,
    significance,
    eventUrl:
      typeof properties.url === 'string'
        ? properties.url
        : null,
    source: 'USGS ComCat'
  };
}

export async function fetchNepalEarthquakes(
  options: FetchNepalEarthquakesOptions = {}
): Promise<UsgsEarthquakeSnapshot> {
  const now = options.now ?? new Date();
  const nowMs = now.getTime();

  if (!Number.isFinite(nowMs)) {
    throw new Error('A valid reference date is required.');
  }

  const minMagnitude = options.minMagnitude ?? 1;

  if (!Number.isFinite(minMagnitude) || minMagnitude < 0) {
    throw new Error('Minimum magnitude must be a finite non-negative number.');
  }

  const windowStart = nowMs - 24 * 60 * 60 * 1000;
  const url = new URL(USGS_QUERY_URL);

  url.search = new URLSearchParams({
    format: 'geojson',
    starttime: new Date(windowStart).toISOString(),
    endtime: new Date(nowMs).toISOString(),
    minlatitude: String(REGION.minLatitude),
    maxlatitude: String(REGION.maxLatitude),
    minlongitude: String(REGION.minLongitude),
    maxlongitude: String(REGION.maxLongitude),
    minmagnitude: String(minMagnitude),
    orderby: 'time',
    limit: '500'
  }).toString();

  const fetcher = options.fetcher ?? fetch;
  const response = await fetcher(url.toString(), {
    headers: { Accept: 'application/geo+json, application/json' },
    signal: options.signal
  });

  if (!response.ok) {
    throw new Error(
      `USGS earthquake request failed with HTTP ${response.status}.`
    );
  }

  const payload: unknown = await response.json();

  if (
    !isRecord(payload) ||
    !Array.isArray((payload as GeoJsonFeatureCollection).features)
  ) {
    throw new Error('USGS returned an unexpected GeoJSON response.');
  }

  const events = (payload as GeoJsonFeatureCollection).features
    .map(parseFeature)
    .filter(
      (event): event is UsgsEarthquakeEvent => event !== null
    )
    .sort((a, b) => b.observedAt - a.observedAt);

  return {
    source: 'USGS ComCat',
    sourceUrl: url.toString(),
    fetchedAt: Date.now(),
    windowStart,
    windowEnd: nowMs,
    events,
    regionDescription:
      'Nepal-region bounding box (26–31°N, 80–89°E); may include nearby border regions.'
  };
}
