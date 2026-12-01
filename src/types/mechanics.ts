export type BreathingPhase = "inspiration" | "expiration";

export interface MechanicsSettings {
  /** Lung compliance in litres per cmH2O. */
  complianceLPerCmH2O: number;
  /** Airway resistance in cmH2O per litre per second. */
  resistanceCmH2OPerLPerSec: number;
  /** Fraction of one cycle assigned to inspiration. */
  inspiratoryTimeFraction: number;
}

export interface MechanicsSample {
  timeSeconds: number;
  phase: BreathingPhase;
  volumeAboveEndExpirationL: number;
  airflowLPerSec: number;
  elasticRecoilPressureCmH2O: number;
  resistivePressureCmH2O: number;
  appliedPressureCmH2O: number;
}

export interface MechanicsCycle {
  periodSeconds: number;
  inspiratoryDurationSeconds: number;
  expiratoryDurationSeconds: number;
  samples: MechanicsSample[];
  modelStatus: "SIMPLIFIED_MODEL";
  assumptions: string[];
}

export const DEFAULT_MECHANICS_SETTINGS: MechanicsSettings = {
  complianceLPerCmH2O: 0.05,
  resistanceCmH2OPerLPerSec: 2,
  inspiratoryTimeFraction: 0.4,
};