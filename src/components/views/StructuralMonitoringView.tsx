import React from 'react';
import BridgeSchematic from '../engineering/BridgeSchematic';
import SignalTrace from '../engineering/SignalTrace';
import { analyzePersistence } from '../../engineering/persistence';
import { analyzeCrossSensorEvidence } from '../../engineering/correlation';
import { components, sensors } from '../../engineering/sensorConfig';
import type { SensorMetadata } from '../../engineering/sensorConfig';
import type {
  Scenario,
  Severity,
  SensorAnalysis,
  ComponentAssessment,
  Measurement,
} from '../../engineering/types';
import AssistantPanel from '../assistant/AssistantPanel';
import { monitoringEvidence } from '../../ai/evidence';
import { createSyntheticTelemetryCsv } from '../../engineering/export';

interface StructuralMonitoringViewProps {
  scenario: Scenario;
  onScenarioChange: (scenario: Scenario) => void;
  measurements: Measurement[];
  analyses: SensorAnalysis[];
  assessments: ComponentAssessment[];
  selectedSensor: SensorMetadata;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
  onSelectSensor: (sensorId: string) => void;
}

const scenarios: { value: Scenario; label: string }[] = [
  { value: 'normal', label: 'Normal operation' },
  { value: 'heavy-traffic', label: 'Heavy traffic' },
  { value: 'increased-vibration', label: 'Increased vibration' },
  { value: 'temperature-change', label: 'Temperature change' },
  { value: 'structural-anomaly', label: 'Structural anomaly' },
  { value: 'sensor-failure', label: 'Sensor failure' }
];

const severityLabel: Record<Severity, string> = {
  normal: 'NORMAL',
  watch: 'WATCH',
  elevated: 'ELEVATED',
  high: 'HIGH PRIORITY'
};

export default function StructuralMonitoringView({
  scenario,
  onScenarioChange,
  measurements,
  analyses,
  assessments,
  selectedSensor,
  selectedComponentId,
  onSelectComponent,
  onSelectSensor
}: StructuralMonitoringViewProps) {
  const highest = assessments[0];
  const activeAnomalies = analyses.filter((a) => a.severity !== 'normal');

  const selectedAnalysis = analyses.find((a) => a.sensorId === selectedSensor.id);

  const selectedMeasurements = measurements.filter(
    (m) => m.sensorId === selectedSensor.id
  );
  const latestSelectedMeasurement =
    selectedMeasurements[selectedMeasurements.length - 1];

  const selectedPersistence = analyzePersistence(
    selectedMeasurements,
    selectedSensor,
    { minimumSeverity: 'watch', requiredConsecutivePoints: 3 }
  );

  const selectedComponent = components.find((c) => c.id === selectedComponentId);
  const selectedComponentSensors = sensors.filter(
    (s) => s.componentId === selectedComponentId
  );
  const selectedComponentAssessment = assessments.find(
    (a) => a.componentId === selectedComponentId
  );
  const selectedComponentAnomalies =
    selectedComponentAssessment?.sensorAnalyses.filter(
      (a) => a.severity !== 'normal'
    ) ?? [];

  const selectedCrossSensorEvidence = analyzeCrossSensorEvidence(
    analyses,
    selectedComponentId
  );
  const crossSensorEvidenceAvailable = selectedCrossSensorEvidence.available;

  function downloadTelemetryCsv(): void {
    const blob = new Blob([createSyntheticTelemetryCsv(measurements, scenario)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bridgewatch-synthetic-telemetry-${scenario}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      anchor.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return (
    <div className="structural-monitoring-view">
      <section className="control-panel">
        <label htmlFor="sm-scenario">Simulation scenario</label>
        <select
          id="sm-scenario"
          value={scenario}
          onChange={(event) => onScenarioChange(event.target.value as Scenario)}
        >
          {scenarios.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <span className="hint">
          100 deterministic measurements per synthetic channel · seed 7
        </span>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <span>Configured channels</span>
          <strong>{sensors.length} synthetic</strong>
        </article>

        <article className="metric-card">
          <span>Active deviations</span>
          <strong>{activeAnomalies.length}</strong>
        </article>

        <article className="metric-card">
          <span>Highest priority component</span>
          <strong>{highest?.componentId ?? 'N/A'}</strong>
        </article>

        <article className="metric-card">
          <span>Top deviation score</span>
          <strong>{highest?.score.toFixed(2) ?? 'N/A'}</strong>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel bridge-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">STRUCTURAL MODEL</div>
              <h2>Bridge workspace</h2>
            </div>
            <span className="small-tag">Interactive model</span>
          </div>

          <BridgeSchematic
            highestComponentId={highest?.componentId ?? ''}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />

          <div className="diagram-caption">
            <span>Click any structural component or pier to inspect associated telemetry</span>
          </div>
        </article>

        <article className="panel component-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">COMPONENT ASSESSMENT</div>
              <h2>{selectedComponent?.name ?? selectedComponentId}</h2>
            </div>
            <span className="small-tag">
              {selectedComponent?.type ?? 'component'}
            </span>
          </div>

          {selectedComponentAssessment ? (
            <>
              <div className="component-status">
                <div>
                  <span className="component-status-label">
                    Current assessment
                  </span>
                  <strong
                    className={`severity-text severity-${selectedComponentAssessment.severity}`}
                  >
                    {severityLabel[selectedComponentAssessment.severity]}
                  </strong>
                </div>

                <div className="component-score">
                  <span>Component score</span>
                  <strong>{selectedComponentAssessment.score.toFixed(2)}</strong>
                </div>
              </div>

              <div className="evidence-summary">
                <div>
                  <span>Associated channels</span>
                  <strong>{selectedComponentSensors.length}</strong>
                </div>

                <div>
                  <span>Flagged channels</span>
                  <strong>{selectedComponentAnomalies.length}</strong>
                </div>

                <div>
                  <span>Worst channel severity</span>
                  <strong>
                    {severityLabel[selectedComponentAssessment.severity]}
                  </strong>
                </div>
              </div>

              <div className="cross-sensor-panel">
                <div className="cross-sensor-heading">
                  <div>
                    <div className="eyebrow">CROSS-SENSOR CORROBORATION</div>
                    <h3>
                      {!crossSensorEvidenceAvailable
                        ? 'Channel data unavailable'
                        : selectedCrossSensorEvidence.corroborated
                          ? 'Corroborating channel evidence'
                          : 'No corroboration established'}
                    </h3>
                  </div>

                  <span
                    className={
                      !crossSensorEvidenceAvailable
                        ? 'cross-sensor-status unavailable'
                        : selectedCrossSensorEvidence.corroborated
                          ? 'cross-sensor-status corroborated'
                          : 'cross-sensor-status single-channel'
                    }
                  >
                    {!crossSensorEvidenceAvailable
                      ? 'UNAVAILABLE'
                      : selectedCrossSensorEvidence.corroborated
                        ? 'CORROBORATED'
                        : 'NOT CORROBORATED'}
                  </span>
                </div>

                <div className="cross-sensor-grid">
                  <div>
                    <span>Channels evaluated</span>
                    <strong>{selectedCrossSensorEvidence.sensorCount}</strong>
                  </div>

                  <div>
                    <span>Channels with deviations</span>
                    <strong>{selectedCrossSensorEvidence.abnormalSensorCount}</strong>
                  </div>

                  <div>
                    <span>Strongest severity</span>
                    <strong>{selectedCrossSensorEvidence.strongestSeverity}</strong>
                  </div>

                  <div>
                    <span>Average |z|</span>
                    <strong>
                      {selectedCrossSensorEvidence.averageAbsoluteZScore.toFixed(2)}
                    </strong>
                  </div>
                </div>

                <p className="cross-sensor-explanation">
                  {!crossSensorEvidenceAvailable
                    ? 'No synthetic channel analyses are available for this component. Its condition cannot be inferred from missing data.'
                    : selectedCrossSensorEvidence.corroborated
                      ? 'Multiple sensor channels associated with this component show deviations. In this simulation, corroboration requires ≥ 2 abnormal channels, but this alone does not establish structural damage.'
                      : 'Available channel evidence does not meet the criteria for corroboration across multiple abnormal channels.'}
                </p>
              </div>

              <div className="component-sensors">
                <div className="eyebrow">CHANNEL TELEMETRY</div>

                <div className="sensor-evidence-list" role="list">
                  {selectedComponentSensors.map((sensor) => {
                    const analysis = analyses.find((item) => item.sensorId === sensor.id);
                    if (!analysis) return null;
                    const isSelected = sensor.id === selectedSensor.id;

                    return (
                      <button
                        type="button"
                        key={sensor.id}
                        className={
                          isSelected
                            ? 'sensor-evidence selected'
                            : 'sensor-evidence'
                        }
                        aria-pressed={isSelected}
                        onClick={() => onSelectSensor(sensor.id)}
                      >
                        <span>
                          <strong>{sensor.id}</strong>
                          <small>
                            {sensor.type} · {sensor.unit}
                          </small>
                        </span>

                        <span className="sensor-evidence-result">
                          <strong>{analysis.zScore.toFixed(2)}σ</strong>
                          <small className={`severity-text severity-${analysis.severity}`}>
                            {severityLabel[analysis.severity]}
                          </small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="assessment-reason">
                <div className="eyebrow">CURRENT OBSERVATIONS</div>
                {selectedComponentAnomalies.length === 0 ? (
                  <p>
                    No associated synthetic channel is currently outside the configured watch threshold.
                  </p>
                ) : (
                  <p>
                    {selectedComponentAnomalies.length} associated synthetic channel(s) currently show
                    deviations from their baseline model. Select a channel to inspect its signal trace.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="signal-empty">
              No channel assessment is available for this component.
            </div>
          )}
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">DECISION MODEL</div>
            <h2>Inspection priority</h2>
          </div>
        </div>

        <div className="assessment-list">
          {assessments.map((assessment) => (
            <div className="assessment-row" key={assessment.componentId}>
              <div>
                <strong>{assessment.componentId}</strong>
                <span>{assessment.sensorAnalyses.length} channel(s)</span>
              </div>

              <div className="assessment-right">
                <span className={`severity-text severity-${assessment.severity}`}>
                  {severityLabel[assessment.severity]}
                </span>
                <strong>{assessment.score.toFixed(2)}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">CHANNEL ANALYSIS</div>
            <h2>Latest simulated telemetry</h2>
          </div>
          <div className="beam-scenario-actions">
            <span className="small-tag">Z-score model</span>
            <button type="button" className="map-control-button" onClick={downloadTelemetryCsv}>
              Download synthetic CSV
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table aria-label="Latest simulated channel telemetry">
            <thead>
              <tr>
                <th scope="col">Channel</th>
                <th scope="col">Component</th>
                <th scope="col">Latest value</th>
                <th scope="col">Z-score</th>
                <th scope="col">Status</th>
                <th scope="col">Data mode</th>
                <th scope="col">Installation</th>
                <th scope="col">Bridge association</th>
                <th scope="col">Reason</th>
              </tr>
            </thead>

            <tbody>
              {analyses.map((analysis) => {
                const sensor = sensors.find((item) => item.id === analysis.sensorId);
                if (!sensor) return null;
                const isSelected = sensor.id === selectedSensor.id;

                return (
                  <tr
                    key={analysis.sensorId}
                    className={isSelected ? 'selected-row' : ''}
                    aria-selected={isSelected}
                  >
                    <td>
                      <button
                        type="button"
                        className="table-channel-btn"
                        onClick={() => onSelectSensor(sensor.id)}
                        aria-label={`Select channel ${analysis.sensorId}`}
                      >
                        <strong>{analysis.sensorId}</strong>
                      </button>
                    </td>
                    <td>{analysis.componentId}</td>
                    <td>
                      {analysis.latestValue.toFixed(2)} {sensor.unit}
                    </td>
                    <td>{analysis.zScore.toFixed(2)}</td>
                    <td>
                      <span className={`severity-text severity-${analysis.severity}`}>
                        {severityLabel[analysis.severity]}
                      </span>
                    </td>
                    <td>{sensor.dataMode}</td>
                    <td>{sensor.installationStatus}</td>
                    <td>{sensor.associatedBridgeSourceId ?? 'None'}</td>
                    <td>{analysis.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">SIGNAL INVESTIGATION</div>
            <h2>{selectedSensor.id}</h2>
          </div>
          <span className="small-tag">Selected channel</span>
        </div>

        <div className="metrics-grid">
          <article className="metric-card">
            <span>Channel type</span>
            <strong>{selectedSensor.type}</strong>
          </article>

          <article className="metric-card">
            <span>Component</span>
            <strong>{selectedSensor.componentId}</strong>
          </article>

          <article className="metric-card">
            <span>Unit</span>
            <strong>{selectedSensor.unit}</strong>
          </article>

          <article className="metric-card">
            <span>Samples</span>
            <strong>{selectedMeasurements.length}</strong>
          </article>
          <article className="metric-card">
            <span>Data mode</span>
            <strong>{selectedSensor.dataMode}</strong>
          </article>
          <article className="metric-card">
            <span>Installation</span>
            <strong>{selectedSensor.installationStatus}</strong>
          </article>
          <article className="metric-card">
            <span>Latest observation</span>
            <strong>
              {latestSelectedMeasurement
                ? `Step ${latestSelectedMeasurement.timestamp}`
                : 'Unavailable'}
            </strong>
            <small>Simulation step; wall-clock freshness unavailable</small>
          </article>
        </div>

        <div className="persistence-panel">
          <div className="persistence-heading">
            <div>
              <div className="eyebrow">TEMPORAL EVIDENCE</div>
              <h3>Persistence analysis</h3>
            </div>

            <span
              className={
                selectedPersistence.persistent
                  ? 'persistence-status persistent'
                  : 'persistence-status isolated'
              }
            >
              {selectedPersistence.persistent ? 'PERSISTENT' : 'NOT PERSISTENT'}
            </span>
          </div>

          <div className="persistence-grid">
            <div>
              <span>Flagged observations</span>
              <strong>{selectedPersistence.qualifyingMeasurements}</strong>
            </div>

            <div>
              <span>Longest abnormal run</span>
              <strong>{selectedPersistence.longestRun}</strong>
            </div>

            <div>
              <span>Current abnormal run</span>
              <strong>{selectedPersistence.currentRun}</strong>
            </div>

            <div>
              <span>Required run</span>
              <strong>3</strong>
            </div>
          </div>

          <p className="persistence-explanation">
            A measurement is considered qualifying when its z-score reaches the configured watch
            threshold. Persistence requires at least three consecutive qualifying observations.
          </p>
        </div>

        <SignalTrace
          measurements={selectedMeasurements}
          sensor={selectedSensor}
        />

        <div className="table-wrap">
          <table aria-label="Selected channel baseline comparison">
            <thead>
              <tr>
                <th scope="col">Baseline mean</th>
                <th scope="col">Baseline std dev</th>
                <th scope="col">Latest value</th>
                <th scope="col">Z-score</th>
                <th scope="col">Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>
                  {selectedSensor.baselineMean.toFixed(2)} {selectedSensor.unit}
                </td>
                <td>
                  {selectedSensor.baselineStd.toFixed(2)} {selectedSensor.unit}
                </td>
                <td>
                  {selectedAnalysis?.latestValue.toFixed(2) ?? 'N/A'} {selectedSensor.unit}
                </td>
                <td>{selectedAnalysis?.zScore.toFixed(2) ?? 'N/A'}</td>
                <td>
                  {selectedAnalysis && (
                    <span className={`severity-text severity-${selectedAnalysis.severity}`}>
                      {severityLabel[selectedAnalysis.severity]}
                    </span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel monitoring-provenance">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">DATA CLASSIFICATION</div>
            <h2>Virtual channel provenance</h2>
          </div>
          <span className="small-tag">Not installed</span>
        </div>
        <p>
          {selectedSensor.id} is generated by the deterministic synthetic model. It has no
          physical installation and is not associated with an SRN bridge record. Its values are
          research examples, not field measurements.
        </p>
      </section>

      <AssistantPanel
        mode="monitoring"
        evidence={monitoringEvidence(selectedSensor, selectedAnalysis, selectedMeasurements)}
        title="Ask about this synthetic channel"
      />
    </div>
  );
}
