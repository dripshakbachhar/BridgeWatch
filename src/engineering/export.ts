import { sensors } from './sensorConfig';
import type { Measurement, Scenario } from './types';

function csvCell(value: string | number): string {
  const text = String(value).replace(/"/g, '""');
  return `"${text}"`;
}

export function createSyntheticTelemetryCsv(
  measurements: Measurement[],
  scenario: Scenario,
): string {
  const sensorById = new Map(sensors.map((sensor) => [sensor.id, sensor]));
  const rows = [
    [
      'simulation_step',
      'sensor_id',
      'component_id',
      'channel_type',
      'value',
      'unit',
      'scenario',
      'data_mode',
      'installation_status',
      'associated_bridge_source_id',
      'data_source',
    ].map(csvCell).join(','),
  ];

  for (const measurement of measurements) {
    const sensor = sensorById.get(measurement.sensorId);
    if (!sensor) {
      throw new Error(`Cannot export telemetry for unknown sensor "${measurement.sensorId}".`);
    }
    rows.push([
      String(measurement.timestamp),
      csvCell(sensor.id),
      csvCell(sensor.componentId),
      csvCell(sensor.type),
      String(measurement.value),
      csvCell(sensor.unit),
      csvCell(scenario),
      csvCell(sensor.dataMode),
      csvCell(sensor.installationStatus),
      csvCell(sensor.associatedBridgeSourceId ?? ''),
      csvCell(sensor.sourceName),
    ].join(','));
  }

  return `${rows.join('\r\n')}\r\n`;
}
