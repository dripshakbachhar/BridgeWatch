import { describe, expect, it, vi } from 'vitest';
import { fetchNepalEarthquakes } from '../data/providers/usgsEarthquakes';

const referenceDate = new Date('2026-11-28T06:00:00.000Z');

function feature(
  id: string,
  longitude: number,
  latitude: number,
  time: number
) {
  return {
    type: 'Feature',
    id,
    properties: {
      mag: 3.2,
      magType: 'ml',
      place: 'Nepal region test event',
      time,
      updated: time + 1000,
      sig: 158,
      url: `https://earthquake.usgs.gov/earthquakes/eventpage/${id}`
    },
    geometry: {
      type: 'Point',
      coordinates: [longitude, latitude, 12.5]
    }
  };
}

describe('fetchNepalEarthquakes', () => {
  it('requests the last 24 hours and normalizes valid regional events', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          type: 'FeatureCollection',
          features: [
            feature('np-1', 85.3, 27.7, referenceDate.getTime() - 5000),
            feature('outside-1', 120, 10, referenceDate.getTime())
          ]
        }),
        { status: 200 }
      )
    );

    const result = await fetchNepalEarthquakes({
      now: referenceDate,
      fetcher
    });

    expect(fetcher).toHaveBeenCalledOnce();

    const requestedUrl = new URL(fetcher.mock.calls[0][0] as string);
    expect(requestedUrl.searchParams.get('format')).toBe('geojson');
    expect(requestedUrl.searchParams.get('minlatitude')).toBe('26');
    expect(requestedUrl.searchParams.get('maxlatitude')).toBe('31');
    expect(requestedUrl.searchParams.get('minlongitude')).toBe('80');
    expect(requestedUrl.searchParams.get('maxlongitude')).toBe('89');
    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({
      id: 'np-1',
      magnitude: 3.2,
      depthKm: 12.5,
      latitude: 27.7,
      longitude: 85.3,
      source: 'USGS ComCat'
    });
    expect(result.windowEnd - result.windowStart).toBe(
      24 * 60 * 60 * 1000
    );
  });

  it('rejects unsuccessful HTTP responses', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('Unavailable', { status: 503 })
    );

    await expect(
      fetchNepalEarthquakes({ now: referenceDate, fetcher })
    ).rejects.toThrow('HTTP 503');
  });

  it('rejects malformed GeoJSON payloads', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ type: 'FeatureCollection' }), {
        status: 200
      })
    );

    await expect(
      fetchNepalEarthquakes({ now: referenceDate, fetcher })
    ).rejects.toThrow('unexpected GeoJSON response');
  });

  it('rejects invalid magnitude thresholds', async () => {
    await expect(
      fetchNepalEarthquakes({
        now: referenceDate,
        minMagnitude: -1,
        fetcher: vi.fn<typeof fetch>()
      })
    ).rejects.toThrow('non-negative number');
  });
});
