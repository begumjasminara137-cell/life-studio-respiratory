export interface DiffusionParameters {
  alveolarOxygenPressureMmHg: number;
  incomingCapillaryOxygenPressureMmHg: number;
  alveolarCarbonDioxidePressureMmHg: number;
  incomingCapillaryCarbonDioxidePressureMmHg: number;
  relativeSurfaceArea: number;
  relativeMembraneThickness: number;
  relativePermeability: number;
}

export interface GasDiffusionResult {
  gradientMmHg: number;
  relativeDiffusionIndex: number;
  direction:
    | "ALVEOLI_TO_BLOOD"
    | "BLOOD_TO_ALVEOLI"
    | "NO_NET_GRADIENT";
  referenceGradientMmHg: number;
}

export interface DiffusionResults {
  oxygen: GasDiffusionResult;
  carbonDioxide: GasDiffusionResult;
  isPressureDomainValid: boolean;
  modelStatus: "SIMPLIFIED_MODEL";
  assumptions: string[];
}