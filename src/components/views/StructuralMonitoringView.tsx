import React from 'react';
import BridgeSchematic from '../engineering/BridgeSchematic';
import SignalTrace from '../engineering/SignalTrace';
import { analyzePersistence } from '../../engineering/persistence';
import { analyzeCrossSensorEvidence } from '../../engineering/correlation';
import { components, sensors } from '../../engineering/sensorConfig';
import type {
  Scenario,
  Severity,
  SensorAnalysis,
  ComponentAssessment,
  Measurement,
  SensorConfig
} from '../../engineering/types';

interface StructuralMonitoringViewProps {
  scenario: Scenario;
  onScenarioChange: (scenario: Scenario) => void;
  measurements: Measurement[];
  analyses: SensorAnalysis[];
  assessments: ComponentAssessment[];
  selectedSensor: SensorConfig;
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
          100 deterministic measurements per sensor · seed 7
        </span>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <span>Sensors online</span>
          <strong>
            {sensors.length} / {sensors.length}
          </strong>
        </article>

        <article className="metric-card">
          <span>Active anomalies</span>
          <strong>{activeAnomalies.length}</strong>
        </article>

        <article className="metric-card">
          <span>Highest priority</span>
          <strong>{highest?.componentId ?? 'N/A'}</strong>
        </article>

        <article className="metric-card">
          <span>Top score</span>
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
            <span className="small-tag">Interactive</span>
          </div>

          <BridgeSchematic
            highestComponentId={highest?.componentId ?? ''}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />

          <div className="diagram-caption">
            <span>Click a structural pier to inspect its evidence</span>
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
                  <span>Connected sensors</span>
                  <strong>{selectedComponentSensors.length}</strong>
                </div>

                <div>
                  <span>Flagged sensors</span>
                  <strong>{selectedComponentAnomalies.length}</strong>
                </div>

                <div>
                  <span>Highest sensor severity</span>
                  <strong>
                    {severityLabel[selectedComponentAssessment.severity]}
                  </strong>
                </div>
              </div>

              <div className="cross-sensor-panel">
                <div className="cross-sensor-heading">
                  <div>
                    <div className="eyebrow">CROSS-SENSOR EVIDENCE</div>
                    <h3>
                      {!crossSensorEvidenceAvailable
                        ? 'Sensor evidence unavailable'
                        : selectedCrossSensorEvidence.corroborated
                          ? 'Corroborating sensor evidence'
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
                    <span>Sensors monitored</span>
                    <strong>{selectedCrossSensorEvidence.sensorCount}</strong>
                  </div>

                  <div>
                    <span>Abnormal channels</span>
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
                    ? 'No sensor analyses are available for this component. Its condition cannot be inferred from missing evidence.'
                    : selectedCrossSensorEvidence.corroborated
                      ? 'Multiple sensor channels associated with this component show abnormal behavior. This provides corroborating evidence, but does not by itself establish structural damage or unsafe conditions.'
                      : 'Available sensor evidence does not meet the rule for corroboration across multiple abnormal channels.'}
                </p>
              </div>

              <div className="component-sensors">
                <div className="eyebrow">SENSOR EVIDENCE</div>

                <div className="sensor-evidence-list">
                  {selectedComponentSensors.map((sensor) => {
                    const analysis = analyses.find((item) => item.sensorId === sensor.id);
                    if (!analysis) return null;

                    return (
                      <button
                        type="button"
                        key={sensor.id}
                        className={
                          sensor.id === selectedSensor.id
                            ? 'sensor-evidence selected'
                            : 'sensor-evidence'
                        }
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
                <div className="eyebrow">CURRENT EVIDENCE</div>
                {selectedComponentAnomalies.length === 0 ? (
                  <p>
                    No connected sensor is currently outside the configured watch threshold.
                  </p>
                ) : (
                  <p>
                    {selectedComponentAnomalies.length} connected sensor(s) currently show
                    deviations from their configured baselines. Select a sensor to inspect its signal trace.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="signal-empty">
              No sensor assessment is available for this component.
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
                <span>{assessment.sensorAnalyses.length} sensor(s)</span>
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
            <div className="eyebrow">SENSOR ANALYSIS</div>
            <h2>Latest simulated measurements</h2>
          </div>
          <span className="small-tag">Z-score model</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sensor</th>
                <th>Component</th>
                <th>Latest value</th>
                <th>Z-score</th>
                <th>Status</th>
                <th>Reason</th>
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
                    onClick={() => onSelectSensor(sensor.id)}
                    className={isSelected ? 'selected-row' : ''}
                    aria-selected={isSelected}
                  >
                    <td>{analysis.sensorId}</td>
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
          <span className="small-tag">Selected sensor</span>
        </div>

        <div className="metrics-grid">
          <article className="metric-card">
            <span>Sensor type</span>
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
          <table>
            <thead>
              <tr>
                <th>Baseline mean</th>
                <th>Baseline std dev</th>
                <th>Latest value</th>
                <th>Z-score</th>
                <th>Status</th>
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
    </div>
  );
}
