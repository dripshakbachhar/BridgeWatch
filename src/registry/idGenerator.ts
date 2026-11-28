/**
 * BridgeWatch Nepal Bridge Registry — Deterministic ID Generator
 *
 * Produces stable, unique BridgeWatch IDs from (adapterCode, sourceRecordId).
 * The same inputs always produce the same output, making repeated imports
 * idempotent without a database sequence.
 *
 * Format: BW-<ADAPTER_CODE>-<6-DIGIT-HASH>
 *
 * This is NOT a cryptographic hash — it is a deterministic integer fingerprint
 * sufficient to avoid collisions within a single adapter's namespace.
 *
 * @module registry/idGenerator
 */

/**
 * DJB2 hash: fast, deterministic, good distribution for short strings.
 * Returns a non-negative integer.
 */
function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    // hash * 33 + charCode
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  // Ensure non-negative 32-bit integer
  return hash >>> 0;
}

/**
 * Generate a deterministic BridgeWatch ID.
 *
 * @param adapterCode  Short uppercase code for the source adapter (e.g. 'SRN', 'FIXTURE').
 * @param sourceRecordId  Original ID from the source dataset.
 * @returns  Stable ID string in the form `BW-SRN-004721`.
 */
export function generateBridgeId(adapterCode: string, sourceRecordId: string): string {
  const code = adapterCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const hash = djb2(`${code}:${sourceRecordId}`);
  const padded = String(hash % 1_000_000).padStart(6, '0');
  return `BW-${code}-${padded}`;
}
