import type { SimulationParameterDefinition } from "./parameters";

export type SimulationStatus = "completed" | "cancelled" | "failed";
export type NumericState = Record<string, number>;
export interface SimulationModel<P extends NumericState = NumericState, S extends NumericState = NumericState> {
 id:string; version:string; name:string; description:string; domain:string; tags:string[];
 parameters:P; parameterSchema?:SimulationParameterDefinition[]; initialState:S; step:(state:Readonly<S>,parameters:Readonly<P>,deltaTime:number)=>S;
}
export interface SimulationEvent<S extends NumericState = NumericState> { id:string; time:number; description:string; apply:(state:Readonly<S>)=>S }
export interface SimulationSnapshot<S extends NumericState> { time:number; state:S; eventIds?:string[] }
export interface SimulationCheckpoint<S extends NumericState> { schemaVersion:1; modelId:string; modelVersion:string; engineVersion:string; time:number; state:S; completedEventIds:string[]; inputParameters:NumericState; createdAt:string }
export interface SimulationRun<S extends NumericState> {
 schemaVersion:1; runId:string; modelId:string; modelVersion:string; status:SimulationStatus;
 startedAt:string; completedAt:string; startTime:number; endTime:number; timeStep:number;
 snapshots:SimulationSnapshot<S>[]; checkpoints:SimulationCheckpoint<S>[]; appliedEventIds:string[];
 provenance:{engine:"life-studio-core";engineVersion:string;inputParameters:NumericState;assumptions:string[]};
}
