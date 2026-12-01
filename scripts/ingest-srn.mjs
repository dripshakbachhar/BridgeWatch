/**
 * Reproducible SRN Dataset Ingestion Script
 *
 * Reads:
 *   - data/raw/opendatanepal-srn-bridges.csv
 *   - data/raw/opendatanepal-srn-bridges.manifest.json
 *
 * Writes:
 *   - data/normalized/srn-bridges.json
 *   - data/normalized/srn-ingestion-report.json
 *
 * Uses Vite's SSR module loader to execute `src/registry/ingestSrn.ts` directly
 * without introducing any extra runtime dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const rawCsvPath = path.join(rootDir, 'data', 'raw', 'opendatanepal-srn-bridges.csv');
const manifestPath = path.join(rootDir, 'data', 'raw', 'opendatanepal-srn-bridges.manifest.json');
const outDir = path.join(rootDir, 'data', 'normalized');
const outRecordsPath = path.join(outDir, 'srn-bridges.json');
const outReportPath = path.join(outDir, 'srn-ingestion-report.json');

const csvBuffer = fs.readFileSync(rawCsvPath);
const csvText = csvBuffer.toString('utf8');
// Git may check this text file out with CRLF on Windows; hash its committed LF bytes in memory.
const committedCsvBytes = Buffer.from(csvText.replace(/\r\n/g, '\n'), 'utf8');
const actualSha256 = crypto.createHash('sha256').update(committedCsvBytes).digest('hex');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

if (manifest.sha256 !== actualSha256) {
  throw new Error(
    `SHA-256 mismatch for ${rawCsvPath}: expected ${manifest.sha256}, got ${actualSha256}`
  );
}
if (manifest.sizeBytes !== committedCsvBytes.length) {
  throw new Error(
    `Byte-size mismatch for ${rawCsvPath}: expected ${manifest.sizeBytes}, got ${committedCsvBytes.length}`
  );
}

// Deterministic timestamp derived from manifest.retrievedAtUtc
const deterministicIngestedAt = Date.parse(manifest.retrievedAtUtc);

const vite = await createServer({
  root: rootDir,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const { ingestSrnCsv } = await vite.ssrLoadModule('/src/registry/ingestSrn.ts');

  const outcome = ingestSrnCsv(csvText, {
    ingestedAt: deterministicIngestedAt,
    sourceUpdatedDate: manifest.metadataModified ?? null,
    sha256: actualSha256,
    sizeBytes: committedCsvBytes.length,
    retrievedAt: manifest.retrievedAtUtc,
  });

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outRecordsPath, JSON.stringify(outcome.records, null, 2) + '\n', 'utf8');

  const diagnosticsOnly = outcome.report.results
    .filter((r) => !r.accepted || r.diagnostics.length > 0)
    .map((r) => ({
      sourceRecordId: r.sourceRecordId,
      accepted: r.accepted,
      id: r.record?.id ?? null,
      diagnostics: r.diagnostics,
    }));

  const reportPayload = {
    sourceMetadata: outcome.sourceMetadata,
    summary: outcome.summary,
    malformedRows: outcome.malformedRows,
    diagnostics: diagnosticsOnly,
  };

  fs.writeFileSync(outReportPath, JSON.stringify(reportPayload, null, 2) + '\n', 'utf8');

  console.log('SRN Ingestion Complete:');
  console.log(JSON.stringify(outcome.summary, null, 2));
} finally {
  await vite.close();
}
