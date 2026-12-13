'use client';

import { useState, type FormEvent } from 'react';
import type {
  AssistantMode,
  AssistantResponse,
  EvidenceItem,
} from '../../ai/contracts';

interface AssistantPanelProps {
  mode: AssistantMode;
  evidence: EvidenceItem[];
  title?: string;
}

function isAssistantResponse(value: unknown): value is AssistantResponse {
  if (typeof value !== 'object' || value === null) return false;
  const response = value as Record<string, unknown>;
  return (
    typeof response.answer === 'string' &&
    (response.backend === 'deterministic-fallback' ||
      response.backend === 'configured-provider') &&
    Array.isArray(response.evidence) &&
    Array.isArray(response.limitations)
  );
}

export default function AssistantPanel({
  mode,
  evidence,
  title = 'Evidence-grounded assistant',
}: AssistantPanelProps) {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<AssistantResponse | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function submitQuestion(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setResponse(null);
    setIsLoading(true);

    try {
      const result = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mode, question, evidence }),
      });
      const payload: unknown = await result.json();
      if (!result.ok) {
        const message =
          typeof payload === 'object' && payload !== null &&
          typeof Reflect.get(payload, 'error') === 'string'
            ? Reflect.get(payload, 'error')
            : 'Assistant request failed.';
        throw new Error(message);
      }
      if (!isAssistantResponse(payload)) {
        throw new Error('Assistant returned an invalid response.');
      }
      setResponse(payload);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Assistant request failed unexpectedly.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="panel assistant-panel" aria-labelledby="assistant-panel-title">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">EVIDENCE-GROUNDED SUPPORT</div>
          <h2 id="assistant-panel-title">{title}</h2>
        </div>
        <span className="small-tag">{evidence.length} context items</span>
      </div>

      <p className="assistant-disclaimer">
        Context comes from this client workspace and is not independently revalidated by the
        server. Answers are research support, not inspections, safety verdicts, or engineering
        certification; verify every statement against its labelled source or model.
      </p>

      <form className="assistant-form" onSubmit={submitQuestion}>
        <label htmlFor={`assistant-question-${mode}`}>Question about this workspace</label>
        <textarea
          id={`assistant-question-${mode}`}
          value={question}
          maxLength={1000}
          required
          rows={3}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask what the supplied evidence does and does not show."
        />
        <button type="submit" className="btn-primary" disabled={isLoading || evidence.length === 0}>
          {isLoading ? 'Reviewing evidence…' : 'Ask assistant'}
        </button>
      </form>

      {evidence.length === 0 && (
        <p className="assistant-error" role="status">
          No evidence is available in this workspace.
        </p>
      )}
      {error && <p className="assistant-error" role="alert">{error}</p>}
      {response && (
        <div className="assistant-result" aria-live="polite">
          <div className="assistant-result-heading">
            <strong>Response</strong>
            <span>
              {response.backend === 'configured-provider'
                ? 'Configured provider · verify response'
                : 'Deterministic fallback · provider not configured'}
            </span>
          </div>
          <p className="assistant-answer">{response.answer}</p>
          <div className="assistant-evidence-list">
            <strong>Evidence supplied</strong>
            {response.evidence.map((item) => (
              <div className="assistant-evidence-item" key={item.id}>
                <span>{item.label}</span>
                <small>{item.classification}</small>
                <p>{item.value}</p>
                {item.sourceUrl && (
                  <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                    Open source
                  </a>
                )}
              </div>
            ))}
          </div>
          <ul className="assistant-limitations">
            {response.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
