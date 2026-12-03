export interface ScenarioFields {
  spanM: string;
  elasticModulusGPa: string;
  momentOfInertiaM4: string;
  pointLoadKN: string;
  pointLoadPositionM: string;
  uniformLoadKNPerM: string;
}

export interface AxleFields {
  loadKN: string;
  offsetM: string;
}

export interface SavedBeamScenario {
  id: string;
  name: string;
  savedAt: string;
  fields: ScenarioFields;
  baselineFields: ScenarioFields;
  axles: AxleFields[];
  movementStepM: string;
  deformationScale: number;
  model: string;
  outputs: {
    leftReactionN: number;
    rightReactionN: number;
    maximumAbsoluteDeflectionM: number;
    maximumAbsoluteMomentNm: number;
  } | null;
  movingLoadOutputs: {
    maximumAbsoluteMomentNm: number;
    maximumAbsoluteMomentPositionM: number;
    maximumAbsoluteDeflectionM: number;
    maximumAbsoluteDeflectionPositionM: number;
    movementStepM: number;
  } | null;
}

function isScenarioFields(value: unknown): value is ScenarioFields {
  if (typeof value !== 'object' || value === null) return false;
  const fields = value as Record<string, unknown>;
  return [
    'spanM',
    'elasticModulusGPa',
    'momentOfInertiaM4',
    'pointLoadKN',
    'pointLoadPositionM',
    'uniformLoadKNPerM',
  ].every((key) => typeof fields[key] === 'string');
}

function isAxleFields(value: unknown): value is AxleFields {
  if (typeof value !== 'object' || value === null) return false;
  const axle = value as Record<string, unknown>;
  return typeof axle.loadKN === 'string' && typeof axle.offsetM === 'string';
}

function isScenarioOutputs(value: unknown): value is SavedBeamScenario['outputs'] {
  if (value === null) return true;
  if (typeof value !== 'object' || value === null) return false;
  const outputs = value as Record<string, unknown>;
  return [
    'leftReactionN',
    'rightReactionN',
    'maximumAbsoluteDeflectionM',
    'maximumAbsoluteMomentNm',
  ].every((key) => typeof outputs[key] === 'number' && Number.isFinite(outputs[key]));
}

function isMovingLoadOutputs(value: unknown): value is SavedBeamScenario['movingLoadOutputs'] {
  if (value === null) return true;
  if (typeof value !== 'object' || value === null) return false;
  const outputs = value as Record<string, unknown>;
  return [
    'maximumAbsoluteMomentNm',
    'maximumAbsoluteMomentPositionM',
    'maximumAbsoluteDeflectionM',
    'maximumAbsoluteDeflectionPositionM',
    'movementStepM',
  ].every((key) => typeof outputs[key] === 'number' && Number.isFinite(outputs[key]));
}

function isSavedScenario(value: unknown): value is SavedBeamScenario {
  if (typeof value !== 'object' || value === null) return false;
  const scenario = value as Record<string, unknown>;
  return (
    typeof scenario.id === 'string' &&
    typeof scenario.name === 'string' &&
    typeof scenario.savedAt === 'string' &&
    isScenarioFields(scenario.fields) &&
    isScenarioFields(scenario.baselineFields) &&
    Array.isArray(scenario.axles) &&
    scenario.axles.length > 0 &&
    scenario.axles.length <= 8 &&
    scenario.axles.every(isAxleFields) &&
    typeof scenario.movementStepM === 'string' &&
    typeof scenario.deformationScale === 'number' &&
    Number.isFinite(scenario.deformationScale) &&
    scenario.deformationScale >= 1 &&
    scenario.deformationScale <= 3000 &&
    typeof scenario.model === 'string' &&
    isScenarioOutputs(scenario.outputs) &&
    isMovingLoadOutputs(scenario.movingLoadOutputs)
  );
}

export function parseSavedBeamScenarios(serialized: string): SavedBeamScenario[] {
  const parsed: unknown = JSON.parse(serialized);
  if (!Array.isArray(parsed) || !parsed.every(isSavedScenario)) {
    throw new Error('Saved scenario data is not in the supported format.');
  }
  return parsed;
}
