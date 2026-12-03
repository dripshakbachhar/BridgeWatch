import { getPointLoads, type BeamResponse, type BeamSample } from './beam';

export interface BeamInspection {
  positionM: number;
  shearForceN: number;
  bendingMomentNm: number;
  deflectionM: number;
  shearBeforeN: number | null;
  shearAfterN: number | null;
  pointLoadN: number;
  atSupport: boolean;
}

function interpolate(
  left: BeamSample,
  right: BeamSample,
  positionM: number,
  key: keyof BeamSample,
): number {
  if (left.xM === right.xM) return Number(left[key]);
  const ratio = (positionM - left.xM) / (right.xM - left.xM);
  return Number(left[key]) + (Number(right[key]) - Number(left[key])) * ratio;
}

export function inspectBeamResponse(
  response: BeamResponse,
  positionM: number,
): BeamInspection {
  const position = Math.min(response.input.spanM, Math.max(0, positionM));
  const tolerance = 1e-8;
  const exactSamples = response.samples.filter(
    (sample) => Math.abs(sample.xM - position) <= tolerance,
  );
  const loadAtPosition = getPointLoads(response.input)
    .filter((load) => Math.abs(load.positionM - position) <= tolerance)
    .reduce((total, load) => total + load.loadN, 0);
  const atSupport =
    Math.abs(position) <= tolerance ||
    Math.abs(position - response.input.spanM) <= tolerance;

  if (exactSamples.length > 0) {
    const first = exactSamples[0];
    const last = exactSamples[exactSamples.length - 1];
    return {
      positionM: position,
      shearForceN: last.shearForceN,
      bendingMomentNm: first.bendingMomentNm,
      deflectionM: first.deflectionM,
      shearBeforeN: loadAtPosition > 0 ? first.shearForceN : null,
      shearAfterN: loadAtPosition > 0 ? last.shearForceN : null,
      pointLoadN: loadAtPosition,
      atSupport,
    };
  }

  const leftSamples = response.samples.filter((sample) => sample.xM < position);
  const left = leftSamples[leftSamples.length - 1];
  const right = response.samples.find((sample) => sample.xM > position);
  const nearest = left ?? right;
  if (!nearest) {
    throw new Error('Beam response contains no samples to inspect.');
  }
  if (!left || !right) {
    return {
      positionM: position,
      shearForceN: nearest.shearForceN,
      bendingMomentNm: nearest.bendingMomentNm,
      deflectionM: nearest.deflectionM,
      shearBeforeN: null,
      shearAfterN: null,
      pointLoadN: 0,
      atSupport,
    };
  }

  return {
    positionM: position,
    shearForceN: interpolate(left, right, position, 'shearForceN'),
    bendingMomentNm: interpolate(left, right, position, 'bendingMomentNm'),
    deflectionM: interpolate(left, right, position, 'deflectionM'),
    shearBeforeN: null,
    shearAfterN: null,
    pointLoadN: 0,
    atSupport,
  };
}
