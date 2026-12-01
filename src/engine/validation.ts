import type { RespiratoryParameters } from "../types/respiratory";

export function validateParameters(parameters: RespiratoryParameters): void {
  for (const [key, value] of Object.entries(parameters)) {
    if (!Number.isFinite(value)) {
      throw new Error(`Parameter "${key}" must be a finite number.`);
    }
  }

  if (parameters.tidalVolumeMl <= 0) {
    throw new Error("Tidal volume must be greater than zero.");
  }

  if (parameters.respiratoryRatePerMin <= 0) {
    throw new Error("Respiratory rate must be greater than zero.");
  }

  if (parameters.deadSpaceMl < 0 || parameters.deadSpaceMl >= parameters.tidalVolumeMl) {
    throw new Error("Dead-space volume must be non-negative and smaller than tidal volume.");
  }

  if (parameters.inspiredOxygenFraction <= 0 || parameters.inspiredOxygenFraction > 1) {
    throw new Error("Inspired oxygen fraction must be greater than 0 and no more than 1.");
  }

  if (
    parameters.atmosphericPressureMmHg <= 0 ||
    parameters.waterVapourPressureMmHg < 0 ||
    parameters.waterVapourPressureMmHg >= parameters.atmosphericPressureMmHg
  ) {
    throw new Error("Water-vapour pressure must be non-negative and lower than atmospheric pressure.");
  }

  if (parameters.arterialCO2MmHg <= 0) {
    throw new Error("Carbon dioxide pressure must be greater than zero.");
  }

  if (parameters.respiratoryQuotient <= 0) {
    throw new Error("Respiratory quotient must be greater than zero.");
  }
}