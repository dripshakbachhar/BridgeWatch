/**
 * BridgeWatch Nepal Bridge Registry — Strict RFC 4180 CSV Parser
 *
 * Parses CSV text without external dependencies:
 *   - Strips UTF-8 BOM (\uFEFF) if present.
 *   - Supports CRLF (\r\n) and LF (\n) line endings.
 *   - Handles quoted fields, escaped quotes (""), and embedded commas/newlines.
 *   - Validates column count against the header row; malformed rows are
 *     returned explicitly in `malformedRows` rather than silently discarded.
 *
 * @module registry/csv
 */

export interface MalformedCsvRow {
  /** 1-based physical line number where the row started. */
  lineNumber: number;
  /** Raw text or summary of the malformed row. */
  raw: string;
  /** Human-readable reason for rejection. */
  reason: string;
}

export interface CsvParseResult<T> {
  headers: string[];
  rows: T[];
  malformedRows: MalformedCsvRow[];
}

/**
 * Parse raw CSV text into typed string-record rows and explicit malformed-row reports.
 *
 * @param csvText          Raw UTF-8 CSV content.
 * @param requiredHeaders  Optional list of column names that must appear in the header.
 */
export function parseStrictCsv<T = Record<string, string>>(
  csvText: string,
  requiredHeaders: string[] = []
): CsvParseResult<T> {
  const clean = csvText.startsWith('\uFEFF') ? csvText.slice(1) : csvText;
  if (!clean.trim()) {
    return {
      headers: [],
      rows: [],
      malformedRows: [
        {
          lineNumber: 1,
          raw: '',
          reason: 'CSV input is empty.',
        },
      ],
    };
  }

  const parsedRecords: { lineNumber: number; fields: string[]; raw: string }[] = [];
  let fields: string[] = [];
  let currentField = '';
  let inQuotes = false;
  let lineNumber = 1;
  let rowStartLine = 1;
  let rowStartIdx = 0;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];

    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === '\n') {
          lineNumber++;
        }
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        fields.push(currentField);
        currentField = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && clean[i + 1] === '\n') {
          i++;
        }
        fields.push(currentField);
        const rawSlice = clean.slice(rowStartIdx, i);
        // Ignore completely blank trailing/separator lines
        if (!(fields.length === 1 && fields[0] === '')) {
          parsedRecords.push({
            lineNumber: rowStartLine,
            fields,
            raw: rawSlice,
          });
        }
        fields = [];
        currentField = '';
        lineNumber++;
        rowStartLine = lineNumber;
        rowStartIdx = i + 1;
      } else {
        currentField += ch;
      }
    }
  }

  // Flush final row if file does not end with a newline
  if (inQuotes) {
    parsedRecords.push({
      lineNumber: rowStartLine,
      fields: [],
      raw: clean.slice(rowStartIdx),
    });
    // Mark unclosed quote explicitly below
  } else if (fields.length > 0 || currentField !== '') {
    fields.push(currentField);
    if (!(fields.length === 1 && fields[0] === '')) {
      parsedRecords.push({
        lineNumber: rowStartLine,
        fields,
        raw: clean.slice(rowStartIdx),
      });
    }
  }

  if (parsedRecords.length === 0) {
    return {
      headers: [],
      rows: [],
      malformedRows: [
        {
          lineNumber: 1,
          raw: '',
          reason: 'CSV contains no header or data rows.',
        },
      ],
    };
  }

  const headerRecord = parsedRecords[0];
  const headers = headerRecord.fields.map((h) => h.trim());
  const malformedRows: MalformedCsvRow[] = [];

  for (const req of requiredHeaders) {
    if (!headers.includes(req)) {
      malformedRows.push({
        lineNumber: headerRecord.lineNumber,
        raw: headerRecord.raw,
        reason: `Missing required CSV header column "${req}".`,
      });
    }
  }

  if (malformedRows.length > 0) {
    return { headers, rows: [], malformedRows };
  }

  const rows: T[] = [];
  for (let r = 1; r < parsedRecords.length; r++) {
    const rec = parsedRecords[r];
    if (r === parsedRecords.length - 1 && inQuotes) {
      malformedRows.push({
        lineNumber: rec.lineNumber,
        raw: rec.raw,
        reason: 'Unclosed quoted field at end of CSV.',
      });
      continue;
    }

    if (rec.fields.length !== headers.length) {
      malformedRows.push({
        lineNumber: rec.lineNumber,
        raw: rec.raw,
        reason: `Expected ${headers.length} columns, found ${rec.fields.length}.`,
      });
      continue;
    }

    const rowObj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      rowObj[headers[c]] = rec.fields[c];
    }
    rows.push(rowObj as T);
  }

  return { headers, rows, malformedRows };
}
