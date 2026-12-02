import type { AssistantRequest, AssistantResponse } from './contracts';

const MODE_LABELS: Record<AssistantRequest['mode'], string> = {
  'bridge-profile': 'bridge profile',
  monitoring: 'monitoring',
  simulation: 'simulation',
  research: 'research',
};

const LIMITATIONS = [
  'This response uses only client-supplied context; source links and claims are not independently verified by the server.',
  'Source-listed, synthetic, live, and modelled information must not be treated as interchangeable.',
  'This assistant does not assess structural safety, diagnose damage, or certify engineering decisions.',
];

export function createFallbackResponse(
  request: AssistantRequest,
): AssistantResponse {
  const answer =
    request.evidence.length === 0
      ? 'No evidence was supplied for this question. Missing information cannot support a bridge-condition or safety conclusion.'
      : [
          `No external AI provider is configured. This deterministic ${MODE_LABELS[request.mode]} summary only restates the supplied evidence:`,
          ...request.evidence.slice(0, 5).map(
            (item) => `- ${item.label} [${item.classification}]: ${item.value}`,
          ),
        ].join('\n');

  return {
    mode: request.mode,
    answer,
    backend: 'deterministic-fallback',
    evidence: request.evidence,
    limitations: LIMITATIONS,
  };
}
