import type { RespiratoryParameters, RespiratoryResults } from "../types/respiratory";
import { validateParameters } from "./validation";

/**
 * Educational steady-state respiratory calculations.
 *
 * The alveolar gas equation uses PaCO2 as an approximation of PACO2.
 * It is not a patient-specific or diagnostic calculation.
 */
export function simulateRespiration(
  parameters: RespiratoryParameters,
): RespiratoryResults {
  validateParameters(parameters);

  const {
    tidalVolumeMl,
    respiratoryRatePerMin,
    deadSpaceMl,
    inspiredOxygenFraction,
    atmosphericPressureMmHg,
    waterVapourPressureMmHg,
    arterialCO2MmHg,
    respiratoryQuotient,
  } = parameters;

  const minuteVentilationLMin =
    (tidalVolumeMl * respiratoryRatePerMin) / 1000;

  const alveolarVentilationLMin =
    ((tidalVolumeMl - deadSpaceMl) * respiratoryRatePerMin) / 1000;

  const inspiredOxygenPressureMmHg =
    inspiredOxygenFraction *
    (atmosphericPressureMmHg - waterVapourPressureMmHg);

  const estimatedAlveolarOxygenPressureMmHg =
    inspiredOxygenPressureMmHg -
    arterialCO2MmHg / respiratoryQuotient;

  return {
    minuteVentilationLMin,
    alveolarVentilationLMin,
    inspiredOxygenPressureMmHg,
    estimatedAlveolarOxygenPressureMmHg,
    modelStatus: "SIMPLIFIED_MODEL",
    assumptions: [
      "Steady-state alveolar gas equation approximation.",
      "Arterial carbon dioxide pressure is used as an approximation of alveolar carbon dioxide pressure.",
      "Inspired gas composition is treated as uniform.",
      "Regional ventilation-perfusion differences are not represented.",
      "The model is educational and is not suitable for clinical decisions.",
    ],
    units: {
      minuteVentilationLMin: "L/min",
      alveolarVentilationLMin: "L/min",
      inspiredOxygenPressureMmHg: "mmHg",
      estimatedAlveolarOxygenPressureMmHg: "mmHg",
    },
  };
}