import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import BeamDiagram from '../engineering/BeamDiagrams';
import {
  calculateMovingLoadEnvelope,
  calculateBeamResponse,
  validateBeamInput,
  type MovingLoadEnvelope,
  type BeamResponse,
  type SimplySupportedBeamInput,
} from '../../engineering/beam';
import { inspectBeamResponse } from '../../engineering/beamInspection';
import {
  parseSavedBeamScenarios,
  type AxleFields,
  type SavedBeamScenario,
  type ScenarioFields,
} from '../../engineering/beamScenarios';
import { requireBridgeRecord } from '../../data/bridges';
import AssistantPanel from '../assistant/AssistantPanel';
import { simulationEvidence } from '../../ai/evidence';
import type { BeamResponseKind, BeamViewMode } from '../engineering/BeamScene3D';

interface BeamSimulatorViewProps {
  selectedRecordId: string;
}

const DEFAULT_FIELDS: ScenarioFields = {
  spanM: '20',
  elasticModulusGPa: '30',
  momentOfInertiaM4: '0.5',
  pointLoadKN: '100',
  pointLoadPositionM: '10',
  uniformLoadKNPerM: '10',
};

const DEFAULT_AXLES: AxleFields[] = [
  { loadKN: '100', offsetM: '0' },
  { loadKN: '100', offsetM: '4' },
];

const BeamScene3D = lazy(() => import('../engineering/BeamScene3D'));
const SCENARIOS_STORAGE_KEY = 'bridgewatch.beam-scenarios.v1';

function isBeamViewMode(value: string): value is BeamViewMode {
  return ['perspective', 'side', 'undeformed', 'deformed', 'response'].includes(value);
}

function isBeamResponseKind(value: string): value is BeamResponseKind {
  return ['shear', 'moment', 'deflection'].includes(value);
}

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

function calculateMovingEnvelope(
  input: SimplySupportedBeamInput,
  axles: AxleFields[],
  movementStep: string,
): { envelope: MovingLoadEnvelope | null; errors: string[] } {
  const parsedAxles = axles.map((axle) => ({
    loadN: axle.loadKN.trim() === '' ? Number.NaN : Number(axle.loadKN) * 1000,
    offsetM: axle.offsetM.trim() === '' ? Number.NaN : Number(axle.offsetM),
  }));
  const parsedStep = movementStep.trim() === '' ? Number.NaN : Number(movementStep);

  try {
    const envelope = calculateMovingLoadEnvelope(
      {
        ...input,
        pointLoadN: 0,
        pointLoadPositionM: 0,
        additionalPointLoads: [],
      },
      parsedAxles,
      parsedStep,
    );
    return { envelope, errors: [] };
  } catch (error) {
    return {
      envelope: null,
      errors: [
        error instanceof Error
          ? error.message
          : 'The moving-load envelope could not be calculated.',
      ],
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
  const [axles, setAxles] = useState<AxleFields[]>(DEFAULT_AXLES.map((axle) => ({ ...axle })));
  const [movementStepM, setMovementStepM] = useState('0.25');
  const [deformationScale, setDeformationScale] = useState(1000);
  const [resetToken, setResetToken] = useState(0);
  const [viewMode, setViewMode] = useState<BeamViewMode>('perspective');
  const [responseKind, setResponseKind] = useState<BeamResponseKind>('moment');
  const [showLoads, setShowLoads] = useState(true);
  const [showSupports, setShowSupports] = useState(true);
  const [inspectionPositionM, setInspectionPositionM] = useState(10);
  const [savedScenarios, setSavedScenarios] = useState<SavedBeamScenario[]>([]);
  const [scenarioName, setScenarioName] = useState('');
  const [scenarioNotice, setScenarioNotice] = useState<string | null>(null);
  const calculated = useMemo(() => calculateIfValid(fields), [fields]);
  const baseline = useMemo(() => calculateIfValid(baselineFields), [baselineFields]);
  const response = calculated.response;
  const spanM = response?.input.spanM ?? 0;
  const responseMaximum =
    response === null
      ? 0
      : response.samples.reduce((maximum, sample) => {
          const value =
            responseKind === 'shear'
              ? sample.shearForceN / 1000
              : responseKind === 'moment'
                ? sample.bendingMomentNm / 1000
                : sample.deflectionM * 1000;
          return Math.max(maximum, Math.abs(value));
        }, 0);
  const responseUnit =
    responseKind === 'shear' ? 'kN' : responseKind === 'moment' ? 'kN·m' : 'mm';
  const inspectionPosition = response
    ? Math.min(inspectionPositionM, response.input.spanM)
    : null;
  const inspection = response && inspectionPosition !== null
    ? inspectBeamResponse(response, inspectionPosition)
    : null;
  const movingLoad = useMemo(
    () =>
      response
        ? calculateMovingEnvelope(response.input, axles, movementStepM)
        : { envelope: null, errors: [] },
    [axles, movementStepM, response],
  );

  useEffect(() => {
    try {
      const serialized = window.localStorage.getItem(SCENARIOS_STORAGE_KEY);
      if (serialized) setSavedScenarios(parseSavedBeamScenarios(serialized));
    } catch (error) {
      setScenarioNotice(
        `Saved scenarios could not be loaded: ${
          error instanceof Error ? error.message : 'browser storage is unavailable.'
        }`,
      );
    }
  }, []);

  function updateField(field: keyof ScenarioFields, value: string): void {
    setFields((current) => ({ ...current, [field]: value }));
  }

  function updateAxle(index: number, field: keyof AxleFields, value: string): void {
    setAxles((current) =>
      current.map((axle, axleIndex) =>
        axleIndex === index ? { ...axle, [field]: value } : axle,
      ),
    );
  }

  function addAxle(): void {
    setAxles((current) => {
      if (current.length >= 8) return current;
      const lastOffset = Number(current[current.length - 1]?.offsetM ?? 0);
      return [
        ...current,
        { loadKN: '100', offsetM: String(Number.isFinite(lastOffset) ? lastOffset + 3 : 3) },
      ];
    });
  }

  function removeAxle(index: number): void {
    setAxles((current) => {
      const remaining = current.filter((_, axleIndex) => axleIndex !== index);
      if (remaining.length > 0) remaining[0] = { ...remaining[0], offsetM: '0' };
      return remaining;
    });
  }

  function persistScenarios(nextScenarios: SavedBeamScenario[]): void {
    try {
      window.localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(nextScenarios));
      setSavedScenarios(nextScenarios);
      setScenarioNotice(null);
    } catch (error) {
      setScenarioNotice(
        `Scenario changes were not saved: ${
          error instanceof Error ? error.message : 'browser storage is unavailable.'
        }`,
      );
    }
  }

  function saveScenario(): void {
    const name = scenarioName.trim();
    if (!name) {
      setScenarioNotice('Enter a name before saving this scenario.');
      return;
    }
    const scenario: SavedBeamScenario = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      savedAt: new Date().toISOString(),
      fields: { ...fields },
      baselineFields: { ...baselineFields },
      axles: axles.map((axle) => ({ ...axle })),
      movementStepM,
      deformationScale,
      model: 'Linear elastic, small-deflection, simply supported Euler-Bernoulli beam; moving axle response is quasi-static.',
      outputs: response
        ? {
            leftReactionN: response.leftReactionN,
            rightReactionN: response.rightReactionN,
            maximumAbsoluteDeflectionM: response.maximumAbsoluteDeflectionM,
            maximumAbsoluteMomentNm: response.maximumAbsoluteMomentNm,
          }
        : null,
      movingLoadOutputs: movingLoad.envelope
        ? {
            maximumAbsoluteMomentNm: movingLoad.envelope.maximumAbsoluteMomentNm,
            maximumAbsoluteMomentPositionM: movingLoad.envelope.maximumAbsoluteMomentPositionM,
            maximumAbsoluteDeflectionM: movingLoad.envelope.maximumAbsoluteDeflectionM,
            maximumAbsoluteDeflectionPositionM: movingLoad.envelope.maximumAbsoluteDeflectionPositionM,
            movementStepM: movingLoad.envelope.movementStepM,
          }
        : null,
    };
    persistScenarios([scenario, ...savedScenarios]);
  }

  function loadScenario(scenario: SavedBeamScenario): void {
    setFields({ ...scenario.fields });
    setBaselineFields({ ...scenario.baselineFields });
    setAxles(scenario.axles.map((axle) => ({ ...axle })));
    setMovementStepM(scenario.movementStepM);
    setDeformationScale(scenario.deformationScale);
    setScenarioName(scenario.name);
    setScenarioNotice(`Loaded “${scenario.name}”. The outputs are recalculated from its saved inputs.`);
  }

  function deleteScenario(scenarioId: string): void {
    persistScenarios(savedScenarios.filter((scenario) => scenario.id !== scenarioId));
  }

  function downloadReport(): void {
    if (!response || !baseline.response) return;
    const report = {
      reportType: 'BridgeWatch illustrative Euler-Bernoulli beam simulation',
      reportSchemaVersion: 2,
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
          'Ideal simple supports; downward point loads and full-span uniform load are static',
          'Point-load and uniform-load effects are superposed using closed-form Euler–Bernoulli solutions',
          'Moment maximum is found from shear-zero points and load discontinuities; deflection maximum is found by solving the analytical slope root',
        ],
        equations:
          'R_A = ΣP_i(L-a_i)/L + qL/2; R_B = ΣP_i a_i/L + qL/2; V(x)=R_A-qx-ΣP_i·H(x-a_i); M(x)=R_Ax-qx²/2-ΣP_i·max(0,x-a_i). Deflection is the superposition of closed-form simply-supported point-load and full-span UDL solutions.',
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
      movingLoadScenario: {
        model: 'Quasi-static axle sweep; no vehicle dynamics or impact amplification',
        axleConfiguration: axles.map((axle, index) => ({
          axleNumber: index + 1,
          loadKN: Number(axle.loadKN),
          offsetBehindLeadingAxleM: index === 0 ? 0 : Number(axle.offsetM),
        })),
        movementStepM: Number(movementStepM),
        result: movingLoad.envelope,
        errors: movingLoad.errors,
      },
      safetyNotice:
        'Educational and engineering research model only. Moving loads are quasi-static and do not include vehicle dynamics, impact, fatigue, or calibrated bridge properties. Not a calibrated bridge digital twin, inspection, safety verdict, or design certification.',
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
            <h2>Bridge analysis workspace</h2>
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
              <div className="eyebrow">SCENARIO RESPONSE VISUALIZATION</div>
              <h2 id="beam-scene-title">Interactive structural response</h2>
            </div>
            <button
              type="button"
              className="map-control-button"
              onClick={() => setResetToken((token) => token + 1)}
            >
              Reset camera
            </button>
          </div>
          <div className="beam-visualization-controls">
            <label>
              View
              <select
                value={viewMode}
                onChange={(event) => {
                  if (isBeamViewMode(event.target.value)) setViewMode(event.target.value);
                }}
              >
                <option value="perspective">3D perspective</option>
                <option value="side">Side elevation</option>
                <option value="undeformed">Undeformed reference</option>
                <option value="deformed">Deformed shape</option>
                <option value="response">Response intensity</option>
              </select>
            </label>
            <label>
              Response field
              <select
                value={responseKind}
                onChange={(event) => {
                  if (isBeamResponseKind(event.target.value)) setResponseKind(event.target.value);
                }}
                disabled={viewMode !== 'response'}
              >
                <option value="shear">Shear force</option>
                <option value="moment">Bending moment</option>
                <option value="deflection">Vertical deflection</option>
              </select>
            </label>
            <label className="beam-visibility-toggle">
              <input type="checkbox" checked={showLoads} onChange={(event) => setShowLoads(event.target.checked)} />
              Loads
            </label>
            <label className="beam-visibility-toggle">
              <input type="checkbox" checked={showSupports} onChange={(event) => setShowSupports(event.target.checked)} />
              Supports
            </label>
          </div>
          <Suspense fallback={<div className="beam-scene-frame beam-scene-loading" role="status">Loading interactive 3D model…</div>}>
            <BeamScene3D
              response={response}
              deformationScale={deformationScale}
              resetToken={resetToken}
              mode={viewMode}
              responseKind={responseKind}
              inspectionPositionM={inspectionPosition}
              showLoads={showLoads}
              showSupports={showSupports}
            />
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
            <span>Drag to orbit · scroll to zoom · the dashed line is the undeformed reference.</span>
          </div>
          <p className="beam-exaggeration-note">
            Vertical displacement is visually multiplied by {deformationScale}×. The displayed
            shape is a magnified representation of the calculated static deflection; it is not
            to scale. Response colors are relative to the selected response field in this scenario,
            not damage or capacity indicators.
          </p>
          {viewMode === 'response' && (
            <div className="beam-response-scale" aria-label={`Response intensity from 0 to ${responseMaximum.toFixed(2)} ${responseUnit}`}>
              <span>0</span>
              <div aria-hidden="true" />
              <span>{responseMaximum.toFixed(2)} {responseUnit}</span>
            </div>
          )}
          <div className="beam-inspection-controls">
            <label htmlFor="beam-inspection-position">
              Inspect span position: <strong>{inspectionPosition?.toFixed(2) ?? '—'} m</strong>
            </label>
            <input
              id="beam-inspection-position"
              type="range"
              min="0"
              max={Math.max(spanM, 0.01)}
              step={Math.max(spanM / 500, 0.01)}
              value={inspectionPosition ?? 0}
              disabled={!response}
              onChange={(event) => setInspectionPositionM(Number(event.target.value))}
            />
            {inspection && (
              <div className="beam-inspection-results" aria-live="polite">
                <strong>
                  {inspection.atSupport
                    ? inspection.positionM === 0 ? 'Left support' : 'Right support'
                    : inspection.pointLoadN > 0
                      ? `At point load · ${formatKilonewtons(inspection.pointLoadN)}`
                      : 'Interior section'}
                </strong>
                <span>Shear: {formatKilonewtons(inspection.shearForceN)}</span>
                {inspection.shearBeforeN !== null && inspection.shearAfterN !== null && (
                  <span>
                    Shear jump: {formatKilonewtons(inspection.shearBeforeN)} before ·{' '}
                    {formatKilonewtons(inspection.shearAfterN)} after
                  </span>
                )}
                <span>Bending moment: {formatKilonewtonMetres(inspection.bendingMomentNm)}</span>
                <span>Deflection: {formatMillimetres(inspection.deflectionM)}</span>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="panel moving-load-panel" aria-labelledby="moving-load-title">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">QUASI-STATIC VEHICLE LOAD CASE</div>
            <h2 id="moving-load-title">Moving axle envelope</h2>
          </div>
          <span className="beam-illustrative-badge">NO DYNAMIC AMPLIFICATION</span>
        </div>
        <p>
          Sweep a user-defined axle group across the span and calculate the maximum absolute
          moment and downward deflection at each sampled position. This is a static linear
          superposition, not a moving-vehicle or vehicle–bridge interaction simulation.
        </p>
        <div className="moving-load-controls">
          <div className="moving-axle-list">
            {axles.map((axle, index) => (
              <div className="moving-axle-row" key={`axle-${index}`}>
                <strong>Axle {index + 1}{index === 0 ? ' · leading' : ''}</strong>
                <label>
                  Load
                  <span>
                    <input
                      type="number"
                      min="0.001"
                      step="1"
                      value={axle.loadKN}
                      onChange={(event) => updateAxle(index, 'loadKN', event.target.value)}
                      aria-label={`Axle ${index + 1} load in kilonewtons`}
                    />
                    <small>kN</small>
                  </span>
                </label>
                <label>
                  Offset behind leading axle
                  <span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={index === 0 ? '0' : axle.offsetM}
                      disabled={index === 0}
                      onChange={(event) => updateAxle(index, 'offsetM', event.target.value)}
                      aria-label={`Axle ${index + 1} offset in metres`}
                    />
                    <small>m</small>
                  </span>
                </label>
                {axles.length > 1 && (
                  <button
                    type="button"
                    className="map-control-button"
                    onClick={() => removeAxle(index)}
                    aria-label={`Remove axle ${index + 1}`}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="moving-load-actions">
            <button type="button" className="map-control-button" onClick={addAxle} disabled={axles.length >= 8}>
              Add axle
            </button>
            <label>
              Vehicle movement step
              <span>
                <input
                  type="number"
                  min="0.025"
                  max={Math.max(0.025, Number(fields.spanM) || 0.025)}
                  step="0.025"
                  value={movementStepM}
                  onChange={(event) => setMovementStepM(event.target.value)}
                />
                <small>m</small>
              </span>
            </label>
          </div>
        </div>
        {calculated.errors.length > 0 ? (
          <p className="beam-validation-errors" role="status">
            Correct the beam parameters above before calculating the moving-load envelope.
          </p>
        ) : movingLoad.errors.length > 0 ? (
          <div className="beam-validation-errors" role="alert">
            <strong>Moving-load calculation paused.</strong>
            <ul>{movingLoad.errors.map((error) => <li key={error}>{error}</li>)}</ul>
          </div>
        ) : movingLoad.envelope ? (
          <>
            <div className="moving-load-results">
              <article className="metric-card">
                <span>Peak moving-load moment envelope</span>
                <strong>{formatKilonewtonMetres(movingLoad.envelope.maximumAbsoluteMomentNm)}</strong>
                <small>at x = {movingLoad.envelope.maximumAbsoluteMomentPositionM.toFixed(2)} m</small>
              </article>
              <article className="metric-card">
                <span>Peak moving-load deflection envelope</span>
                <strong>{formatMillimetres(movingLoad.envelope.maximumAbsoluteDeflectionM)}</strong>
                <small>at x = {movingLoad.envelope.maximumAbsoluteDeflectionPositionM.toFixed(2)} m</small>
              </article>
            </div>
            <div className="moving-envelope-charts">
              <MovingEnvelopeDiagram envelope={movingLoad.envelope} kind="moment" />
              <MovingEnvelopeDiagram envelope={movingLoad.envelope} kind="deflection" />
            </div>
            <p className="beam-reproducibility-note">
              Envelope spatial spacing: {(
                movingLoad.envelope.samples.length > 1
                  ? spanM / (movingLoad.envelope.samples.length - 1)
                  : 0
              ).toFixed(3)} m · Vehicle sweep step: {movingLoad.envelope.movementStepM} m.
              Refine the movement step to check convergence before interpreting a result.
            </p>
          </>
        ) : null}
      </section>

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
              <BeamDiagram response={response} kind="shear" inspectionPositionM={inspectionPosition} />
              <BeamDiagram response={response} kind="moment" inspectionPositionM={inspectionPosition} />
              <BeamDiagram response={response} kind="deflection" inspectionPositionM={inspectionPosition} />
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
        <div className="beam-scenario-library">
          <label>
            Scenario name
            <input
              type="text"
              maxLength={80}
              value={scenarioName}
              onChange={(event) => setScenarioName(event.target.value)}
              placeholder="e.g. Baseline axle case"
            />
          </label>
          <button type="button" className="map-control-button" onClick={saveScenario}>
            Save inputs and calculated outputs locally
          </button>
          <p>Scenarios stay in this browser only; they are not uploaded or linked to bridge condition.</p>
        </div>
        {scenarioNotice && <p className="beam-scenario-notice" role="status">{scenarioNotice}</p>}
        {savedScenarios.length > 0 && (
          <ul className="beam-saved-scenario-list" aria-label="Saved beam scenarios">
            {savedScenarios.map((scenario) => (
              <li key={scenario.id}>
                <div>
                  <strong>{scenario.name}</strong>
                  <small>{new Date(scenario.savedAt).toLocaleString()} · {scenario.model}</small>
                  {scenario.outputs ? (
                    <small>
                      Saved maximum moment {formatKilonewtonMetres(scenario.outputs.maximumAbsoluteMomentNm)} ·
                      deflection {formatMillimetres(scenario.outputs.maximumAbsoluteDeflectionM)}
                    </small>
                  ) : (
                    <small>No calculated output was available when saved.</small>
                  )}
                  {scenario.movingLoadOutputs && (
                    <small>
                      Moving envelope · {formatKilonewtonMetres(scenario.movingLoadOutputs.maximumAbsoluteMomentNm)} max moment ·
                      {formatMillimetres(scenario.movingLoadOutputs.maximumAbsoluteDeflectionM)} max deflection ·
                      {scenario.movingLoadOutputs.movementStepM} m sweep step
                    </small>
                  )}
                </div>
                <div>
                  <button type="button" className="map-control-button" onClick={() => loadScenario(scenario)}>
                    Load
                  </button>
                  <button type="button" className="map-control-button" onClick={() => deleteScenario(scenario.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {!response || !baseline.response ? (
          <p className="beam-validation-errors" role="status">
            Valid active and baseline parameters are required to compare or export a report.
          </p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="beam-comparison-table" aria-label="Beam scenario comparison">
                <thead>
                  <tr>
                    <th scope="col">Response</th>
                    <th scope="col">Baseline</th>
                    <th scope="col">Active</th>
                    <th scope="col">Absolute change</th>
                    <th scope="col">Relative change</th>
                  </tr>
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
          <li>One or more downward point loads and a downward full-span uniform load are static and superposed.</li>
          <li>Response curves are sampled for display. Maximum moment is evaluated at load discontinuities and zero-shear locations; maximum deflection is found from the analytical slope root.</li>
          <li>The moving axle envelope is quasi-static, uses a configurable vehicle-position step and a 200-interval spatial grid, and has no dynamic amplification, impact, or fatigue model.</li>
          <li>The 3D beam is illustrative and not calibrated to the selected SRN bridge; its visual vertical displacement is exaggerated by the disclosed scale.</li>
          <li>This research/educational tool is not an inspection, professional structural assessment, safety verdict or design certification.</li>
        </ul>
        <p>
          Selected source record: {selectedRecord.provenance.sourceName} ({selectedRecord.provenance.license});
          the model inputs are user-supplied illustrative values, not verified bridge properties.
        </p>
      </section>

      <AssistantPanel
        mode="simulation"
        evidence={simulationEvidence(response ?? undefined, movingLoad.envelope)}
        title="Ask about this illustrative model"
      />
    </div>
  );
}

function MovingEnvelopeDiagram({
  envelope,
  kind,
}: {
  envelope: MovingLoadEnvelope;
  kind: 'moment' | 'deflection';
}) {
  const isMoment = kind === 'moment';
  const title = isMoment ? 'Absolute moment envelope' : 'Downward deflection envelope';
  const unit = isMoment ? 'kN·m' : 'mm';
  const color = isMoment ? '#f5b84b' : '#a78bfa';
  const values = envelope.samples.map((sample) =>
    isMoment
      ? sample.maximumAbsoluteMomentNm / 1000
      : sample.maximumAbsoluteDeflectionM * 1000,
  );
  const maximum = Math.max(...values);
  const left = 44;
  const right = 676;
  const bottom = 164;
  const points = values.map((value, index) => {
    const x = left + (index / Math.max(1, values.length - 1)) * (right - left);
    const y = bottom - (maximum === 0 ? 0 : (value / maximum) * 112);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point}`).join(' ');

  return (
    <figure className="beam-diagram-card moving-envelope-card">
      <figcaption>
        <strong>{title}</strong>
        <span>{unit}</span>
      </figcaption>
      <svg viewBox="0 0 720 200" role="img" aria-label={`${title} by span position`}>
        <line x1={left} y1={bottom} x2={right} y2={bottom} className="beam-diagram-zero" />
        <path d={path} fill="none" stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <text x={left} y="28" className="beam-diagram-label">
          {maximum.toFixed(2)} {unit}
        </text>
        <text x={left} y="188" className="beam-diagram-label">0 m</text>
        <text x={right} y="188" textAnchor="end" className="beam-diagram-label">
          {envelope.samples[envelope.samples.length - 1]?.xM.toFixed(1) ?? '0'} m
        </text>
        <text x="360" y="188" textAnchor="middle" className="beam-diagram-label">
          Span position
        </text>
      </svg>
    </figure>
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
  const percentageChange = baseline === 0 ? null : (change / Math.abs(baseline)) * 100;
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{baseline.toFixed(3)} {unit}</td>
      <td>{active.toFixed(3)} {unit}</td>
      <td>{change >= 0 ? '+' : ''}{change.toFixed(3)} {unit}</td>
      <td>
        {percentageChange === null
          ? '— (zero baseline)'
          : `${percentageChange >= 0 ? '+' : ''}${percentageChange.toFixed(1)}%`}
      </td>
    </tr>
  );
}
