export interface PointLoad {
  loadN: number;
  positionM: number;
}

export interface SimplySupportedBeamInput {
  spanM: number;
  elasticModulusPa: number;
  momentOfInertiaM4: number;
  pointLoadN: number;
  pointLoadPositionM: number;
  additionalPointLoads?: PointLoad[];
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

export interface MovingLoadAxle {
  loadN: number;
  /** Distance behind the leading axle. The leading axle must have offset zero. */
  offsetM: number;
}

export interface MovingLoadEnvelopeSample {
  xM: number;
  maximumAbsoluteMomentNm: number;
  maximumAbsoluteDeflectionM: number;
}

export interface MovingLoadEnvelope {
  axleConfiguration: MovingLoadAxle[];
  movementStepM: number;
  spatialSampleCount: number;
  samples: MovingLoadEnvelopeSample[];
  maximumAbsoluteMomentNm: number;
  maximumAbsoluteMomentPositionM: number;
  maximumAbsoluteDeflectionM: number;
  maximumAbsoluteDeflectionPositionM: number;
}

export interface BeamInputError {
  field: keyof SimplySupportedBeamInput;
  message: string;
}

function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value);
}

export function getPointLoads(input: SimplySupportedBeamInput): PointLoad[] {
  const loads: PointLoad[] = [];
  if (input.pointLoadN > 0) {
    loads.push({
      loadN: input.pointLoadN,
      positionM: input.pointLoadPositionM,
    });
  }
  for (const load of input.additionalPointLoads ?? []) {
    if (load.loadN > 0) loads.push(load);
  }
  return loads;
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

  const pointLoads = [
    {
      loadN: input.pointLoadN,
      positionM: input.pointLoadPositionM,
      label: 'Point load',
    },
    ...(input.additionalPointLoads ?? []).map((load, index) => ({
      ...load,
      label: `Additional point load ${index + 1}`,
    })),
  ];
  for (const load of pointLoads) {
    if (!isFiniteNumber(load.loadN) || load.loadN < 0) {
      errors.push({
        field: load.label === 'Point load' ? 'pointLoadN' : 'additionalPointLoads',
        message: `${load.label} magnitude must be a finite, non-negative number.`,
      });
    }
    if (!isFiniteNumber(load.positionM)) {
      errors.push({
        field: load.label === 'Point load' ? 'pointLoadPositionM' : 'additionalPointLoads',
        message: `${load.label} position must be a finite number.`,
      });
    } else if (
      isFiniteNumber(input.spanM) &&
      (load.positionM < 0 || load.positionM > input.spanM)
    ) {
      errors.push({
        field: load.label === 'Point load' ? 'pointLoadPositionM' : 'additionalPointLoads',
        message: `${load.label} position must be within the span.`,
      });
    }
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

function reactionsFor(input: SimplySupportedBeamInput): {
  leftReactionN: number;
  rightReactionN: number;
} {
  const pointLoads = getPointLoads(input);
  const leftReactionN =
    pointLoads.reduce(
      (sum, load) => sum + (load.loadN * (input.spanM - load.positionM)) / input.spanM,
      0,
    ) +
    (input.uniformLoadNPerM * input.spanM) / 2;
  const rightReactionN =
    pointLoads.reduce(
      (sum, load) => sum + (load.loadN * load.positionM) / input.spanM,
      0,
    ) +
    (input.uniformLoadNPerM * input.spanM) / 2;
  return { leftReactionN, rightReactionN };
}

function pointLoadDeflection(
  load: PointLoad,
  spanM: number,
  modulusPa: number,
  inertiaM4: number,
  xM: number,
): number {
  const rightLength = spanM - load.positionM;
  if (xM <= load.positionM) {
    return (
      (load.loadN *
        rightLength *
        xM *
        (spanM * spanM - rightLength * rightLength - xM * xM)) /
      (6 * spanM * modulusPa * inertiaM4)
    );
  }

  const remainingLength = spanM - xM;
  return (
    (load.loadN *
      load.positionM *
      remainingLength *
      (spanM * spanM -
        load.positionM * load.positionM -
        remainingLength * remainingLength)) /
    (6 * spanM * modulusPa * inertiaM4)
  );
}

function deflectionSlopeAt(input: SimplySupportedBeamInput, xM: number): number {
  const { spanM, elasticModulusPa, momentOfInertiaM4, uniformLoadNPerM } = input;
  const pointLoadSlope = getPointLoads(input).reduce((sum, load) => {
    const rightLength = spanM - load.positionM;
    if (xM <= load.positionM) {
      return (
        sum +
        (load.loadN *
          rightLength *
          (spanM * spanM - rightLength * rightLength - 3 * xM * xM)) /
          (6 * spanM * elasticModulusPa * momentOfInertiaM4)
      );
    }

    const remainingLength = spanM - xM;
    return (
      sum +
      (load.loadN *
        load.positionM *
        (3 * remainingLength * remainingLength -
          spanM * spanM +
          load.positionM * load.positionM)) /
        (6 * spanM * elasticModulusPa * momentOfInertiaM4)
    );
  }, 0);

  const uniformLoadSlope =
    (uniformLoadNPerM *
      (spanM ** 3 - 6 * spanM * xM * xM + 4 * xM ** 3)) /
    (24 * elasticModulusPa * momentOfInertiaM4);

  return pointLoadSlope + uniformLoadSlope;
}

function evaluateAt(
  input: SimplySupportedBeamInput,
  xM: number,
  leftSideOfPointLoad = false,
): BeamSample {
  const pointLoads = getPointLoads(input);
  const { leftReactionN } = reactionsFor(input);
  const appliedLoads = pointLoads.filter(
    (load) => xM > load.positionM || (xM === load.positionM && !leftSideOfPointLoad),
  );
  const shearForceN =
    leftReactionN -
    input.uniformLoadNPerM * xM -
    appliedLoads.reduce((sum, load) => sum + load.loadN, 0);
  const bendingMomentNm =
    leftReactionN * xM -
    (input.uniformLoadNPerM * xM * xM) / 2 -
    pointLoads.reduce(
      (sum, load) =>
        sum + (xM >= load.positionM ? load.loadN * (xM - load.positionM) : 0),
      0,
    );
  const pointLoadDeflectionM = pointLoads.reduce(
    (sum, load) =>
      sum +
      pointLoadDeflection(
        load,
        input.spanM,
        input.elasticModulusPa,
        input.momentOfInertiaM4,
        xM,
      ),
    0,
  );
  const uniformLoadDeflectionM =
    (input.uniformLoadNPerM *
      xM *
      (input.spanM ** 3 - 2 * input.spanM * xM * xM + xM ** 3)) /
    (24 * input.elasticModulusPa * input.momentOfInertiaM4);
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

function maximumDeflectionPosition(input: SimplySupportedBeamInput): number {
  const hasLoad =
    getPointLoads(input).length > 0 || input.uniformLoadNPerM > 0;
  if (!hasLoad) return 0;

  let low = 0;
  let high = input.spanM;
  for (let iteration = 0; iteration < 80; iteration++) {
    const middle = (low + high) / 2;
    if (deflectionSlopeAt(input, middle) > 0) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return (low + high) / 2;
}

function momentExtremaPositions(input: SimplySupportedBeamInput): number[] {
  const pointLoads = getPointLoads(input);
  const breakpoints = [
    ...new Set([0, input.spanM, ...pointLoads.map((load) => load.positionM)]),
  ].sort((a, b) => a - b);
  const positions = new Set<number>(breakpoints);

  if (input.uniformLoadNPerM > 0) {
    const { leftReactionN } = reactionsFor(input);
    for (let index = 0; index < breakpoints.length - 1; index++) {
      const left = breakpoints[index];
      const right = breakpoints[index + 1];
      const activeLoad = pointLoads
        .filter((load) => load.positionM <= left)
        .reduce((sum, load) => sum + load.loadN, 0);
      const zeroShearPosition =
        (leftReactionN - activeLoad) / input.uniformLoadNPerM;
      if (zeroShearPosition > left && zeroShearPosition < right) {
        positions.add(zeroShearPosition);
      }
    }
  }

  return [...positions];
}

export function calculateBeamResponse(
  input: SimplySupportedBeamInput,
  sampleCount = 1000,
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

  const { leftReactionN, rightReactionN } = reactionsFor(input);
  const pointLoads = getPointLoads(input);
  const positions = new Set<number>(pointLoads.map((load) => load.positionM));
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
    if (pointLoads.some((load) => load.positionM === xM)) {
    if (input.pointLoadN > 0 && xM === input.pointLoadPositionM) {
      samples.push(evaluateAt(input, xM, true));
      samples.push(evaluateAt(input, xM));
    } else {
      samples.push(evaluateAt(input, xM));
    }
  }

  const momentCandidates = momentExtremaPositions(input).map((position) =>
    evaluateAt(input, position),
  );
  const deflectionPosition = maximumDeflectionPosition(input);
  const deflectionCandidate = evaluateAt(input, deflectionPosition);
  const maximumAbsoluteMomentSample = momentCandidates.reduce(
    (best, sample) =>
      Math.abs(sample.bendingMomentNm) > Math.abs(best.bendingMomentNm)
        ? sample
        : best,
    momentCandidates[0],
  );
  const maximumAbsoluteDeflectionM = Math.abs(deflectionCandidate.deflectionM);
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
    maximumAbsoluteMomentSample.bendingMomentNm,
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
    input: {
      ...input,
      additionalPointLoads: input.additionalPointLoads?.map((load) => ({ ...load })),
    },
    input: { ...input },
    leftReactionN,
    rightReactionN,
    samples,
    maximumAbsoluteDeflectionM,
    maximumAbsoluteDeflectionPositionM: deflectionPosition,
    maximumAbsoluteMomentNm: Math.abs(maximumAbsoluteMomentSample.bendingMomentNm),
    maximumAbsoluteMomentPositionM: maximumAbsoluteMomentSample.xM,
  };
}

export function calculateMovingLoadEnvelope(
  baseInput: SimplySupportedBeamInput,
  axleConfiguration: MovingLoadAxle[],
  movementStepM = 0.25,
  spatialSampleCount = 200,
): MovingLoadEnvelope {
  const inputErrors = validateBeamInput(baseInput);
  if (inputErrors.length > 0) {
    throw new RangeError(inputErrors.map((error) => error.message).join(' '));
  }
  if (
    axleConfiguration.length < 1 ||
    axleConfiguration.length > 8 ||
    !axleConfiguration.some((axle) => axle.offsetM === 0)
  ) {
    throw new RangeError(
      'Provide 1 to 8 axles, including a leading axle with zero offset.',
    );
  }
  for (const [index, axle] of axleConfiguration.entries()) {
    if (
      !isFiniteNumber(axle.loadN) ||
      axle.loadN <= 0 ||
      !isFiniteNumber(axle.offsetM) ||
      axle.offsetM < 0
    ) {
      throw new RangeError(
        `Axle ${index + 1} needs a positive finite load and non-negative finite offset.`,
      );
    }
  }
  if (
    !isFiniteNumber(movementStepM) ||
    movementStepM <= 0 ||
    movementStepM > baseInput.spanM
  ) {
    throw new RangeError(
      'Movement step must be finite, greater than zero, and no longer than the span.',
    );
  }
  if (
    !Number.isInteger(spatialSampleCount) ||
    spatialSampleCount < 20 ||
    spatialSampleCount > 2000
  ) {
    throw new RangeError('Spatial sample count must be an integer from 20 through 2000.');
  }

  const axles = axleConfiguration
    .map((axle) => ({ ...axle }))
    .sort((left, right) => left.offsetM - right.offsetM);
  const maximumOffset = Math.max(...axles.map((axle) => axle.offsetM));
  const movementDistance = baseInput.spanM + maximumOffset;
  const movementCount = Math.ceil(movementDistance / movementStepM);
  if (movementCount > 5000) {
    throw new RangeError('Movement step creates more than 5,000 vehicle positions.');
  }

  const samples: MovingLoadEnvelopeSample[] = Array.from(
    { length: spatialSampleCount + 1 },
    (_, index) => ({
      xM: (baseInput.spanM * index) / spatialSampleCount,
      maximumAbsoluteMomentNm: 0,
      maximumAbsoluteDeflectionM: 0,
    }),
  );

  for (let stepIndex = 0; stepIndex <= movementCount; stepIndex++) {
    const leadingAxlePositionM =
      stepIndex === movementCount
        ? movementDistance
        : Math.min(stepIndex * movementStepM, movementDistance);
    const movingLoads = axles
      .map((axle) => ({
        loadN: axle.loadN,
        positionM: leadingAxlePositionM - axle.offsetM,
      }))
      .filter(
        (load) => load.positionM >= 0 && load.positionM <= baseInput.spanM,
      );
    const scenario: SimplySupportedBeamInput = {
      ...baseInput,
      additionalPointLoads: [
        ...(baseInput.additionalPointLoads ?? []),
        ...movingLoads,
      ],
    };

    for (const sample of samples) {
      const response = evaluateAt(scenario, sample.xM);
      sample.maximumAbsoluteMomentNm = Math.max(
        sample.maximumAbsoluteMomentNm,
        Math.abs(response.bendingMomentNm),
      );
      sample.maximumAbsoluteDeflectionM = Math.max(
        sample.maximumAbsoluteDeflectionM,
        Math.abs(response.deflectionM),
      );
    }
  }

  const maximumMomentSample = samples.reduce((best, sample) =>
    sample.maximumAbsoluteMomentNm > best.maximumAbsoluteMomentNm ? sample : best,
  );
  const maximumDeflectionSample = samples.reduce((best, sample) =>
    sample.maximumAbsoluteDeflectionM > best.maximumAbsoluteDeflectionM
      ? sample
      : best,
  );
  if (
    samples.some(
      (sample) =>
        !Number.isFinite(sample.maximumAbsoluteMomentNm) ||
        !Number.isFinite(sample.maximumAbsoluteDeflectionM),
    )
  ) {
    throw new RangeError('The selected moving-load inputs exceed the model’s numeric range.');
  }

  return {
    axleConfiguration: axles,
    movementStepM,
    spatialSampleCount,
    samples,
    maximumAbsoluteMomentNm: maximumMomentSample.maximumAbsoluteMomentNm,
    maximumAbsoluteMomentPositionM: maximumMomentSample.xM,
    maximumAbsoluteDeflectionM: maximumDeflectionSample.maximumAbsoluteDeflectionM,
    maximumAbsoluteDeflectionPositionM: maximumDeflectionSample.xM,
    maximumAbsoluteDeflectionPositionM,
    maximumAbsoluteMomentNm,
    maximumAbsoluteMomentPositionM,
  };
}
