export type SimulationStatus = "completed" | "cancelled" | "failed";
export interface SimulationModel<P extends Record<string,number>,S extends Record<string,number>> {
 id:string; version:string; name:string; description:string; parameters:P; initialState:S;
 step:(state:Readonly<S>,parameters:Readonly<P>,deltaTime:number)=>S;
}
export interface SimulationSnapshot<S extends Record<string,number>> { time:number; state:S }
export interface SimulationRun<S extends Record<string,number>> {
 schemaVersion:1; runId:string; modelId:string; modelVersion:string; status:SimulationStatus;
 startedAt:string; completedAt:string; timeStep:number; snapshots:SimulationSnapshot<S>[];
 provenance:{engine:"life-studio-core";engineVersion:string;inputParameters:Record<string,number>;assumptions:string[]};
}
