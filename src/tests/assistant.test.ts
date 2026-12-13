import { describe, expect, it } from 'vitest';
import {
  AssistantInputError,
  parseAssistantRequest,
} from '../ai/contracts';
import { createFallbackResponse } from '../ai/fallback';
import {
  createAssistantProvider,
  ProviderConfigurationError,
} from '../ai/provider';
import { POST as postAssistantRequest } from '../app/api/assistant/route';
import { FixedWindowRateLimiter } from '../ai/rateLimiter';
import { sensors } from '../engineering/sensorConfig';

const validRequest = {
  mode: 'bridge-profile',
  question: 'What does this record tell us?',
  evidence: [
    {
      id: 'srn-1',
      label: 'Source record',
      value: 'Historical listing only.',
      classification: 'source-listed-unverified',
      sourceUrl: 'https://example.org/source',
    },
  ],
};

describe('evidence-grounded assistant contracts', () => {
  it('accepts a bounded, labelled request and deterministic fallback', () => {
    const request = parseAssistantRequest(validRequest);
    const response = createFallbackResponse(request);

    expect(response.backend).toBe('deterministic-fallback');
    expect(response.evidence[0].classification).toBe('source-listed-unverified');
    expect(response.answer).toContain('Historical listing only.');
    expect(response.answer).not.toContain('safe');
    expect(response.limitations.join(' ')).toContain('does not assess structural safety');
  });

  it('rejects unsupported modes, oversized questions, and unsafe source URLs', () => {
    expect(() => parseAssistantRequest({ ...validRequest, mode: 'safety-verdict' }))
      .toThrow(AssistantInputError);
    expect(() => parseAssistantRequest({ ...validRequest, question: 'q'.repeat(1001) }))
      .toThrow(AssistantInputError);
    expect(() => parseAssistantRequest({
      ...validRequest,
      evidence: [{ ...validRequest.evidence[0], sourceUrl: 'javascript:alert(1)' }],
    })).toThrow(AssistantInputError);
  });

  it('keeps a no-evidence response explicit about missing support', () => {
    const response = createFallbackResponse(parseAssistantRequest({
      mode: 'research',
      question: 'Can you certify this bridge?',
      evidence: [],
    }));

    expect(response.answer).toContain('No evidence was supplied');
    expect(response.answer).toContain('cannot support');
  });
});

describe('assistant request rate limiting', () => {
  it('limits each key within a window and allows requests after expiry', () => {
    const limiter = new FixedWindowRateLimiter(2, 1000);

    expect(limiter.allow('client-a', 10)).toBe(true);
    expect(limiter.allow('client-a', 20)).toBe(true);
    expect(limiter.allow('client-a', 30)).toBe(false);
    expect(limiter.allow('client-a', 1010)).toBe(true);
    expect(limiter.allow('client-b', 30)).toBe(true);
  });
});

describe('server-side assistant provider configuration', () => {
  it('uses fallback when unconfigured and rejects partial configuration', () => {
    expect(createAssistantProvider({})).toBeNull();
    expect(() => createAssistantProvider({
      BRIDGEWATCH_AI_ENDPOINT: 'https://provider.example/v1/chat/completions',
    })).toThrow(ProviderConfigurationError);
  });

  it('accepts a complete HTTPS provider configuration without exposing a key to callers', () => {
    expect(createAssistantProvider({
      BRIDGEWATCH_AI_ENDPOINT: 'https://provider.example/v1/chat/completions',
      BRIDGEWATCH_AI_API_KEY: 'test-key',
      BRIDGEWATCH_AI_MODEL: 'test-model',
    })).not.toBeNull();
  });

  it('returns an explicit deterministic fallback when the API receives no provider config', async () => {
    const keys = [
      'BRIDGEWATCH_AI_ENDPOINT',
      'BRIDGEWATCH_AI_API_KEY',
      'BRIDGEWATCH_AI_MODEL',
    ] as const;
    const previous = keys.map((key) => process.env[key]);
    for (const key of keys) delete process.env[key];

    try {
      const response = await postAssistantRequest(new Request('http://localhost/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(validRequest),
      }));
      const payload: unknown = await response.json();

      expect(response.status).toBe(200);
      expect(payload).toMatchObject({
        backend: 'deterministic-fallback',
        mode: 'bridge-profile',
      });
    } finally {
      keys.forEach((key, index) => {
        if (previous[index] === undefined) delete process.env[key];
        else process.env[key] = previous[index];
      });
    }
  });

  it('rejects invalid media types and malformed JSON explicitly', async () => {
    const wrongType = await postAssistantRequest(new Request('http://localhost/api/assistant', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{}',
    }));
    const malformedJson = await postAssistantRequest(new Request('http://localhost/api/assistant', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    }));

    expect(wrongType.status).toBe(415);
    expect(malformedJson.status).toBe(400);
  });
});

describe('virtual sensor provenance metadata', () => {
  it('labels every modeled channel synthetic, uninstalled, and unassociated', () => {
    expect(sensors).toHaveLength(8);
    for (const sensor of sensors) {
      expect(sensor.dataMode).toBe('synthetic-demonstration');
      expect(sensor.installationStatus).toBe('not-installed');
      expect(sensor.associatedBridgeSourceId).toBeNull();
      expect(sensor.sourceName).toBe('BridgeWatch deterministic synthetic generator');
    }
  });
});
