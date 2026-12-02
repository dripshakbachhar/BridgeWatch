import { lazy, Suspense, useMemo, useState } from 'react';
import BeamDiagram from '../engineering/BeamDiagrams';
import {
  calculateBeamResponse,
  validateBeamInput,
  type BeamResponse,
  type SimplySupportedBeamInput,
} from '../../engineering/beam';
import { requireBridgeRecord } from '../../data/bridges';

interface BeamSimulatorViewProps {
  selectedRecordId: string;
}

interface ScenarioFields {
  spanM: string;
  elasticModulusGPa: string;
  momentOfInertiaM4: string;
  pointLoadKN: string;
  pointLoadPositionM: string;
  uniformLoadKNPerM: string;
}

const DEFAULT_FIELDS: ScenarioFields = {
  spanM: '20',
  elasticModulusGPa: '30',
  momentOfInertiaM4: '0.5',
  pointLoadKN: '100',
  pointLoadPositionM: '10',
  uniformLoadKNPerM: '10',
};

const BeamScene3D = lazy(() => import('../engineering/BeamScene3D'));

function toModelInput(fields: ScenarioFields): SimplySupportedBeamInput {
  const parseField = (value: string): number =>
    value.trim() === '' ? Number.NaN : Number(value);
  return {
    spanM: parseField(fields.spanM),
    elasticModulusPa: parseField(fields.elasticModulusGPa) * 1e9,
    momentOfInertiaM4: parseField(fields.momentOfInertiaM4),
    pointLoadN: parseField(fields.pointLoadKN) * 1000,
    pointLoadPositionM: parseField(fields.pointLoadPositionM),
    uniformLoadNPerM: parseField(fields.uniformLoadKNPerM) * 1000,
  };
}

function calculateIfValid(fields: ScenarioFields): {
  input: SimplySupportedBeamInput;
  response: BeamResponse | null;
  errors: string[];
} {
  const input = toModelInput(fields);
  const errors = validateBeamInput(input);
  if (errors.length > 0) {
    return { input, response: null, errors: errors.map((error) => error.message) };
  }
  try {
    return { input, response: calculateBeamResponse(input), errors: [] };
  } catch (error) {
    return {
      input,
      response: null,
      errors: [error instanceof Error ? error.message : 'The model could not calculate this case.'],
    };
  }
}

function formatMillimetres(valueM: number): string {
  return `${(valueM * 1000).toFixed(3)} mm`;
}

function formatKilonewtons(valueN: number): string {
  return `${(valueN / 1000).toFixed(2)} kN`;
}

function formatKilonewtonMetres(valueNm: number): string {
  return `${(valueNm / 1000).toFixed(2)} kN·m`;
}

function BeamField({
  label,
  field,
  value,
  unit,
  step,
  min,
  max,
  onChange,
}: {
  label: string;
  field: keyof ScenarioFields;
  value: string;
  unit: string;
  step: string;
  min: string;
  max?: string;
  onChange: (field: keyof ScenarioFields, value: string) => void;
}) {
  const inputId = `beam-${field}`;
  return (
    <label className="beam-input-field" htmlFor={inputId}>
      <span>{label}</span>
      <div>
        <input
          id={inputId}
          name={field}
          type="number"
          inputMode="decimal"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(event) => onChange(field, event.target.value)}
        />
        <small>{unit}</small>
      </div>
    </label>
  );
}

export default function BeamSimulatorView({ selectedRecordId }: BeamSimulatorViewProps) {
  const selectedRecord = requireBridgeRecord(selectedRecordId);
  const [fields, setFields] = useState<ScenarioFields>({ ...DEFAULT_FIELDS });
  const [baselineFields, setBaselineFields] = useState<ScenarioFields>({ ...DEFAULT_FIELDS });
  const [deformationScale, setDeformationScale] = useState(1000);
  const [resetToken, setResetToken] = useState(0);
  const calculated = useMemo(() => calculateIfValid(fields), [fields]);
  const baseline = useMemo(() => calculateIfValid(baselineFields), [baselineFields]);
  const response = calculated.response;

  function updateField(field: keyof ScenarioFields, value: string): void {
    setFields((current) => ({ ...current, [field]: value }));
  }

  function downloadReport(): void {
    if (!response || !baseline.response) return;
    const report = {
      reportType: 'BridgeWatch illustrative Euler-Bernoulli beam simulation',
      reportSchemaVersion: 1,
      generatedAtUtc: new Date().toISOString(),
      reproducibility: 'Re-run the recorded SI inputs with this model version to reproduce results.',
      selectedBridgeContext: {
        name: selectedRecord.name,
        sourceRecordId: selectedRecord.sourceRecordId,
        sourceUrl: selectedRecord.provenance.sourceUrl,
        sourceStatus: selectedRecord.status,
        note: 'Context only. The beam parameters below are illustrative and are not calibrated to this bridge.',
      },
      model: {
        type: 'Simply supported prismatic Euler-Bernoulli beam',
        assumptions: [
          'Linear elastic material response',
          'Small deflection and rotation',
          'Prismatic member with constant Young’s modulus and second moment of area',
          'Ideal simple supports; point load and full-span uniform load are static',
          'Point-load and uniform-load effects are superposed analytically',
          'Extrema are evaluated on a 1,000-interval span grid; location resolution is 0.001 times the span',
        ],
        equations:
          'R_A = P(L-a)/L + qL/2; R_B = Pa/L + qL/2; V(x)=R_A-qx-P·H(x-a); M(x)=R_Ax-qx²/2-P·max(0,x-a). Deflection is the superposition of the closed-form simply-supported point-load and full-span UDL solutions.',
      },
      activeScenario: {
        interfaceInputs: fields,
        inputSI: response.input,
        outputsSI: {
          leftReactionN: response.leftReactionN,
          rightReactionN: response.rightReactionN,
          maximumAbsoluteDeflectionM: response.maximumAbsoluteDeflectionM,
          maximumAbsoluteDeflectionPositionM: response.maximumAbsoluteDeflectionPositionM,
          maximumAbsoluteMomentNm: response.maximumAbsoluteMomentNm,
          maximumAbsoluteMomentPositionM: response.maximumAbsoluteMomentPositionM,
        },
      },
      comparisonBaseline: {
        interfaceInputs: baselineFields,
        inputSI: baseline.response.input,
        outputsSI: {
          leftReactionN: baseline.response.leftReactionN,
          rightReactionN: baseline.response.rightReactionN,
          maximumAbsoluteDeflectionM: baseline.response.maximumAbsoluteDeflectionM,
          maximumAbsoluteDeflectionPositionM:
            baseline.response.maximumAbsoluteDeflectionPositionM,
          maximumAbsoluteMomentNm: baseline.response.maximumAbsoluteMomentNm,
          maximumAbsoluteMomentPositionM: baseline.response.maximumAbsoluteMomentPositionM,
        },
      },
      safetyNotice:
        'Educational and engineering research model only. Not a calibrated bridge digital twin, inspection, safety verdict, or design certification.',
    };

    const file = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bridgewatch-beam-report-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      anchor.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return (
    <div className="beam-simulator-view">
      <section className="panel beam-simulator-heading">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">STRUCTURAL ANALYSIS · LINEAR STATIC MODEL</div>
            <h2>Simply supported beam simulator</h2>
          </div>
          <span className="beam-illustrative-badge">ILLUSTRATIVE · NOT A DIGITAL TWIN</span>
        </div>
        <p>
          Selected record: <strong>{selectedRecord.name}</strong> · {selectedRecord.sourceRecordId}.
          This record supplies identity and context only; its unsupported dimensions and material
          properties are not used in the model.
        </p>
      </section>

      <div className="beam-workspace-grid">
        <section className="panel beam-input-panel" aria-labelledby="beam-input-title">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">MODEL PARAMETERS</div>
              <h2 id="beam-input-title">Static load case</h2>
            </div>
            <button type="button" className="map-control-button" onClick={() => setFields({ ...DEFAULT_FIELDS })}>
              Reset values
            </button>
          </div>

          <div className="beam-input-grid">
            <BeamField label="Span length" field="spanM" value={fields.spanM} unit="m" step="0.1" min="0.01" onChange={updateField} />
            <BeamField label="Young’s modulus" field="elasticModulusGPa" value={fields.elasticModulusGPa} unit="GPa" step="0.1" min="0.001" onChange={updateField} />
            <BeamField label="Second moment of area" field="momentOfInertiaM4" value={fields.momentOfInertiaM4} unit="m⁴" step="0.001" min="0.000001" onChange={updateField} />
            <BeamField label="Point-load magnitude" field="pointLoadKN" value={fields.pointLoadKN} unit="kN" step="1" min="0" onChange={updateField} />
            <BeamField label="Point-load position from left" field="pointLoadPositionM" value={fields.pointLoadPositionM} unit="m" step="0.1" min="0" max={fields.spanM} onChange={updateField} />
            <BeamField label="Full-span uniform load" field="uniformLoadKNPerM" value={fields.uniformLoadKNPerM} unit="kN/m" step="0.1" min="0" onChange={updateField} />
          </div>
          {calculated.errors.length > 0 && (
            <div className="beam-validation-errors" role="alert">
              <strong>Calculation paused: correct these inputs.</strong>
              <ul>{calculated.errors.map((error) => <li key={error}>{error}</li>)}</ul>
            </div>
          )}
          <p className="beam-units-note">
            Loads are entered in kN and kN/m, then converted to N and N/m internally.
            Young’s modulus is converted from GPa to Pa. Moments, reactions and deflections
            are calculated in N·m, N and m.
          </p>
        </section>

        <section className="panel beam-scene-panel" aria-labelledby="beam-scene-title">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">INTERACTIVE GEOMETRY</div>
              <h2 id="beam-scene-title">Deformed beam view</h2>
            </div>
            <button
              type="button"
              className="map-control-button"
              onClick={() => setResetToken((token) => token + 1)}
            >
              Reset camera
            </button>
          </div>
          <Suspense fallback={<div className="beam-scene-frame beam-scene-loading" role="status">Loading interactive 3D model…</div>}>
            <BeamScene3D response={response} deformationScale={deformationScale} resetToken={resetToken} />
          </Suspense>
          <div className="beam-scene-controls">
            <label htmlFor="deformation-scale">
              Deformation exaggeration: <strong>{deformationScale}×</strong>
            </label>
            <input
              id="deformation-scale"
              type="range"
              min="1"
              max="3000"
              step="1"
              value={deformationScale}
              onChange={(event) => setDeformationScale(Number(event.target.value))}
            />
            <span>Drag to orbit · scroll to zoom · dashed line is undeformed reference</span>
          </div>
          <p className="beam-exaggeration-note">
            Vertical displacement is visually multiplied by {deformationScale}×. The displayed
            shape is a magnified representation of the calculated static deflection.
          </p>
        </section>
      </div>

      {response && (
        <>
          <section className="beam-results-grid" aria-label="Calculated structural response">
            <article className="metric-card">
              <span>Left support reaction</span>
              <strong>{formatKilonewtons(response.leftReactionN)}</strong>
            </article>
            <article className="metric-card">
              <span>Right support reaction</span>
              <strong>{formatKilonewtons(response.rightReactionN)}</strong>
            </article>
            <article className="metric-card">
              <span>Maximum absolute deflection</span>
              <strong>{formatMillimetres(response.maximumAbsoluteDeflectionM)}</strong>
              <small>at x = {response.maximumAbsoluteDeflectionPositionM.toFixed(3)} m</small>
            </article>
            <article className="metric-card">
              <span>Maximum absolute bending moment</span>
              <strong>{formatKilonewtonMetres(response.maximumAbsoluteMomentNm)}</strong>
              <small>at x = {response.maximumAbsoluteMomentPositionM.toFixed(3)} m</small>
            </article>
          </section>

          <section className="panel beam-diagrams-panel">
            <div className="panel-heading">
              <div>
                <div className="eyebrow">CALCULATED DISTRIBUTIONS</div>
                <h2>Shear, moment and deflection diagrams</h2>
              </div>
              <span className="small-tag">Static response</span>
            </div>
            <div className="beam-diagrams-grid">
              <BeamDiagram response={response} kind="shear" />
              <BeamDiagram response={response} kind="moment" />
              <BeamDiagram response={response} kind="deflection" />
            </div>
          </section>
        </>
      )}

      <section className="panel beam-scenario-panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">REPRODUCIBLE SCENARIO COMPARISON</div>
            <h2>Compare against saved baseline</h2>
          </div>
          <div className="beam-scenario-actions">
            <button type="button" className="map-control-button" onClick={() => setBaselineFields({ ...fields })}>
              Save current as baseline
            </button>
            <button type="button" className="map-control-button" onClick={() => setBaselineFields({ ...DEFAULT_FIELDS })}>
              Reset baseline
            </button>
            <button type="button" className="btn-primary" onClick={downloadReport} disabled={!response || !baseline.response}>
              Download JSON report
            </button>
          </div>
        </div>
        {!response || !baseline.response ? (
          <p className="beam-validation-errors" role="status">
            Valid active and baseline parameters are required to compare or export a report.
          </p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="beam-comparison-table" aria-label="Beam scenario comparison">
                <thead>
                  <tr><th scope="col">Response</th><th scope="col">Baseline</th><th scope="col">Active</th><th scope="col">Change</th></tr>
                </thead>
                <tbody>
                  <ComparisonRow label="Left reaction" baseline={baseline.response.leftReactionN / 1000} active={response.leftReactionN / 1000} unit="kN" />
                  <ComparisonRow label="Right reaction" baseline={baseline.response.rightReactionN / 1000} active={response.rightReactionN / 1000} unit="kN" />
                  <ComparisonRow label="Max absolute deflection" baseline={baseline.response.maximumAbsoluteDeflectionM * 1000} active={response.maximumAbsoluteDeflectionM * 1000} unit="mm" />
                  <ComparisonRow label="Max absolute moment" baseline={baseline.response.maximumAbsoluteMomentNm / 1000} active={response.maximumAbsoluteMomentNm / 1000} unit="kN·m" />
                </tbody>
              </table>
            </div>
            <p className="beam-reproducibility-note">
              Report captures exact interface and SI inputs, model assumptions, bridge context and both calculated responses.
              A generated timestamp is included; the calculations are deterministic for identical inputs.
            </p>
          </>
        )}
      </section>

      <section className="panel beam-assumptions-panel">
        <div className="eyebrow">MODEL SCOPE & LIMITATIONS</div>
        <h2>Euler–Bernoulli beam assumptions</h2>
        <ul>
          <li>Simply supported, prismatic beam with constant E and I; linear elastic material and small deflection/rotation.</li>
          <li>One downward point load at x = a and a downward uniform load over the full span; both are static and superposed.</li>
          <li>Analytical closed-form response equations are sampled at 1,000 equal span intervals; reported maximum locations have grid resolution of 0.001L.</li>
          <li>The 3D beam is illustrative and not calibrated to the selected SRN bridge; its visual vertical displacement is exaggerated by the disclosed scale.</li>
          <li>This research/educational tool is not an inspection, professional structural assessment, safety verdict or design certification.</li>
        </ul>
        <p>
          Selected source record: {selectedRecord.provenance.sourceName} ({selectedRecord.provenance.license});
          the model inputs are user-supplied illustrative values, not verified bridge properties.
        </p>
      </section>
    </div>
  );
}

function ComparisonRow({
  label,
  baseline,
  active,
  unit,
}: {
  label: string;
  baseline: number;
  active: number;
  unit: string;
}) {
  const change = active - baseline;
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{baseline.toFixed(3)} {unit}</td>
      <td>{active.toFixed(3)} {unit}</td>
      <td>{change >= 0 ? '+' : ''}{change.toFixed(3)} {unit}</td>
    </tr>
  );
}
