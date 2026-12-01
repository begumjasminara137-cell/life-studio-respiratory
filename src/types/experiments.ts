import type { RespiratoryParameters, RespiratoryResults } from "./respiratory";

export interface ExperimentRun {
  id: number;
  label: string;
  createdAt: string;
  modelVersion: string;
  parameters: RespiratoryParameters;
  results: RespiratoryResults;
}

export interface ExperimentExport {
  schemaVersion: 1;
  application: "LIFE STUDIO Respiratory System Studio";
  exportedAt: string;
  experiments: ExperimentRun[];
}