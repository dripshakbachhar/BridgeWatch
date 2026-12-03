import { describe, expect, it } from 'vitest';
import { getEarthquakeFeedAvailability } from '../components/data/feedStatus';

describe('getEarthquakeFeedAvailability', () => {
  it('reports loading before the first response', () => {
    expect(
      getEarthquakeFeedAvailability({
        hasSnapshot: false,
        loading: true,
        stale: false
      })
    ).toBe('LOADING');
  });

  it('reports unavailable only after an initial request fails', () => {
    expect(
      getEarthquakeFeedAvailability({
        hasSnapshot: false,
        loading: false,
        stale: false
      })
    ).toBe('UNAVAILABLE');
  });

  it('keeps a fresh cached snapshot available during refresh', () => {
    expect(
      getEarthquakeFeedAvailability({
        hasSnapshot: true,
        loading: true,
        stale: false
      })
    ).toBe('LIVE');
  });

  it('marks an old cached snapshot stale', () => {
    expect(
      getEarthquakeFeedAvailability({
        hasSnapshot: true,
        loading: false,
        stale: true
      })
    ).toBe('STALE');
  });
});
