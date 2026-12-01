export type ModelStatus =
  | "SIMPLIFIED_MODEL"
  | "USER_MODEL"
  | "REAL_OBSERVATION";

export interface RespiratoryParameters {
  tidalVolumeMl: number;
  respiratoryRatePerMin: number;
  deadSpaceMl: number;
  inspiredOxygenFraction: number;
  atmosphericPressureMmHg: number;
  waterVapourPressureMmHg: number;
  arterialCO2MmHg: number;
  respiratoryQuotient: number;
}

export interface RespiratoryResults {
  minuteVentilationLMin: number;
  alveolarVentilationLMin: number;
  inspiredOxygenPressureMmHg: number;
  estimatedAlveolarOxygenPressureMmHg: number;
  modelStatus: ModelStatus;
  assumptions: string[];
  units: Record<string, string>;
}

export type ParameterKey = keyof RespiratoryParameters;

export interface ParameterDefinition {
  key: ParameterKey;
  label: string;
  description: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}