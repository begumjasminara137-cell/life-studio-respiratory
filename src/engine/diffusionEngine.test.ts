import { describe, expect, it } from "vitest";
import { simulateGasDiffusion } from "./diffusionEngine";
import type { DiffusionParameters } from "../types/diffusion";

const baseline: DiffusionParameters = {
  alveolarOxygenPressureMmHg: 100,
  incomingCapillaryOxygenPressureMmHg: 40,
  alveolarCarbonDioxidePressureMmHg: 40,
  incomingCapillaryCarbonDioxidePressureMmHg: 46,
  relativeSurfaceArea: 1,
  relativeMembraneThickness: 1,
  relativePermeability: 1,
};

describe("simulateGasDiffusion", () => {
  it("returns a unit relative index at the declared reference gradients", () => {
    const result = simulateGasDiffusion(baseline);
    expect(result.oxygen.relativeDiffusionIndex).toBeCloseTo(1);
    expect(result.carbonDioxide.relativeDiffusionIndex).toBeCloseTo(1);
  });

  it("represents the expected direction of the two gas gradients", () => {
    const result = simulateGasDiffusion(baseline);
    expect(result.oxygen.direction).toBe("ALVEOLI_TO_BLOOD");
    expect(result.carbonDioxide.direction).toBe("BLOOD_TO_ALVEOLI");
  });

  it("increases the index when relative surface area increases", () => {
    const result = simulateGasDiffusion({
      ...baseline,
      relativeSurfaceArea: 2,
    });
    expect(result.oxygen.relativeDiffusionIndex).toBeCloseTo(2);
  });

  it("decreases the index when relative membrane thickness increases", () => {
    const result = simulateGasDiffusion({
      ...baseline,
      relativeMembraneThickness: 2,
    });
    expect(result.oxygen.relativeDiffusionIndex).toBeCloseTo(0.5);
  });

  it("represents reversed gradients without hiding their direction", () => {
    const result = simulateGasDiffusion({
      ...baseline,
      incomingCapillaryOxygenPressureMmHg: 110,
    });
    expect(result.oxygen.gradientMmHg).toBe(-10);
    expect(result.oxygen.direction).toBe("BLOOD_TO_ALVEOLI");
  });

  it("flags negative partial-pressure inputs as outside the physical pressure domain", () => {
    const result = simulateGasDiffusion({
      ...baseline,
      alveolarOxygenPressureMmHg: -5,
    });
    expect(result.isPressureDomainValid).toBe(false);
  });

  it("reverses the carbon-dioxide direction when the gradient reverses", () => {
    const result = simulateGasDiffusion({
      ...baseline,
      incomingCapillaryCarbonDioxidePressureMmHg: 30,
    });
    expect(result.carbonDioxide.direction).toBe("ALVEOLI_TO_BLOOD");
  });

  it("rejects non-positive membrane properties", () => {
    expect(() => simulateGasDiffusion({
      ...baseline,
      relativeMembraneThickness: 0,
    })).toThrow(/greater than zero/i);
  });
});