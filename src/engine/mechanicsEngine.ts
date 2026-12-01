import type { RespiratoryParameters } from "../types/respiratory";
import type {
  MechanicsCycle,
  MechanicsSample,
  MechanicsSettings,
} from "../types/mechanics";
import { validateParameters } from "./validation";

function validateSettings(settings: MechanicsSettings): void {
  const values = Object.values(settings);
  if (!values.every(Number.isFinite)) {
    throw new Error("All mechanics settings must be finite numbers.");
  }
  if (settings.complianceLPerCmH2O <= 0) {
    throw new Error("Compliance must be greater than zero.");
  }
  if (settings.resistanceCmH2OPerLPerSec < 0) {
    throw new Error("Resistance must be non-negative.");
  }
  if (
    settings.inspiratoryTimeFraction <= 0 ||
    settings.inspiratoryTimeFraction >= 1
  ) {
    throw new Error("Inspiratory time fraction must be between 0 and 1.");
  }
}

/**
 * Creates one idealised breathing cycle using a prescribed half-cosine
 * volume waveform and a single-compartment linear resistance/compliance model.
 *
 * Positive flow means inspiration. Negative flow means expiration.
 * Pressure is a modelled driving-pressure component relative to atmosphere,
 * not a measured pleural, alveolar or airway pressure.
 */
export function simulateBreathingCycle(
  respiratory: RespiratoryParameters,
  settings: MechanicsSettings,
  sampleCount = 120,
): MechanicsCycle {
  validateParameters(respiratory);
  validateSettings(settings);

  if (!Number.isInteger(sampleCount) || sampleCount < 12 || sampleCount > 2000) {
    throw new Error("Sample count must be an integer between 12 and 2000.");
  }

  const periodSeconds = 60 / respiratory.respiratoryRatePerMin;
  const inspiratoryDurationSeconds =
    periodSeconds * settings.inspiratoryTimeFraction;
  const expiratoryDurationSeconds =
    periodSeconds - inspiratoryDurationSeconds;
  const tidalVolumeL = respiratory.tidalVolumeMl / 1000;

  const samples: MechanicsSample[] = [];

  for (let index = 0; index <= sampleCount; index += 1) {
    const timeSeconds = (periodSeconds * index) / sampleCount;
    const isInspiration = timeSeconds < inspiratoryDurationSeconds;
    let volumeAboveEndExpirationL: number;
    let airflowLPerSec: number;
    let phase: MechanicsSample["phase"];

    if (isInspiration) {
      const localPhase = timeSeconds / inspiratoryDurationSeconds;
      volumeAboveEndExpirationL =
        (tidalVolumeL / 2) * (1 - Math.cos(Math.PI * localPhase));
      airflowLPerSec =
        (tidalVolumeL * Math.PI / (2 * inspiratoryDurationSeconds)) *
        Math.sin(Math.PI * localPhase);
      phase = "inspiration";
    } else {
      const localPhase =
        (timeSeconds - inspiratoryDurationSeconds) /
        expiratoryDurationSeconds;
      volumeAboveEndExpirationL =
        (tidalVolumeL / 2) * (1 + Math.cos(Math.PI * localPhase));
      airflowLPerSec =
        -(tidalVolumeL * Math.PI / (2 * expiratoryDurationSeconds)) *
        Math.sin(Math.PI * localPhase);
      phase = "expiration";
    }

    const elasticRecoilPressureCmH2O =
      volumeAboveEndExpirationL / settings.complianceLPerCmH2O;
    const resistivePressureCmH2O =
      settings.resistanceCmH2OPerLPerSec * airflowLPerSec;

    samples.push({
      timeSeconds,
      phase,
      volumeAboveEndExpirationL,
      airflowLPerSec,
      elasticRecoilPressureCmH2O,
      resistivePressureCmH2O,
      appliedPressureCmH2O:
        elasticRecoilPressureCmH2O + resistivePressureCmH2O,
    });
  }

  return {
    periodSeconds,
    inspiratoryDurationSeconds,
    expiratoryDurationSeconds,
    samples,
    modelStatus: "SIMPLIFIED_MODEL",
    assumptions: [
      "One idealised cycle is represented by a prescribed half-cosine volume waveform.",
      "The lung is represented as one compartment with constant linear compliance.",
      "Airway resistance is constant and linear over the modelled cycle.",
      "Positive airflow denotes inspiration; negative airflow denotes expiration.",
      "Applied pressure is a model-derived driving-pressure component relative to atmosphere, not a direct physiological pressure measurement.",
      "The model omits chest-wall mechanics, pleural pressure, regional lung differences, nonlinear tissue behaviour and active muscle dynamics.",
    ],
  };
}