import { describe, expect, it } from 'vitest';
import {
  calculateBeamResponse,
  validateBeamInput,
  type SimplySupportedBeamInput,
} from '../engineering/beam';

const beam: SimplySupportedBeamInput = {
  spanM: 8,
  elasticModulusPa: 200e9,
  momentOfInertiaM4: 0.04,
  pointLoadN: 10_000,
  pointLoadPositionM: 4,
  uniformLoadNPerM: 0,
};

describe('simply supported Euler-Bernoulli beam', () => {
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
