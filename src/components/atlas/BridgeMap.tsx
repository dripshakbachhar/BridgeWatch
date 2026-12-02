import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fetchNepalEarthquakes } from '../../data/providers/usgsEarthquakes';
import type { UsgsEarthquakeSnapshot } from '../../data/providers/usgsEarthquakes';
import type { BridgeInventoryRecord } from '../../registry/types';

interface BridgeMapProps {
  records: BridgeInventoryRecord[];
  selectedRecordId: string;
  matchedCount: number;
  onSelectRecord: (recordId: string) => void;
}

function createPopup(record: BridgeInventoryRecord): HTMLElement {
  const popup = document.createElement('div');
  popup.className = 'bridge-map-popup';
  const title = document.createElement('strong');
  title.textContent = record.name;
  const sourceId = document.createElement('span');
  sourceId.textContent = `SRN source ID: ${record.sourceRecordId}`;
  const status = document.createElement('span');
  status.textContent = 'Source-listed · not independently verified';
  popup.append(title, sourceId, status);
  return popup;
}

function createClusterPopup(
  records: BridgeInventoryRecord[],
  onSelectRecord: (recordId: string) => void,
  map: L.Map,
): HTMLElement {
  const popup = document.createElement('div');
  popup.className = 'bridge-map-cluster-popup';
  const title = document.createElement('strong');
  title.textContent = `${records.length} source-listed bridge locations`;
  const note = document.createElement('span');
  note.textContent = 'Select a record to open its profile.';
  popup.append(title, note);

  for (const record of records.slice(0, 12)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${record.name} · ${record.sourceRecordId}`;
    button.addEventListener('click', () => {
      onSelectRecord(record.sourceRecordId);
      map.closePopup();
    });
    popup.append(button);
  }

  if (records.length > 12) {
    const remainder = document.createElement('span');
    remainder.textContent = `${records.length - 12} more locations; zoom in to separate them.`;
    popup.append(remainder);
  }
  return popup;
}

export default function BridgeMap({
  records,
  selectedRecordId,
  matchedCount,
  onSelectRecord,
}: BridgeMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const bridgeLayerRef = useRef<L.LayerGroup | null>(null);
  const eventLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationRef = useRef<L.CircleMarker | null>(null);
  const [tileError, setTileError] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const [showEarthquakes, setShowEarthquakes] = useState(false);
  const [earthquakes, setEarthquakes] = useState<UsgsEarthquakeSnapshot | null>(null);
  const [earthquakeError, setEarthquakeError] = useState('');
  const [earthquakeLoading, setEarthquakeLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: [28.3949, 84.124],
      zoom: 6,
      minZoom: 5,
      maxZoom: 18,
      zoomControl: false,
      scrollWheelZoom: true,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

    let failedTiles = 0;
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>',
      crossOrigin: true,
    }).addTo(map);
    tiles.on('tileerror', () => {
      failedTiles++;
      if (failedTiles >= 2) setTileError(true);
    });
    tiles.on('tileload', () => {
      failedTiles = 0;
      setTileError(false);
    });

    const bridgeLayer = L.layerGroup().addTo(map);
    const eventLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    bridgeLayerRef.current = bridgeLayer;
    eventLayerRef.current = eventLayer;

    map.on('locationfound', (event) => {
      userLocationRef.current?.remove();
      userLocationRef.current = L.circleMarker(event.latlng, {
        radius: 8,
        color: '#f8fafc',
        weight: 2,
        fillColor: '#0ea5e9',
        fillOpacity: 1,
      })
        .bindTooltip('Your browser-reported location')
        .addTo(map);
      map.flyTo(event.latlng, Math.max(map.getZoom(), 10));
      setLocationMessage('Showing your browser-reported location.');
    });
    map.on('locationerror', (event) => {
      setLocationMessage(`Location unavailable: ${event.message}`);
    });

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    const resizeFrame = window.requestAnimationFrame(() => map.invalidateSize());

    return () => {
      window.cancelAnimationFrame(resizeFrame);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      bridgeLayerRef.current = null;
      eventLayerRef.current = null;
      userLocationRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!showEarthquakes) {
      setEarthquakeLoading(false);
      return;
    }
    const controller = new AbortController();
    setEarthquakeLoading(true);
    setEarthquakeError('');
    fetchNepalEarthquakes({ signal: controller.signal })
      .then((snapshot) => {
        setEarthquakes(snapshot);
        setEarthquakeError('');
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setEarthquakeError(
            error instanceof Error ? error.message : 'USGS feed request failed.'
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setEarthquakeLoading(false);
      });

    return () => controller.abort();
  }, [refreshKey, showEarthquakes]);

  useEffect(() => {
    const currentMap = mapRef.current;
    const currentLayer = bridgeLayerRef.current;
    if (currentMap === null || currentLayer === null) return;
    const map: L.Map = currentMap;
    const layer: L.LayerGroup = currentLayer;

    function addSingleRecord(record: BridgeInventoryRecord): void {
      if (!record.coordinate) return;
    const map = mapRef.current;
    const layer = bridgeLayerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    function addSingleRecord(record: BridgeInventoryRecord): void {
      if (!record.coordinate) return;
      const selected = record.sourceRecordId === selectedRecordId;
      const marker = L.circleMarker(
        [record.coordinate.latitude, record.coordinate.longitude],
        {
          radius: selected ? 7 : 4,
          color: selected ? '#f8fafc' : '#8be9dc',
          weight: selected ? 2 : 1,
          fillColor: record.status === 'incomplete' ? '#fbbf24' : '#0f9f93',
          fillOpacity: selected ? 0.96 : 0.78,
          bubblingMouseEvents: false,
        }
      );
      marker.bindTooltip(record.name, { direction: 'top', offset: [0, -4] });
      marker.bindPopup(createPopup(record));
      marker.on('click', () => onSelectRecord(record.sourceRecordId));
      marker.addTo(layer);
    }

    function drawBridgeLayer(): void {
      layer.clearLayers();
      const zoom = map.getZoom();
      const bucketSizePx = 56;
      const buckets = new Map<
        string,
        { records: BridgeInventoryRecord[]; projected: L.Point[] }
      >();

      for (const record of records) {
        if (!record.coordinate) continue;
        if (record.sourceRecordId === selectedRecordId) {
          addSingleRecord(record);
          continue;
        }

        const point = map.project(
          [record.coordinate.latitude, record.coordinate.longitude],
          zoom,
        );
        const key = `${Math.floor(point.x / bucketSizePx)}:${Math.floor(point.y / bucketSizePx)}`;
        const bucket = buckets.get(key) ?? { records: [], projected: [] };
        bucket.records.push(record);
        bucket.projected.push(point);
        buckets.set(key, bucket);
      }

      for (const bucket of buckets.values()) {
        if (bucket.records.length === 1) {
          addSingleRecord(bucket.records[0]);
          continue;
        }

        const centerPoint = bucket.projected.reduce(
          (center, point) => center.add(point),
          new L.Point(0, 0),
        ).divideBy(bucket.records.length);
        const center = map.unproject(centerPoint, zoom);
        const cluster = L.circleMarker(center, {
          radius: Math.min(20, 8 + Math.log2(bucket.records.length) * 2),
          color: '#b5f2f0',
          weight: 1.5,
          fillColor: '#0f9f93',
          fillOpacity: 0.88,
          bubblingMouseEvents: false,
        });
        cluster.bindTooltip(String(bucket.records.length), {
          permanent: true,
          direction: 'center',
          className: 'bridge-cluster-count',
          opacity: 1,
        });
        cluster.bindPopup(createClusterPopup(bucket.records, onSelectRecord, map));
        cluster.addTo(layer);
      }
    }

    drawBridgeLayer();
    map.on('zoomend', drawBridgeLayer);

    const selected = records.find(
      (record) => record.sourceRecordId === selectedRecordId && record.coordinate
    );
    if (selected?.coordinate && records.length <= 1) {
      map.setView(
        [selected.coordinate.latitude, selected.coordinate.longitude],
        Math.max(map.getZoom(), 11)
      );
    }

    return () => {
      map.off('zoomend', drawBridgeLayer);
    };
  }, [onSelectRecord, records, selectedRecordId]);

  useEffect(() => {
    const layer = eventLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showEarthquakes || !earthquakes) return;

    for (const event of earthquakes.events) {
      const marker = L.circleMarker([event.latitude, event.longitude], {
        radius: Math.max(5, (event.magnitude ?? 1) * 2),
        color: '#fecaca',
        weight: 1.5,
        fillColor: '#ef4444',
        fillOpacity: 0.78,
      });
      const popup = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = `${event.magnitude?.toFixed(1) ?? 'Magnitude unavailable'} · ${event.place}`;
      const detail = document.createElement('span');
      detail.textContent = 'Regional seismic event; not evidence of bridge damage.';
      popup.append(title, detail);
      marker.bindPopup(popup);
      marker.addTo(layer);
    }
  }, [earthquakes, showEarthquakes]);

  function locateUser(): void {
    if (!navigator.geolocation) {
      setLocationMessage('This browser does not provide geolocation.');
      return;
    }
    setLocationMessage('Waiting for browser location permission…');
    mapRef.current?.locate({
      setView: false,
      maxZoom: 10,
      enableHighAccuracy: false,
    });
  }

  return (
    <section className="bridge-map-panel" aria-label="Interactive bridge map">
      <div className="bridge-map-toolbar">
        <button type="button" className="map-control-button" onClick={locateUser}>
          Use my location
        </button>
        <button
          type="button"
          className={`map-control-button ${showEarthquakes ? 'is-selected' : ''}`}
          aria-pressed={showEarthquakes}
          onClick={() => setShowEarthquakes((visible) => !visible)}
        >
          {showEarthquakes ? 'Hide' : 'Show'} recent earthquakes
        </button>
        {showEarthquakes && (
          <button
            type="button"
            className="map-control-button map-refresh-button"
            onClick={() => setRefreshKey((key) => key + 1)}
            disabled={earthquakeLoading}
          >
            {earthquakeLoading ? 'Loading USGS…' : 'Refresh USGS'}
          </button>
        )}
      </div>
      <div className="bridge-map-canvas" ref={mapContainerRef} />
      {tileError && (
        <p className="map-state map-offline" role="status">
          Map tiles are unavailable. Bridge locations remain listed; check your connection
          or try again later.
        </p>
      )}
      {locationMessage && (
        <p className="map-state" role="status">{locationMessage}</p>
      )}
      {showEarthquakes && earthquakeError && (
        <p className="map-state map-offline" role="status">
          USGS context unavailable: {earthquakeError}
        </p>
      )}
      {showEarthquakes && !earthquakeError && earthquakes?.events.length === 0 && (
        <p className="map-state" role="status">
          The USGS query returned no events for the last 24 hours; this is not evidence that
          no seismic activity occurred.
        </p>
      )}
      <p className="bridge-map-caption">
        Showing all {matchedCount} matching source-listed locations with coordinates; nearby
        points are grouped at regional zoom and separate as you zoom in.
        Showing {records.length} of {matchedCount} matching source-listed locations.
        Map data: OpenStreetMap contributors (ODbL). Bridge points: Open Data Nepal SRN,
        source-reported and not independently field-verified.
        {showEarthquakes && earthquakes && (
          <> Seismic overlay: USGS ComCat, fetched {new Date(earthquakes.fetchedAt).toLocaleString()}.</>
        )}
      </p>
    </section>
  );
}
