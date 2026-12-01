/**
 * BridgeWatch Nepal Bridge Registry — Deterministic ID Generator
 *
 * IDs encode both input strings losslessly as UTF-16 code units. Unlike a
 * fixed-width hash, this encoding cannot collapse distinct source identities.
 *
 * @module registry/idGenerator
 */

function encodeCodeUnits(value: string): string {
  let encoded = '';
  for (let i = 0; i < value.length; i++) {
    encoded += value.charCodeAt(i).toString(16).padStart(4, '0');
  }
  return encoded.toUpperCase();
}

/**
 * Generate a deterministic BridgeWatch ID from the exact adapter and source IDs.
 */
export function generateBridgeId(adapterCode: string, sourceRecordId: string): string {
  const displayCode = adapterCode.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SOURCE';
  return `BW-${displayCode}-${encodeCodeUnits(adapterCode)}-${encodeCodeUnits(sourceRecordId)}`;
}
