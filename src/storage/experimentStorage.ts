import type { ExperimentExport, ExperimentRun } from "../types/experiments";

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const EXPERIMENT_STORAGE_KEY =
  "life-studio:respiratory:experiments:v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExperimentRun(value: unknown): value is ExperimentRun {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.label === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.modelVersion === "string" &&
    isRecord(value.parameters) &&
    isRecord(value.results) &&
    value.results.modelStatus === "SIMPLIFIED_MODEL"
  );
}

/**
 * Load saved model runs. Invalid or unavailable stored data is ignored safely.
 * Only application experiment snapshots are stored; no patient records belong here.
 */
export function loadExperimentRuns(storage: StorageAdapter): ExperimentRun[] {
  try {
    const raw = storage.getItem(EXPERIMENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isExperimentRun);
  } catch {
    return [];
  }
}

export function saveExperimentRuns(
  runs: ExperimentRun[],
  storage: StorageAdapter,
): boolean {
  try {
    storage.setItem(EXPERIMENT_STORAGE_KEY, JSON.stringify(runs));
    return true;
  } catch {
    return false;
  }
}

export function serializeExperimentRuns(
  runs: ExperimentRun[],
  exportedAt = new Date().toISOString(),
): string {
  const payload: ExperimentExport = {
    schemaVersion: 1,
    application: "LIFE STUDIO Respiratory System Studio",
    exportedAt,
    experiments: runs,
  };
  return JSON.stringify(payload, null, 2);
}