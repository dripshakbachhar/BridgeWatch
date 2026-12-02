export interface SimplySupportedBeamInput {
  spanM: number;
  elasticModulusPa: number;
  momentOfInertiaM4: number;
  pointLoadN: number;
  pointLoadPositionM: number;
  uniformLoadNPerM: number;
}

export interface BeamSample {
  xM: number;
  shearForceN: number;
  bendingMomentNm: number;
  deflectionM: number;
}

export interface BeamResponse {
  input: SimplySupportedBeamInput;
  leftReactionN: number;
  rightReactionN: number;
  samples: BeamSample[];
  maximumAbsoluteDeflectionM: number;
  maximumAbsoluteDeflectionPositionM: number;
  maximumAbsoluteMomentNm: number;
  maximumAbsoluteMomentPositionM: number;
}

export interface BeamInputError {
  field: keyof SimplySupportedBeamInput;
  message: string;
}

function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value);
}

export function validateBeamInput(
  input: SimplySupportedBeamInput
): BeamInputError[] {
  const errors: BeamInputError[] = [];
  if (!isFiniteNumber(input.spanM) || input.spanM <= 0) {
    errors.push({
      field: 'spanM',
      message: 'Span length must be a finite number greater than zero.',
    });
  }
  if (!isFiniteNumber(input.elasticModulusPa) || input.elasticModulusPa <= 0) {
    errors.push({
      field: 'elasticModulusPa',
      message: "Young's modulus must be a finite number greater than zero.",
    });
  }
  if (!isFiniteNumber(input.momentOfInertiaM4) || input.momentOfInertiaM4 <= 0) {
    errors.push({
      field: 'momentOfInertiaM4',
      message: 'Second moment of area must be a finite number greater than zero.',
    });
  }
  if (!isFiniteNumber(input.pointLoadN) || input.pointLoadN < 0) {
    errors.push({
      field: 'pointLoadN',
      message: 'Point load must be a finite, non-negative number.',
    });
  }
  if (!isFiniteNumber(input.pointLoadPositionM)) {
    errors.push({
      field: 'pointLoadPositionM',
      message: 'Point-load position must be a finite number.',
    });
  } else if (
    isFiniteNumber(input.spanM) &&
    (input.pointLoadPositionM < 0 || input.pointLoadPositionM > input.spanM)
  ) {
    errors.push({
      field: 'pointLoadPositionM',
      message: 'Point-load position must be within the span.',
    });
  }
  if (!isFiniteNumber(input.uniformLoadNPerM) || input.uniformLoadNPerM < 0) {
    errors.push({
      field: 'uniformLoadNPerM',
      message: 'Uniform load must be a finite, non-negative number.',
    });
  }

  return errors;
}

function evaluateAt(
  input: SimplySupportedBeamInput,
  xM: number,
  leftSideOfPointLoad = false
): BeamSample {
  const {
    spanM: length,
    elasticModulusPa: modulus,
    momentOfInertiaM4: inertia,
    pointLoadN: pointLoad,
    pointLoadPositionM: loadPosition,
    uniformLoadNPerM: uniformLoad,
  } = input;
  const rightLength = length - loadPosition;
  const leftReaction =
    (pointLoad * rightLength) / length + (uniformLoad * length) / 2;
  const pointLoadApplied =
    pointLoad > 0 &&
    (xM > loadPosition || (xM === loadPosition && !leftSideOfPointLoad));

  const shearForceN =
    leftReaction - uniformLoad * xM - (pointLoadApplied ? pointLoad : 0);
  const bendingMomentNm =
    leftReaction * xM -
    (uniformLoad * xM * xM) / 2 -
    (pointLoadApplied ? pointLoad * (xM - loadPosition) : 0);

  let pointLoadDeflectionM: number;
  if (xM <= loadPosition) {
    pointLoadDeflectionM =
      (pointLoad *
        rightLength *
        xM *
        (length * length -
          rightLength * rightLength -
          xM * xM)) /
      (6 * length * modulus * inertia);
  } else {
    const remainingLength = length - xM;
    pointLoadDeflectionM =
      (pointLoad *
        loadPosition *
        remainingLength *
        (length * length -
          loadPosition * loadPosition -
          remainingLength * remainingLength)) /
      (6 * length * modulus * inertia);
  }

  const uniformLoadDeflectionM =
    (uniformLoad *
      xM *
      (length ** 3 - 2 * length * xM * xM + xM ** 3)) /
    (24 * modulus * inertia);

  return {
    xM,
    shearForceN,
    bendingMomentNm,
    deflectionM: pointLoadDeflectionM + uniformLoadDeflectionM,
  };
}

export function calculateBeamResponse(
  input: SimplySupportedBeamInput,
  sampleCount = 1000
): BeamResponse {
  const errors = validateBeamInput(input);
  if (errors.length > 0) {
    throw new RangeError(errors.map((error) => error.message).join(' '));
  }
  if (!Number.isInteger(sampleCount) || sampleCount < 20 || sampleCount > 5000) {
    throw new RangeError('Sample count must be an integer from 20 through 5000.');
  }

  const leftReactionN =
    (input.pointLoadN * (input.spanM - input.pointLoadPositionM)) /
      input.spanM +
    (input.uniformLoadNPerM * input.spanM) / 2;
  const rightReactionN =
    (input.pointLoadN * input.pointLoadPositionM) / input.spanM +
    (input.uniformLoadNPerM * input.spanM) / 2;
  const positions = new Set<number>([input.pointLoadPositionM]);
  for (let index = 0; index <= sampleCount; index++) {
    positions.add((input.spanM * index) / sampleCount);
  }

  const orderedPositions = [...positions].sort((a, b) => a - b);
  const samples: BeamSample[] = [];
  for (const xM of orderedPositions) {
    if (input.pointLoadN > 0 && xM === input.pointLoadPositionM) {
      samples.push(evaluateAt(input, xM, true));
      samples.push(evaluateAt(input, xM));
    } else {
      samples.push(evaluateAt(input, xM));
    }
  }

  let maximumAbsoluteDeflectionM = 0;
  let maximumAbsoluteDeflectionPositionM = 0;
  let maximumAbsoluteMomentNm = 0;
  let maximumAbsoluteMomentPositionM = 0;
  for (const sample of samples) {
    const absoluteDeflection = Math.abs(sample.deflectionM);
    if (absoluteDeflection > maximumAbsoluteDeflectionM) {
      maximumAbsoluteDeflectionM = absoluteDeflection;
      maximumAbsoluteDeflectionPositionM = sample.xM;
    }

    const absoluteMoment = Math.abs(sample.bendingMomentNm);
    if (absoluteMoment > maximumAbsoluteMomentNm) {
      maximumAbsoluteMomentNm = absoluteMoment;
      maximumAbsoluteMomentPositionM = sample.xM;
    }
  }

  const numericResults = [
    leftReactionN,
    rightReactionN,
    maximumAbsoluteDeflectionM,
    maximumAbsoluteMomentNm,
    ...samples.flatMap((sample) => [
      sample.shearForceN,
      sample.bendingMomentNm,
      sample.deflectionM,
    ]),
  ];
  if (numericResults.some((value) => !Number.isFinite(value))) {
    throw new RangeError('The selected inputs exceed the model’s numeric range.');
  }

  return {
    input: { ...input },
    leftReactionN,
    rightReactionN,
    samples,
    maximumAbsoluteDeflectionM,
    maximumAbsoluteDeflectionPositionM,
    maximumAbsoluteMomentNm,
    maximumAbsoluteMomentPositionM,
  };
}
