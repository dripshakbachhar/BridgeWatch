import type { BridgeInventoryRecord } from '../registry/types';
import type { SensorAnalysis, SensorConfig, Measurement } from '../engineering/types';
import type { BeamResponse, MovingLoadEnvelope } from '../engineering/beam';
import type { EvidenceItem } from './contracts';

export function bridgeEvidence(record: BridgeInventoryRecord): EvidenceItem[] {
  const coordinate = record.coordinate
    ? `${record.coordinate.latitude}, ${record.coordinate.longitude} (${record.coordinate.crs})`
    : 'Not recorded in source';

  return [
    {
      id: `bridge-${record.sourceRecordId}`,
      label: 'Source-listed bridge record',
      value: [
        `Name: ${record.name}`,
        `SRN source ID: ${record.sourceRecordId}`,
        `District: ${record.admin.district ?? 'not recorded'}`,
        `Coordinates: ${coordinate}`,
        `Bridge type: ${record.structuralType}`,
        `Length: ${record.lengthM === null ? 'not recorded' : `${record.lengthM} m`}`,
        `Span count: ${record.spanCount ?? 'not recorded'}`,
      ].join('; '),
      classification: 'source-listed-unverified',
      sourceUrl: record.provenance.sourceUrl,
    },
    {
      id: `bridge-status-${record.sourceRecordId}`,
      label: 'Record limitations',
      value:
        'Historical source listing only; not independently field-verified and not evidence of current condition or safety.',
      classification: 'unavailable',
      sourceUrl: record.provenance.sourceUrl,
    },
  ];
}

export function monitoringEvidence(
  sensor: SensorConfig,
  analysis: SensorAnalysis | undefined,
  measurements: Measurement[],
): EvidenceItem[] {
  const metadata = 'dataMode' in sensor ? sensor.dataMode : 'synthetic-demonstration';
  const latestMeasurement = measurements[measurements.length - 1];
  return [
    {
      id: `sensor-${sensor.id}`,
      label: `Synthetic sensor channel ${sensor.id}`,
      value: [
        `Type: ${sensor.type}`,
        `Component: ${sensor.componentId}`,
        `Data mode: ${metadata}`,
        `Installation: not installed`,
        `Samples: ${measurements.length}`,
        latestMeasurement
          ? `Latest value: ${latestMeasurement.value} ${sensor.unit} at simulation step ${latestMeasurement.timestamp}`
          : 'No samples available',
        analysis
          ? `Model deviation: z-score ${analysis.zScore.toFixed(2)}, status ${analysis.severity}; ${analysis.reason}`
          : 'No analysis available',
      ].join('; '),
      classification: 'synthetic-shm',
    },
  ];
}

export function simulationEvidence(
  response: BeamResponse | undefined,
  movingLoad: MovingLoadEnvelope | null,
): EvidenceItem[] {
  if (!response) {
    return [{
      id: 'beam-simulation-unavailable',
      label: 'Beam simulation status',
      value: 'No valid analytical beam result is currently available.',
      classification: 'unavailable',
    }];
  }

  return [
    {
      id: 'beam-simulation-results',
      label: 'Illustrative beam model result',
      value: [
        `Span: ${response.input.spanM} m`,
        `Young's modulus: ${response.input.elasticModulusPa} Pa`,
        `Second moment of area: ${response.input.momentOfInertiaM4} m^4`,
        `Maximum absolute moment: ${response.maximumAbsoluteMomentNm} Nm`,
        `Maximum absolute deflection: ${response.maximumAbsoluteDeflectionM} m`,
        movingLoad
          ? `Quasi-static moving-load maximum moment: ${movingLoad.maximumAbsoluteMomentNm} Nm`
          : 'No moving-load envelope available',
      ].join('; '),
      classification: 'modelled-estimate',
    },
    {
      id: 'beam-model-limitations',
      label: 'Beam model limitations',
      value:
        'Illustrative simply supported Euler-Bernoulli model using user inputs; not calibrated to the selected bridge and not a safety assessment.',
      classification: 'modelled-estimate',
    },
  ];
}
