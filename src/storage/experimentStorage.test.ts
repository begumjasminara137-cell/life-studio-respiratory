import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMETERS } from "../data/defaultParameters";
import { simulateRespiration } from "../engine/respiratoryEngine";
import type { ExperimentRun } from "../types/experiments";
import {
  EXPERIMENT_STORAGE_KEY,
  loadExperimentRuns,
  saveExperimentRuns,
  serializeExperimentRuns,
  type StorageAdapter,
} from "./experimentStorage";

function createMemoryStorage(): StorageAdapter & { values: Map<string, string> } {
  const values = new Map<string, string>();
  return {
    values,
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

const sampleRun: ExperimentRun = {
  id: 123,
  label: "Respiratory run 1",
  createdAt: "2026-12-01T12:00:00.000Z",
  modelVersion: "0.1.1",
  parameters: { ...DEFAULT_PARAMETERS },
  results: simulateRespiration(DEFAULT_PARAMETERS),
};

describe("experiment storage", () => {
  it("saves and reloads reproducible experiment snapshots", () => {
    const storage = createMemoryStorage();
    expect(saveExperimentRuns([sampleRun], storage)).toBe(true);
    expect(storage.values.has(EXPERIMENT_STORAGE_KEY)).toBe(true);
    expect(loadExperimentRuns(storage)).toEqual([sampleRun]);
  });

  it("returns an empty list when stored JSON is malformed", () => {
    const storage = createMemoryStorage();
    storage.setItem(EXPERIMENT_STORAGE_KEY, "{not-json");
    expect(loadExperimentRuns(storage)).toEqual([]);
  });

  it("filters entries that do not satisfy the minimum experiment shape", () => {
    const storage = createMemoryStorage();
    storage.setItem(
      EXPERIMENT_STORAGE_KEY,
      JSON.stringify([sampleRun, { id: "wrong", label: 4 }]),
    );
    expect(loadExperimentRuns(storage)).toEqual([sampleRun]);
  });

  it("exports the schema version, timestamp and complete experiment data", () => {
    const exported = JSON.parse(
      serializeExperimentRuns([sampleRun], "2026-12-01T12:30:00.000Z"),
    );
    expect(exported.schemaVersion).toBe(1);
    expect(exported.exportedAt).toBe("2026-12-01T12:30:00.000Z");
    expect(exported.experiments[0].parameters).toEqual(DEFAULT_PARAMETERS);
    expect(exported.experiments[0].results.modelStatus).toBe("SIMPLIFIED_MODEL");
  });

  it("reports storage failures instead of throwing", () => {
    const storage: StorageAdapter = {
      getItem: () => null,
      setItem: () => { throw new Error("Storage unavailable"); },
    };
    expect(saveExperimentRuns([sampleRun], storage)).toBe(false);
  });
});