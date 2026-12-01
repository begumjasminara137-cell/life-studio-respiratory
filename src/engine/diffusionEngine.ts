import type { DiffusionParameters, DiffusionResults, GasDiffusionResult } from "../types/diffusion";

/**
 * Normalised teaching model based on the proportional form of Fick's law.
 *
 * The index compares one set of relative membrane properties with a declared
 * reference scenario. It is dimensionless and is NOT a gas-transfer rate.
 */
function calculateRelativeIndex(
  signedGradientMmHg: number,
  referenceGradientMmHg: number,
  parameters: DiffusionParameters,
  positiveDirection: "ALVEOLI_TO_BLOOD" | "BLOOD_TO_ALVEOLI",
): GasDiffusionResult {
  const relativeDiffusionIndex =
    (Math.abs(signedGradientMmHg) / referenceGradientMmHg) *
    parameters.relativePermeability *
    parameters.relativeSurfaceArea /
    parameters.relativeMembraneThickness;

  return {
    gradientMmHg: signedGradientMmHg,
    relativeDiffusionIndex,
    direction:
      signedGradientMmHg > 0
        ? positiveDirection
        : signedGradientMmHg < 0
          ? positiveDirection === "ALVEOLI_TO_BLOOD"
            ? "BLOOD_TO_ALVEOLI"
            : "ALVEOLI_TO_BLOOD"
          : "NO_NET_GRADIENT",
    referenceGradientMmHg,
  };
}

export function simulateGasDiffusion(
  parameters: DiffusionParameters,
): DiffusionResults {
  for (const [key, value] of Object.entries(parameters)) {
    if (!Number.isFinite(value)) {
      throw new Error(`Diffusion parameter "${key}" must be finite.`);
    }
  }

  if (
    parameters.relativeSurfaceArea <= 0 ||
    parameters.relativeMembraneThickness <= 0 ||
    parameters.relativePermeability <= 0
  ) {
    throw new Error("Relative membrane properties must be greater than zero.");
  }

  const isPressureDomainValid = [
    parameters.alveolarOxygenPressureMmHg,
    parameters.incomingCapillaryOxygenPressureMmHg,
    parameters.alveolarCarbonDioxidePressureMmHg,
    parameters.incomingCapillaryCarbonDioxidePressureMmHg,
  ].every((pressure) => pressure >= 0);

  const oxygenGradient =
    parameters.alveolarOxygenPressureMmHg -
    parameters.incomingCapillaryOxygenPressureMmHg;

  const carbonDioxideGradient =
    parameters.incomingCapillaryCarbonDioxidePressureMmHg -
    parameters.alveolarCarbonDioxidePressureMmHg;

  return {
    oxygen: calculateRelativeIndex(oxygenGradient, 60, parameters, "ALVEOLI_TO_BLOOD"),
    carbonDioxide: calculateRelativeIndex(carbonDioxideGradient, 6, parameters, "BLOOD_TO_ALVEOLI"),
    isPressureDomainValid,
    modelStatus: "SIMPLIFIED_MODEL",
    assumptions: [
      "The model uses the proportional form of Fick's law: diffusion is proportional to a pressure gradient and exchange surface area, and inversely proportional to barrier thickness.",
      "Permeability, surface area and membrane thickness are relative dimensionless factors referenced to a hypothetical baseline of 1.",
      "Oxygen and carbon-dioxide indices use separate illustrative reference gradients and must not be compared as absolute transfer rates.",
      "The relative diffusion index is dimensionless and does not represent mL/min, oxygen delivery or clinical diffusing capacity.",
      "The model assumes a uniform barrier and does not represent regional ventilation-perfusion differences, chemical binding, capillary transit time or tissue metabolism.",
    ],
  };
}