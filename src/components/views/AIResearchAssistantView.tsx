import AssistantPanel from '../assistant/AssistantPanel';
import { bridgeEvidence } from '../../ai/evidence';
import { requireBridgeRecord } from '../../data/bridges';

interface AIResearchAssistantViewProps {
  selectedRecordId: string;
}

export default function AIResearchAssistantView({
  selectedRecordId,
}: AIResearchAssistantViewProps) {
  const record = requireBridgeRecord(selectedRecordId);

  return (
    <div className="assistant-workspace">
      <section className="panel">
        <div className="eyebrow">RESEARCH SUPPORT</div>
        <h2>Ask about evidence, not assumptions</h2>
        <p>
          The assistant receives only the selected source-listed bridge record and its provenance
          limitations. Configure a server-side provider to enable generated responses; without one,
          the API returns a deterministic summary.
        </p>
        <p><strong>Current context:</strong> {record.name} · {record.sourceRecordId}</p>
      </section>
      <AssistantPanel
        mode="bridge-profile"
        evidence={bridgeEvidence(record)}
        title="Bridge record assistant"
      />
    </div>
  );
}
