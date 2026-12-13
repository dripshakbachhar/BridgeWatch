import { useEffect, useState } from 'react';
import { fetchNepalEarthquakes } from '../../data/providers/usgsEarthquakes';
import type { UsgsEarthquakeSnapshot } from '../../data/providers/usgsEarthquakes';
import { getEarthquakeFeedAvailability } from './feedStatus';

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const STALE_AFTER_MS = 15 * 60 * 1000;

function formatNepalTime(timestamp: number): string {
  return new Intl.DateTimeFormat('en-NP', {
    timeZone: 'Asia/Kathmandu',
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(timestamp);
}

export default function EarthquakeFeedPanel() {
  const [snapshot, setSnapshot] =
    useState<UsgsEarthquakeSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [clock, setClock] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadEvents() {
      setLoading(true);

      try {
        const nextSnapshot = await fetchNepalEarthquakes({
          signal: controller.signal
        });

        if (active) {
          setSnapshot(nextSnapshot);
          setError(null);
          setClock(Date.now());
        }
      } catch (loadError) {
        if (active && !controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'The earthquake feed could not be loaded.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadEvents();

    const refreshTimer = window.setInterval(() => {
      void loadEvents();
    }, REFRESH_INTERVAL_MS);

    const clockTimer = window.setInterval(() => {
      setClock(Date.now());
    }, 60 * 1000);

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(refreshTimer);
      window.clearInterval(clockTimer);
    };
  }, [refreshKey]);

  const isStale =
    snapshot !== null &&
    clock - snapshot.fetchedAt > STALE_AFTER_MS;

  const availability = getEarthquakeFeedAvailability({
    hasSnapshot: snapshot !== null,
    loading,
    stale: isStale
  });

  return (
    <section className="panel external-data-panel" aria-labelledby="earthquake-feed-title">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">EXTERNAL CONTEXT · SEISMICITY</div>
          <h2 id="earthquake-feed-title">Nepal-region earthquake feed</h2>
        </div>

        <span className={`feed-status feed-status-${availability.toLowerCase()}`}>
          {availability}
        </span>
      </div>

      <div className="feed-toolbar">
        <div>
          <strong>{snapshot?.events.length ?? '—'}</strong>
          <span>events returned in the last 24 hours</span>
        </div>

        <button
          type="button"
          className="feed-refresh"
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
        >
          {loading ? 'Refreshing…' : 'Refresh feed'}
        </button>
      </div>

      {error && (
        <p className="feed-error" role="status">
          Feed request failed: {error}
          {snapshot
            ? ' The last successful response is retained and marked by its timestamp.'
            : ' No live event data is currently available.'}
        </p>
      )}

      {snapshot && (
        <>
          <div className="feed-metadata">
            <span>Source: USGS ComCat</span>
            <span>Fetched: {formatNepalTime(snapshot.fetchedAt)} NPT</span>
            <span>Window ends: {formatNepalTime(snapshot.windowEnd)} NPT</span>
          </div>

          <p className="feed-region-note">
            {snapshot.regionDescription} The bounding box is a regional search,
            not an official Nepal boundary.
          </p>

          {snapshot.events.length === 0 ? (
            <p className="feed-empty" role="status">
              No events meeting this query were returned for this 24-hour window.
              This does not establish that no seismic activity occurred.
            </p>
          ) : (
            <div className="feed-event-list">
              {snapshot.events.slice(0, 8).map((event) => (
                <article className="feed-event" key={event.id}>
                  <div className="feed-magnitude">
                    {event.magnitude === null
                      ? '—'
                      : event.magnitude.toFixed(1)}
                    <small>{event.magnitudeType ?? 'Magnitude'}</small>
                  </div>

                  <div className="feed-event-details">
                    <strong>{event.place}</strong>
                    <span>
                      {formatNepalTime(event.observedAt)} NPT
                      {event.depthKm === null
                        ? ''
                        : ` · ${event.depthKm.toFixed(1)} km depth`}
                    </span>
                  </div>

                  {event.eventUrl && (
                    <a
                      href={event.eventUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      USGS record
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}

          <p className="feed-disclaimer">
            Regional seismic context only. These events are not bridge sensor
            readings, damage reports, or structural safety assessments.
          </p>

          <a
            className="feed-source-link"
            href="https://earthquake.usgs.gov/fdsnws/event/1/"
            target="_blank"
            rel="noreferrer"
          >
            USGS FDSN Event API documentation
          </a>
        </>
      )}

      {!snapshot && loading && (
        <p className="feed-empty" role="status">
          Loading the public earthquake catalogue…
        </p>
      )}
    </section>
  );
}
