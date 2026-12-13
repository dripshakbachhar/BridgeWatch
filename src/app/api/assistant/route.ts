import {
  AssistantInputError,
  parseAssistantRequest,
  type AssistantResponse,
} from '../../../ai/contracts';
import { createFallbackResponse } from '../../../ai/fallback';
import { FixedWindowRateLimiter } from '../../../ai/rateLimiter';
import {
  createAssistantProvider,
  ProviderConfigurationError,
} from '../../../ai/provider';

export const runtime = 'nodejs';

const MAX_BODY_BYTES = 24_000;
const rateLimiter = new FixedWindowRateLimiter(20, 60_000);
const instanceRateLimiter = new FixedWindowRateLimiter(120, 60_000, 1);

function jsonResponse(body: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(body, {
    status,
    headers: {
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return jsonResponse({ error: 'Content-Type must be application/json.' }, 415);
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request body is too large.' }, 413);
  }

  const clientKey =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimiter.allow(clientKey) || !instanceRateLimiter.allow('instance')) {
    return jsonResponse(
      { error: 'Assistant request limit reached. Try again in one minute.' },
      429,
      { 'retry-after': '60' },
    );
  }

  const bodyText = await request.text();
  if (new TextEncoder().encode(bodyText).byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request body is too large.' }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return jsonResponse({ error: 'Request body must be valid JSON.' }, 400);
  }

  let assistantRequest;
  try {
    assistantRequest = parseAssistantRequest(body);
  } catch (error) {
    if (error instanceof AssistantInputError) {
      return jsonResponse({ error: error.message }, 400);
    }
    throw error;
  }

  let provider;
  try {
    provider = createAssistantProvider();
  } catch (error) {
    if (error instanceof ProviderConfigurationError) {
      return jsonResponse({ error: error.message }, 500);
    }
    throw error;
  }

  if (!provider) {
    return jsonResponse(createFallbackResponse(assistantRequest));
  }

  try {
    const answer = await provider.complete(assistantRequest);
    const response: AssistantResponse = {
      mode: assistantRequest.mode,
      answer,
      backend: 'configured-provider',
      evidence: assistantRequest.evidence,
      limitations: [
        'The provider response is generated text; client-supplied source links and claims are not independently verified by the server.',
        'Source-listed, synthetic, live, and modelled information must not be treated as interchangeable.',
        'This assistant does not assess structural safety, diagnose damage, or certify engineering decisions.',
      ],
    };
    return jsonResponse(response);
  } catch {
    return jsonResponse(
      { error: 'The configured AI provider could not complete the request.' },
      502,
    );
  }
}
