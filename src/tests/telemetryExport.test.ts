import { describe, expect, it } from 'vitest';
import { createSyntheticTelemetryCsv } from '../engineering/export';

describe('synthetic telemetry CSV export', () => {
  it('labels simulated values and preserves repeatable rows', () => {
    const measurements = [
      { timestamp: 0, sensorId: 'ACC-01', value: 1.25 },
      { timestamp: 1, sensorId: 'ACC-01', value: 1.5 },
    ];

    const csv = createSyntheticTelemetryCsv(measurements, 'normal');

    expect(csv).toContain('"data_mode"');
    expect(csv).toContain('"installation_status"');
    expect(csv).toContain('"associated_bridge_source_id"');
    expect(csv).toContain('"synthetic-demonstration"');
    expect(csv).toContain('"not-installed"');
    expect(csv).toContain('"ACC-01","BEAM-01","accelerometer",1.25');
    expect(csv).toBe(createSyntheticTelemetryCsv(measurements, 'normal'));
  });

  it('surfaces measurements that do not match a configured sensor', () => {
    expect(() => createSyntheticTelemetryCsv(
      [{ timestamp: 0, sensorId: 'UNKNOWN', value: 1 }],
      'normal',
    )).toThrow('unknown sensor');
  });
});
