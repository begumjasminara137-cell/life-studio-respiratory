import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMETERS } from "../data/defaultParameters";
import { DEFAULT_MECHANICS_SETTINGS } from "../types/mechanics";
import { simulateBreathingCycle } from "./mechanicsEngine";

describe("simulateBreathingCycle", () => {
  const cycle = simulateBreathingCycle(
    DEFAULT_PARAMETERS,
    DEFAULT_MECHANICS_SETTINGS,
    120,
  );

  it("uses the respiratory rate to calculate cycle duration", () => {
    expect(cycle.periodSeconds).toBe(5);
  });

  it("splits the cycle into the configured inspiratory and expiratory durations", () => {
    expect(cycle.inspiratoryDurationSeconds).toBeCloseTo(2);
    expect(cycle.expiratoryDurationSeconds).toBeCloseTo(3);
  });

  it("reaches the configured tidal-volume amplitude", () => {
    const maximumVolume = Math.max(
      ...cycle.samples.map((sample) => sample.volumeAboveEndExpirationL),
    );
    expect(maximumVolume).toBeCloseTo(0.5, 3);
  });

  it("uses positive flow for inspiration and negative flow for expiration", () => {
    expect(cycle.samples.some((sample) =>
      sample.phase === "inspiration" && sample.airflowLPerSec > 0,
    )).toBe(true);
    expect(cycle.samples.some((sample) =>
      sample.phase === "expiration" && sample.airflowLPerSec < 0,
    )).toBe(true);
  });

  it("returns pressure components with applied pressure equal to their sum", () => {
    const movingSample = cycle.samples.find((sample) =>
      Math.abs(sample.airflowLPerSec) > 0.01,
    );
    expect(movingSample).toBeDefined();
    expect(movingSample!.appliedPressureCmH2O).toBeCloseTo(
      movingSample!.elasticRecoilPressureCmH2O +
      movingSample!.resistivePressureCmH2O,
    );
  });

  it("rejects invalid compliance and sample count", () => {
    expect(() => simulateBreathingCycle(
      DEFAULT_PARAMETERS,
      { ...DEFAULT_MECHANICS_SETTINGS, complianceLPerCmH2O: 0 },
    )).toThrow(/compliance/i);

    expect(() => simulateBreathingCycle(
      DEFAULT_PARAMETERS,
      DEFAULT_MECHANICS_SETTINGS,
      5,
    )).toThrow(/sample count/i);
  });
});