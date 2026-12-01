import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMETERS } from "../data/defaultParameters";
import { simulateRespiration } from "./respiratoryEngine";

describe("simulateRespiration", () => {
  it("calculates minute ventilation for the illustrative defaults", () => {
    const result = simulateRespiration(DEFAULT_PARAMETERS);
    expect(result.minuteVentilationLMin).toBe(6);
  });

  it("calculates alveolar ventilation for the illustrative defaults", () => {
    const result = simulateRespiration(DEFAULT_PARAMETERS);
    expect(result.alveolarVentilationLMin).toBeCloseTo(4.2);
  });

  it("estimates inspired and alveolar oxygen partial pressures", () => {
    const result = simulateRespiration(DEFAULT_PARAMETERS);
    expect(result.inspiredOxygenPressureMmHg).toBeCloseTo(149.73, 1);
    expect(result.estimatedAlveolarOxygenPressureMmHg).toBeCloseTo(99.73, 1);
  });

  it("marks results as a simplified model", () => {
    expect(simulateRespiration(DEFAULT_PARAMETERS).modelStatus).toBe("SIMPLIFIED_MODEL");
  });

  it("rejects invalid dead-space volume", () => {
    expect(() =>
      simulateRespiration({ ...DEFAULT_PARAMETERS, deadSpaceMl: 500 }),
    ).toThrow(/dead-space/i);
  });

  it("rejects a non-finite parameter", () => {
    expect(() =>
      simulateRespiration({ ...DEFAULT_PARAMETERS, arterialCO2MmHg: Number.NaN }),
    ).toThrow(/finite/i);
  });
});