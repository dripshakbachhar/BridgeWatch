import { describe, expect, it } from 'vitest';
import {
  calculateMovingLoadEnvelope,
  calculateBeamResponse,
  validateBeamInput,
  type SimplySupportedBeamInput,
} from '../engineering/beam';
import { inspectBeamResponse } from '../engineering/beamInspection';
import { parseSavedBeamScenarios } from '../engineering/beamScenarios';

const beam: SimplySupportedBeamInput = {
  spanM: 8,
  elasticModulusPa: 200e9,
  momentOfInertiaM4: 0.04,
  pointLoadN: 10_000,
  pointLoadPositionM: 4,
  uniformLoadNPerM: 0,
};

describe('simply supported Euler-Bernoulli beam', () => {
  it('round-trips saved scenario inputs and rejects malformed persisted data', () => {
    const scenario = {
      id: 'scenario-1',
      name: 'Baseline',
      savedAt: '2026-07-07T00:00:00.000Z',
      fields: {
        spanM: '8',
        elasticModulusGPa: '200',
        momentOfInertiaM4: '0.04',
        pointLoadKN: '10',
        pointLoadPositionM: '4',
        uniformLoadKNPerM: '0',
      },
      baselineFields: {
        spanM: '8',
        elasticModulusGPa: '200',
        momentOfInertiaM4: '0.04',
        pointLoadKN: '10',
        pointLoadPositionM: '4',
        uniformLoadKNPerM: '0',
      },
      axles: [{ loadKN: '10', offsetM: '0' }],
      movementStepM: '0.25',
      deformationScale: 1000,
      model: 'Linear elastic beam model',
      outputs: null,
      movingLoadOutputs: null,
    };

    expect(parseSavedBeamScenarios(JSON.stringify([scenario]))).toEqual([scenario]);
    expect(() => parseSavedBeamScenarios(JSON.stringify([{ ...scenario, axles: [] }]))).toThrow(
      'Saved scenario data is not in the supported format.',
    );
  });

  it('inspects both shear values at a point-load discontinuity', () => {
    const response = calculateBeamResponse({ ...beam, uniformLoadNPerM: 1_000 });
    const inspection = inspectBeamResponse(response, beam.pointLoadPositionM);

    expect(inspection.pointLoadN).toBe(beam.pointLoadN);
    expect(inspection.shearBeforeN).not.toBeNull();
    expect(inspection.shearAfterN).not.toBeNull();
    expect(inspection.shearBeforeN! - inspection.shearAfterN!).toBe(beam.pointLoadN);
    expect(inspection.bendingMomentNm).toBeCloseTo(
      response.samples.find((sample) => sample.xM === beam.pointLoadPositionM)!.bendingMomentNm,
    );
  });

  it('interpolates inspection values between samples and identifies supports', () => {
    const response = calculateBeamResponse(beam);
    const inspection = inspectBeamResponse(response, 0.5);

    expect(inspection.positionM).toBe(0.5);
    expect(Number.isFinite(inspection.bendingMomentNm)).toBe(true);
    expect(inspection.atSupport).toBe(false);
    expect(inspectBeamResponse(response, 0).atSupport).toBe(true);
  });

  it('calculates symmetric point-load reactions and the analytical center moment/deflection', () => {
    const result = calculateBeamResponse(beam);
    const expectedDeflection =
      (beam.pointLoadN * beam.spanM ** 3) /
      (48 * beam.elasticModulusPa * beam.momentOfInertiaM4);

    expect(result.leftReactionN).toBe(5_000);
    expect(result.rightReactionN).toBe(5_000);
    expect(result.maximumAbsoluteMomentNm).toBeCloseTo(20_000, 8);
    expect(result.maximumAbsoluteMomentPositionM).toBe(4);
    expect(result.maximumAbsoluteDeflectionM).toBeCloseTo(expectedDeflection, 12);
    expect(result.maximumAbsoluteDeflectionPositionM).toBe(4);
  });

  it('calculates full-span uniform-load reactions and the analytical center maximum', () => {
    const input = { ...beam, pointLoadN: 0, uniformLoadNPerM: 2_000 };
    const result = calculateBeamResponse(input);
    const expectedMoment = (input.uniformLoadNPerM * input.spanM ** 2) / 8;
    const expectedDeflection =
      (5 * input.uniformLoadNPerM * input.spanM ** 4) /
      (384 * input.elasticModulusPa * input.momentOfInertiaM4);

    expect(result.leftReactionN).toBe(8_000);
    expect(result.rightReactionN).toBe(8_000);
    expect(result.maximumAbsoluteMomentNm).toBeCloseTo(expectedMoment, 8);
    expect(result.maximumAbsoluteMomentPositionM).toBe(4);
    expect(result.maximumAbsoluteDeflectionM).toBeCloseTo(expectedDeflection, 12);
    expect(result.maximumAbsoluteDeflectionPositionM).toBe(4);
  });

  it('superposes point and uniform loads and shows the point-load shear jump', () => {
    const input = { ...beam, uniformLoadNPerM: 1_000 };
    const result = calculateBeamResponse(input);
    const atLoad = result.samples.filter((sample) => sample.xM === input.pointLoadPositionM);

    expect(result.leftReactionN + result.rightReactionN).toBe(
      input.pointLoadN + input.uniformLoadNPerM * input.spanM
    );
    expect(atLoad).toHaveLength(2);
    expect(atLoad[0].shearForceN - atLoad[1].shearForceN).toBe(input.pointLoadN);
    expect(atLoad[0].bendingMomentNm).toBeCloseTo(atLoad[1].bendingMomentNm, 10);
  });

  it('superposes multiple point loads and preserves each shear discontinuity', () => {
    const input = {
      ...beam,
      pointLoadN: 0,
      pointLoadPositionM: 0,
      additionalPointLoads: [
        { loadN: 10_000, positionM: 2 },
        { loadN: 5_000, positionM: 6 },
      ],
    };
    const result = calculateBeamResponse(input);
    const atFirstLoad = result.samples.filter((sample) => sample.xM === 2);
    const atSecondLoad = result.samples.filter((sample) => sample.xM === 6);

    expect(result.leftReactionN).toBe(8_750);
    expect(result.rightReactionN).toBe(6_250);
    expect(atFirstLoad[0].shearForceN - atFirstLoad[1].shearForceN).toBe(10_000);
    expect(atSecondLoad[0].shearForceN - atSecondLoad[1].shearForceN).toBe(5_000);
    expect(atFirstLoad[0].bendingMomentNm).toBeCloseTo(atFirstLoad[1].bendingMomentNm, 10);
    expect(result.maximumAbsoluteMomentPositionM).toBe(2);
  });

  it('finds static extrema independently of the response-chart sample density', () => {
    const input = {
      ...beam,
      pointLoadN: 0,
      pointLoadPositionM: 0,
      additionalPointLoads: [
        { loadN: 17_000, positionM: 1.7 },
        { loadN: 8_000, positionM: 6.1 },
      ],
      uniformLoadNPerM: 1_100,
    };
    const coarse = calculateBeamResponse(input, 20);
    const fine = calculateBeamResponse(input, 5000);

    expect(coarse.maximumAbsoluteMomentNm).toBeCloseTo(fine.maximumAbsoluteMomentNm, 10);
    expect(coarse.maximumAbsoluteMomentPositionM).toBeCloseTo(
      fine.maximumAbsoluteMomentPositionM,
      10,
    );
    expect(coarse.maximumAbsoluteDeflectionM).toBeCloseTo(
      fine.maximumAbsoluteDeflectionM,
      10,
    );
    expect(coarse.maximumAbsoluteDeflectionPositionM).toBeCloseTo(
      fine.maximumAbsoluteDeflectionPositionM,
      10,
    );
  });

  it('calculates a reproducible quasi-static multi-axle response envelope', () => {
    const input = {
      ...beam,
      pointLoadN: 0,
      pointLoadPositionM: 0,
      uniformLoadNPerM: 0,
    };
    const axles = [
      { loadN: 12_000, offsetM: 0 },
      { loadN: 8_000, offsetM: 3 },
    ];
    const coarseSweep = calculateMovingLoadEnvelope(input, axles, 0.1, 200);
    const fineSweep = calculateMovingLoadEnvelope(input, axles, 0.05, 200);

    expect(coarseSweep.samples).toHaveLength(201);
    expect(coarseSweep.maximumAbsoluteMomentNm).toBeGreaterThan(0);
    expect(coarseSweep.maximumAbsoluteDeflectionM).toBeGreaterThan(0);
    expect(coarseSweep.maximumAbsoluteMomentNm).toBeCloseTo(
      fineSweep.maximumAbsoluteMomentNm,
      2,
    );
    expect(coarseSweep.maximumAbsoluteDeflectionM).toBeCloseTo(
      fineSweep.maximumAbsoluteDeflectionM,
      2,
    );
  });

  it('rejects invalid moving axle configurations', () => {
    expect(() =>
      calculateMovingLoadEnvelope(
        beam,
        [{ loadN: 10_000, offsetM: 1 }],
      ),
    ).toThrow(/leading axle/);
    expect(() =>
      calculateMovingLoadEnvelope(
        beam,
        [
          { loadN: 10_000, offsetM: 0 },
          { loadN: -1, offsetM: 2 },
        ],
      ),
    ).toThrow(/positive finite load/);
  });

  it('returns zero response for zero loads', () => {
    const result = calculateBeamResponse({
      ...beam,
      pointLoadN: 0,
      uniformLoadNPerM: 0,
    });

    expect(result.leftReactionN).toBe(0);
    expect(result.rightReactionN).toBe(0);
    expect(result.maximumAbsoluteMomentNm).toBe(0);
    expect(result.maximumAbsoluteDeflectionM).toBe(0);
  });

  it('rejects invalid and numerically unstable inputs', () => {
    expect(validateBeamInput({ ...beam, spanM: Number.NaN })).toEqual([
      expect.objectContaining({
        field: 'spanM',
        message: expect.stringContaining('finite'),
      }),
    ]);
    expect(
      validateBeamInput({ ...beam, pointLoadPositionM: Number.NaN })
    ).toContainEqual(expect.objectContaining({ field: 'pointLoadPositionM' }));
    expect(validateBeamInput({ ...beam, pointLoadPositionM: 9 })).toContainEqual(
      expect.objectContaining({ field: 'pointLoadPositionM' })
    );
    expect(() => calculateBeamResponse({ ...beam, elasticModulusPa: 0 })).toThrow(
      RangeError
    );
    expect(() => calculateBeamResponse(beam, 10)).toThrow(/Sample count/);
    expect(() =>
      calculateBeamResponse({ ...beam, elasticModulusPa: Number.MIN_VALUE })
    ).toThrow(/numeric range/);
  });
});
