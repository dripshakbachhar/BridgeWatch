/**
 * BridgeWatch Nepal Bridge Registry — Open Data Nepal SRN Adapter
 *
 * Source:   Comprehensive List of Main Bridges in the Strategic Road Network
 *           (SRN) of Nepal
 * Publisher: Government of Nepal, Department of Roads (DoR)
 *           (harvested via Open Data Nepal / CKAN portal)
 * Portal:   https://opendatanepal.com
 * API:      https://opendatanepal.com/api/3/action/package_show?id=be592bda-0117-4b38-b0f7-a5d46b81069e
 * License:  Creative Commons Attribution 4.0 International (CC BY 4.0)
 * CRS:      WGS-84 (EPSG:4326) — coordinates may be in DMS notation in raw CSV;
 *           this adapter normalises them to decimal degrees.
 * Update:   Dataset update cadence is not documented; ingest timestamp is recorded.
 * Coverage: 1,700+ main SRN bridges; does not cover local/rural bridges.
 *
 * Raw CSV columns (as published):
 *   "Bridge Identification" | "Name of Bridge/Khola" | "District" |
 *   "Chainage" | "No of Spans" | "Type of Bridge" | "Bridge Length" |
 *   "Latitude" | "Longitude"
 *
 * Access verification (2026-11-28):
 *   - Dataset page confirmed publicly accessible via CKAN API.
 *   - CC BY 4.0 license confirmed at dataset level.
 *   - No login required for metadata or CSV download.
 *   - Direct CSV download URL must be retrieved via API; not hardcoded here
 *     because CKAN resource URLs can be rotated without package ID changing.
 *
 * IMPORTANT: This adapter operates on rows loaded from the downloaded CSV.
 *            It does NOT perform an HTTP fetch at runtime; callers are
 *            responsible for retrieving and parsing the CSV.
 *            See docs/REGISTRY-SCHEMA.md for the import procedure.
 *
 * @module registry/adapters/openDataNepalSrn
 */

import type { BridgeInventoryRecord, BridgeStructuralType, RoadClass, NepalProvince } from '../types';
import type { SourceAdapter } from '../adapter';
import { generateBridgeId } from '../idGenerator';

// ---------------------------------------------------------------------------
// Raw row shape (as parsed from CSV, all string fields)
// ---------------------------------------------------------------------------

export interface OpenDataNepalSrnRawRow {
  'Bridge Identification': string;
  'Name of Bridge/Khola': string;
  'District': string;
  'Chainage': string;
  'No of Spans': string;
  'Type of Bridge': string;
  'Bridge Length': string;
  'Latitude': string;
  'Longitude': string;
}

// ---------------------------------------------------------------------------
// Field parsers
// ---------------------------------------------------------------------------

/**
 * Parse a coordinate that may be in DMS (26°38'38.4", 26⁰24'02.1") or decimal degrees.
 * Returns NaN if the string cannot be parsed.
 */
function parseCoordinate(raw: string): number {
  if (!raw || raw.trim() === '') return NaN;
  const trimmed = raw.trim();

  // Only accept strict decimal numbers as decimal degrees (do not truncate DMS like "26⁰24'02.1\"")
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }

  // Try DMS notation: e.g. 26°38'38.4", 26⁰24'02.1", 26º38'38.4", or 26 38 38.4
  const dmsRe = /(\d+)[°⁰º\s]+(\d+)['′’\s]+([0-9.]+)/;
  const match = dmsRe.exec(trimmed);
  if (match) {
    const deg = parseFloat(match[1]);
    const min = parseFloat(match[2]);
    const sec = parseFloat(match[3]);
    return deg + min / 60 + sec / 3600;
  }

  return NaN;
}

/** Parse chainage from strings like "0+000" (km) or plain numbers. */
function parseChainage(raw: string): number | undefined {
  if (!raw || raw.trim() === '') return undefined;
  // Format "12+345" means 12.345 km
  const plusMatch = /^(\d+)\+(\d{3})$/.exec(raw.trim());
  if (plusMatch) {
    return parseFloat(plusMatch[1]) + parseFloat(plusMatch[2]) / 1000;
  }
  const n = parseFloat(raw);
  return isNaN(n) ? undefined : n;
}

/** Map raw type strings to BridgeStructuralType. */
function parseStructuralType(raw: string): BridgeStructuralType {
  if (!raw) return 'Unknown';
  const normalised = raw.trim().toLowerCase();
  if (normalised.includes('rcc arch')) return 'ArchRCC';
  if (normalised.includes('composite') || (normalised.includes('steel') && normalised.includes('rcc'))) {
    return 'CompositeSteel';
  }
  if (normalised.includes('rcc') || normalised === 'rc c') return 'RCC';
  if (normalised.includes('steel')) return 'Steel';
  if (normalised.includes('suspension')) return 'Suspension';
  if (normalised.includes('bailey') || normalised.includes('balley') || normalised.includes('baily') || normalised.includes('bailley')) {
    return 'Bailey';
  }
  if (normalised.includes('vented') || normalised.includes('pipe')) return 'VentedPipe';
  if (
    normalised.includes('precast') ||
    normalised.includes('pre-cast') ||
    normalised.includes('prestress') ||
    normalised.includes('psc') ||
    normalised.includes('psg')
  ) {
    return 'PrecastConcrete';
  }
  if (normalised.includes('timber') || normalised.includes('wooden') || normalised.includes('timer')) {
    return 'Timber';
  }
  if (normalised.includes('cable')) return 'CableStayed';
  return 'Unknown';
}

/** All SRN bridges are on the Strategic Road Network. */
const ROAD_CLASS: RoadClass = 'SRN-National';

// ---------------------------------------------------------------------------
// Province lookup from district name
// ---------------------------------------------------------------------------
// Mapping based on Nepal's federal constitution (2015), including common
// romanisation variants present in DoR SSRN 2015/16 records.
// Note: Pre-2017 undivided districts (Nawalparasi, Rukum) span two provinces
// after federal restructuring; Nawalparasi is omitted or mapped only when split.
const DISTRICT_PROVINCE_MAP: Record<string, NepalProvince> = {
  Taplejung: 'Koshi', Panchthar: 'Koshi', Ilam: 'Koshi', Illam: 'Koshi', Jhapa: 'Koshi',
  Morang: 'Koshi', Sunsari: 'Koshi', Dhankuta: 'Koshi', Terhathum: 'Koshi', Tehrathum: 'Koshi',
  Sankhuwasabha: 'Koshi', Bhojpur: 'Koshi', Solukhumbu: 'Koshi', Okhaldhunga: 'Koshi',
  Khotang: 'Koshi', Udayapur: 'Koshi',
  Saptari: 'Madhesh', Siraha: 'Madhesh', Dhanusa: 'Madhesh', Dhanusha: 'Madhesh', Mahottari: 'Madhesh',
  Sarlahi: 'Madhesh', Rautahat: 'Madhesh', Bara: 'Madhesh', Parsa: 'Madhesh',
  Sindhuli: 'Bagmati', Ramechhap: 'Bagmati', Dolakha: 'Bagmati',
  Sindhupalchok: 'Bagmati', Sindhupalchowk: 'Bagmati',
  Kavrepalanchok: 'Bagmati', Kavrepalanchowk: 'Bagmati',
  Lalitpur: 'Bagmati', Bhaktapur: 'Bagmati', Kathmandu: 'Bagmati',
  Nuwakot: 'Bagmati', Rasuwa: 'Bagmati', Dhading: 'Bagmati', Makwanpur: 'Bagmati',
  Chitwan: 'Bagmati', Chitawan: 'Bagmati',
  Gorkha: 'Gandaki', Manang: 'Gandaki', Mustang: 'Gandaki', Myagdi: 'Gandaki',
  Kaski: 'Gandaki', Lamjung: 'Gandaki', Tanahun: 'Gandaki', Tanahu: 'Gandaki', Nawalpur: 'Gandaki',
  Syangja: 'Gandaki', Parbat: 'Gandaki', Baglung: 'Gandaki',
  Rupandehi: 'Lumbini', Kapilvastu: 'Lumbini', Arghakhanchi: 'Lumbini', Palpa: 'Lumbini',
  Nawalparasi: 'Lumbini', Gulmi: 'Lumbini', Rolpa: 'Lumbini', Pyuthan: 'Lumbini',
  Dang: 'Lumbini', Banke: 'Lumbini', Bardiya: 'Lumbini',
  Dolpa: 'Karnali', Mugu: 'Karnali', Humla: 'Karnali', Jumla: 'Karnali',
  Kalikot: 'Karnali', Dailekh: 'Karnali', Jajarkot: 'Karnali', Rukum: 'Karnali',
  Salyan: 'Karnali', Surkhet: 'Karnali',
  Bajura: 'Sudurpashchim', Bajhang: 'Sudurpashchim', Achham: 'Sudurpashchim',
  Doti: 'Sudurpashchim', Kailali: 'Sudurpashchim', Kanchanpur: 'Sudurpashchim',
  Dadeldhura: 'Sudurpashchim', Baitadi: 'Sudurpashchim', Darchula: 'Sudurpashchim',
};

function districtToProvince(district: string): NepalProvince | undefined {
  const normalised = district.trim();
  return DISTRICT_PROVINCE_MAP[normalised];
}

// ---------------------------------------------------------------------------
// Adapter implementation
// ---------------------------------------------------------------------------

export interface OpenDataNepalSrnAdapterOptions {
  /** Deterministic ingestion timestamp (Unix ms UTC). Defaults to Date.now(). */
  ingestedAt?: number;
  /** Source dataset modified timestamp (ISO 8601) from CKAN metadata. */
  sourceUpdatedDate?: string | null;
}

export function createOpenDataNepalSrnAdapter(
  options: OpenDataNepalSrnAdapterOptions = {}
): SourceAdapter<OpenDataNepalSrnRawRow> {
  return {
    adapterName: 'OpenDataNepal-SRN-Bridges',
    adapterVersion: '1.0.0',

    mapRow(row: OpenDataNepalSrnRawRow, index: number): BridgeInventoryRecord {
      const sourceRecordId = (row['Bridge Identification'] ?? '').trim() || `row-${index}`;
      const id = generateBridgeId('SRN', sourceRecordId);
      const district = (row['District'] ?? '').trim();
      const province = districtToProvince(district);
      const lat = parseCoordinate(row['Latitude'] ?? '');
      const lon = parseCoordinate(row['Longitude'] ?? '');
      const hasCoord = !isNaN(lat) && !isNaN(lon);
      const lengthRaw = parseFloat(row['Bridge Length'] ?? '');
      const spansRaw = parseInt(row['No of Spans'] ?? '', 10);
      const now = options.ingestedAt ?? Date.now();

      return {
        id,
        name: (row['Name of Bridge/Khola'] ?? '').trim() || `Bridge ${sourceRecordId}`,
        sourceRecordId,
        admin: {
          province,
          district: district || undefined,
        },
        coordinate: hasCoord
          ? { latitude: lat, longitude: lon, crs: 'EPSG:4326' }
          : null,
        chainageKm: parseChainage(row['Chainage'] ?? ''),
        structuralType: parseStructuralType(row['Type of Bridge'] ?? ''),
        lengthM: isNaN(lengthRaw) ? null : lengthRaw,
        widthM: null,          // Not in SRN CSV
        spanCount: isNaN(spansRaw) ? null : spansRaw,
        roadClass: ROAD_CLASS,
        constructionYear: null, // Not in SRN CSV
        status: 'imported-unverified',
        provenance: {
          sourceName: 'Comprehensive List of Main Bridges in the Strategic Road Network (SRN) of Nepal',
          sourceUrl: 'https://opendatanepal.com/dataset/list-of-main-bridges-of-srn',
          sourceRecordId,
          license: 'CC BY 4.0',
          sourceUpdatedDate: options.sourceUpdatedDate ?? null,
          ingestedAt: now,
          adapterName: 'OpenDataNepal-SRN-Bridges',
          adapterVersion: '1.0.0',
        },
        updatedAt: now,
      };
    },
  };
}

export const openDataNepalSrnAdapter: SourceAdapter<OpenDataNepalSrnRawRow> =
  createOpenDataNepalSrnAdapter();
