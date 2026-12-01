/**
 * BridgeWatch Nepal Bridge Registry — Synthetic Fixtures
 *
 * ⚠️  SYNTHETIC DATA — NOT REAL NEPAL BRIDGES ⚠️
 *
 * These records are explicitly labelled fixtures constructed to:
 *   1. Provide representative schema examples for development and testing.
 *   2. Exercise validation, provenance, and adapter logic without requiring
 *      a live dataset download.
 *   3. Cover edge cases (incomplete records, missing coordinates, conflicting
 *      data) that may be infrequent in real datasets.
 *
 * Rules:
 *   - Every record MUST have status = 'fixture-synthetic'.
 *   - License MUST be 'BridgeWatch-Internal-Fixture'.
 *   - These records MUST NEVER be shown to end users as real Nepal bridges.
 *   - Fixture IDs are prefixed BW-FIXTURE-* to avoid confusion with real imports.
 *
 * @module registry/fixtures/syntheticBridges
 */

import type { BridgeInventoryRecord } from '../types';

const FIXTURE_PROVENANCE = {
  sourceName: 'BridgeWatch Synthetic Fixture Dataset',
  sourceUrl: 'https://github.com/dripshakbachhar/BridgeWatch',
  license: 'BridgeWatch-Internal-Fixture',
  sourceUpdatedDate: '2026-11-28',
  ingestedAt: 1_748_430_000_000,
  adapterName: 'SyntheticFixtureAdapter',
  adapterVersion: '1.0.0',
} as const;

export const SYNTHETIC_BRIDGE_FIXTURES: BridgeInventoryRecord[] = [
  // --- Valid, complete record -------------------------------------------------
  {
    id: 'BW-FIXTURE-000001',
    name: 'Synthetic Bagmati Crossing (Fixture)',
    sourceRecordId: 'FIXTURE-001',
    admin: {
      province: 'Bagmati',
      district: 'Makwanpur',
      localLevel: 'Hetauda Sub-Metropolitan City',
    },
    coordinate: {
      latitude: 27.4147,
      longitude: 85.0314,
      crs: 'EPSG:4326',
      accuracyNote: 'Synthetic — not a surveyed location',
    },
    chainageKm: 77.5,
    structuralType: 'RCC',
    lengthM: 120,
    widthM: 7.3,
    spanCount: 3,
    roadClass: 'SRN-National',
    constructionYear: 2003,
    status: 'fixture-synthetic',
    provenance: { ...FIXTURE_PROVENANCE, sourceRecordId: 'FIXTURE-001' },
    updatedAt: 1_748_430_000_000,
  },

  // --- Incomplete: missing coordinates ----------------------------------------
  {
    id: 'BW-FIXTURE-000002',
    name: 'Synthetic Karnali Footbridge (Fixture)',
    sourceRecordId: 'FIXTURE-002',
    admin: {
      province: 'Karnali',
      district: 'Surkhet',
    },
    coordinate: null,       // Coordinates absent in this record
    chainageKm: undefined,
    structuralType: 'Suspension',
    lengthM: 85,
    widthM: null,
    spanCount: 1,
    roadClass: 'SRN-FeederRoad',
    constructionYear: 1998,
    status: 'fixture-synthetic',
    provenance: { ...FIXTURE_PROVENANCE, sourceRecordId: 'FIXTURE-002' },
    updatedAt: 1_748_430_000_000,
  },

  // --- Incomplete: missing lengths and type unknown ---------------------------
  {
    id: 'BW-FIXTURE-000003',
    name: 'Synthetic Terai Crossing (Fixture)',
    sourceRecordId: 'FIXTURE-003',
    admin: {
      province: 'Madhesh',
      district: 'Saptari',
    },
    coordinate: {
      latitude: 26.6279,
      longitude: 86.9114,
      crs: 'EPSG:4326',
      accuracyNote: 'Synthetic — not a surveyed location',
    },
    structuralType: 'Unknown',
    lengthM: null,
    widthM: null,
    spanCount: null,
    roadClass: 'SRN-National',
    constructionYear: null,
    status: 'fixture-synthetic',
    provenance: { ...FIXTURE_PROVENANCE, sourceRecordId: 'FIXTURE-003' },
    updatedAt: 1_748_430_000_000,
  },

  // --- Conflicting status example (coordinate outside bbox in real import) ----
  // Note: coordinate is valid here; a "conflicting" fixture shows the status flag
  {
    id: 'BW-FIXTURE-000004',
    name: 'Synthetic Disputed Record (Fixture)',
    sourceRecordId: 'FIXTURE-004',
    admin: {
      province: 'Gandaki',
      district: 'Kaski',
    },
    coordinate: {
      latitude: 28.2096,
      longitude: 83.9856,
      crs: 'EPSG:4326',
      accuracyNote: 'Synthetic — not a surveyed location',
    },
    structuralType: 'Bailey',
    lengthM: 55,
    widthM: 3.65,
    spanCount: 4,
    roadClass: 'ProvincialRoad',
    constructionYear: 1985,
    status: 'fixture-synthetic',
    provenance: { ...FIXTURE_PROVENANCE, sourceRecordId: 'FIXTURE-004' },
    updatedAt: 1_748_430_000_000,
  },

  // --- Large steel bridge with chainage format example -----------------------
  {
    id: 'BW-FIXTURE-000005',
    name: 'Synthetic Koshi Highway Bridge (Fixture)',
    sourceRecordId: 'FIXTURE-005',
    admin: {
      province: 'Koshi',
      district: 'Sunsari',
    },
    coordinate: {
      latitude: 26.4669,
      longitude: 87.2718,
      crs: 'EPSG:4326',
      accuracyNote: 'Synthetic — not a surveyed location',
    },
    chainageKm: 324.750,
    structuralType: 'Steel',
    lengthM: 540,
    widthM: 10.5,
    spanCount: 9,
    roadClass: 'SRN-National',
    constructionYear: 2011,
    status: 'fixture-synthetic',
    provenance: { ...FIXTURE_PROVENANCE, sourceRecordId: 'FIXTURE-005' },
    updatedAt: 1_748_430_000_000,
  },
];
