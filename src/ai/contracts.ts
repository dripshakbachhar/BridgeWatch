export const ASSISTANT_MODES = [
  'bridge-profile',
  'monitoring',
  'simulation',
  'research',
] as const;

export type AssistantMode = (typeof ASSISTANT_MODES)[number];

export type EvidenceClassification =
  | 'source-listed-unverified'
  | 'public-live-observation'
  | 'synthetic-shm'
  | 'modelled-estimate'
  | 'unavailable';

export interface EvidenceItem {
  id: string;
  label: string;
  value: string;
  classification: EvidenceClassification;
  sourceUrl?: string;
}

export interface AssistantRequest {
  mode: AssistantMode;
  question: string;
  evidence: EvidenceItem[];
}

export interface AssistantResponse {
  mode: AssistantMode;
  answer: string;
  backend: 'deterministic-fallback' | 'configured-provider';
  evidence: EvidenceItem[];
  limitations: string[];
}

export class AssistantInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AssistantInputError';
  }
}

const EVIDENCE_CLASSIFICATIONS: EvidenceClassification[] = [
  'source-listed-unverified',
  'public-live-observation',
  'synthetic-shm',
  'modelled-estimate',
  'unavailable',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown, label: string, maximumLength: number): string {
  if (typeof value !== 'string') {
    throw new AssistantInputError(`${label} must be text.`);
  }
  const text = value.trim();
  if (text.length === 0 || text.length > maximumLength) {
    throw new AssistantInputError(`${label} must contain 1 to ${maximumLength} characters.`);
  }
  return text;
}

function parseEvidenceItem(value: unknown, index: number): EvidenceItem {
  if (!isRecord(value)) {
    throw new AssistantInputError(`Evidence item ${index + 1} must be an object.`);
  }

  const classification = EVIDENCE_CLASSIFICATIONS.find(
    (candidate) => candidate === value.classification,
  );
  if (!classification) {
    throw new AssistantInputError(`Evidence item ${index + 1} has an invalid classification.`);
  }

  let sourceUrl: string | undefined;
  if (value.sourceUrl !== undefined) {
    sourceUrl = requiredText(value.sourceUrl, `Evidence item ${index + 1} source URL`, 2048);
    try {
      const url = new URL(sourceUrl);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new Error('Unsupported protocol.');
      }
    } catch {
      throw new AssistantInputError(`Evidence item ${index + 1} source URL is invalid.`);
    }
  }

  return {
    id: requiredText(value.id, `Evidence item ${index + 1} ID`, 120),
    label: requiredText(value.label, `Evidence item ${index + 1} label`, 160),
    value: requiredText(value.value, `Evidence item ${index + 1} value`, 1200),
    classification,
    ...(sourceUrl ? { sourceUrl } : {}),
  };
}

export function parseAssistantRequest(value: unknown): AssistantRequest {
  if (!isRecord(value)) {
    throw new AssistantInputError('Request body must be an object.');
  }
  const mode = ASSISTANT_MODES.find((candidate) => candidate === value.mode);
  if (!mode) {
    throw new AssistantInputError('Assistant mode is not supported.');
  }
  if (!Array.isArray(value.evidence) || value.evidence.length > 20) {
    throw new AssistantInputError('Provide no more than 20 evidence items.');
  }

  return {
    mode,
    question: requiredText(value.question, 'Question', 1000),
    evidence: value.evidence.map(parseEvidenceItem),
  };
}
