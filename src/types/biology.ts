export type BiologicalLevel = "atom" | "molecule" | "macromolecule" | "molecular_complex" | "organelle" | "cell" | "tissue" | "organ" | "organ_system" | "organism";
export type BiologicalEntityKind = "chemical_species" | "biomolecule" | "cellular_structure" | "cell_type" | "tissue_type" | "anatomical_structure" | "system" | "organism";
export type DataOrigin = "curated_reference" | "user_defined" | "synthetic_model" | "imported_dataset";
export interface Quantity { value: number; unit: string }
export type BiologicalAttribute = string | number | boolean | Quantity | string[];
export interface BiologicalEntity {
  id: string; name: string; level: BiologicalLevel; kind: BiologicalEntityKind; description: string;
  parentIds: string[]; childIds: string[]; attributes: Record<string, BiologicalAttribute>;
  tags: string[]; origin: DataOrigin; version: number;
}
export type BiologicalProcessKind = "transport" | "diffusion" | "binding" | "catalysis" | "signalling" | "gene_expression" | "metabolism" | "mechanical" | "cell_division";
export interface BiologicalProcess {
  id: string; name: string; kind: BiologicalProcessKind; participantIds: string[];
  description: string; directionality: "reversible" | "forward" | "context_dependent"; origin: DataOrigin;
}
export interface BiologicalRegistrySnapshot { schemaVersion: 1; entities: BiologicalEntity[]; processes: BiologicalProcess[] }
