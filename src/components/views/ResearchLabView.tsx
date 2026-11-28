import React from 'react';
import EnvironmentalAnalysis from '../engineering/EnvironmentalAnalysis';

const experimentsList = [
  {
    id: 'EXP-01',
    title: 'Normal Operation & Baseline Stability',
    focus: 'Calibrated mean, sample standard deviation, and false alarm rate under normal conditions (seed 7).',
    testFile: 'src/tests/experiments.test.ts'
  },
  {
    id: 'EXP-02',
    title: 'Structural Anomaly Injection',
    focus: 'Detection rate and maximum absolute Z-score on Pier 02 under injected defect scenarios.',
    testFile: 'src/tests/experiments.test.ts'
  },
  {
    id: 'EXP-03',
    title: 'Anomaly Robustness Across Strengths',
    focus: 'Evaluation across small (0.5×), medium (1.0×), and strong (1.5×) anomaly magnitudes over multiple seeds.',
    testFile: 'src/tests/experiments.test.ts'
  },
  {
    id: 'EXP-04',
    title: 'Temporal Persistence Windows',
    focus: 'Impact of consecutive qualifying run requirements (1, 2, 3, 5 steps) on false alarm suppression.',
    testFile: 'src/tests/experiments.test.ts'
  },
  {
    id: 'EXP-05',
    title: 'False Positive vs. Detection Delay Trade-off',
    focus: 'Quantitative measurement of detection delay vs. false positive rate across 3 thresholds and 4 persistence windows.',
    testFile: 'src/tests/experiments.test.ts'
  },
  {
    id: 'EXP-06',
    title: 'Temporal Anomaly Patterns',
    focus: 'Empirical comparison of progressive ramps, sudden-persistent shifts, intermittent bursts, and transient pulses.',
    testFile: 'src/tests/experiments.test.ts'
  },
  {
    id: 'EXP-07',
    title: 'Environmental Compensation & Coefficient Mismatch',
    focus: 'OLS regression temperature compensation and sensitivity analysis under matched vs. mismatched coefficients.',
    testFile: 'src/tests/environment.test.ts & docs/EXP-07.md'
  }
];

export default function ResearchLabView() {
  return (
    <div className="research-lab-view">
      <section className="panel research-overview-panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">SCIENTIFIC METHODOLOGY & BENCHMARKS</div>
            <h2>SHM Research Laboratory</h2>
          </div>
          <span className="small-tag">7 Empirical Experiments</span>
        </div>

        <p className="research-intro">
          The BridgeWatch research suite validates anomaly detection, persistence filtering, and
          environmental compensation algorithms against deterministic synthetic signal benchmarks.
          All experiments are fully reproducible using the automated Vitest test suite.
        </p>

        <div className="experiments-directory-grid">
          {experimentsList.map((exp) => (
            <article className="experiment-card" key={exp.id}>
              <div className="experiment-card-header">
                <span className="experiment-id-badge">{exp.id}</span>
                <strong>{exp.title}</strong>
              </div>
              <p>{exp.focus}</p>
              <div className="experiment-card-meta">
                <span>Verified in: <code>{exp.testFile}</code></span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Mount Live EXP-07 Analysis */}
      <EnvironmentalAnalysis />
    </div>
  );
}
