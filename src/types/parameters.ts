import type { PhysicalDimension } from "./units";

export interface SimulationParameterDefinition {
 key: string;
 label: string;
 unit: string;
 dimension: PhysicalDimension;
 description?: string;
 required?: boolean;
 min?: number;
 max?: number;
}
