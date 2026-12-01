import type { SimulationModel, SimulationRun } from "../types/simulation";
export const SIMULATION_ENGINE_VERSION="0.1.0";
function assertFiniteRecord(record:Record<string,number>,label:string):void{
 for(const [key,value] of Object.entries(record))if(!Number.isFinite(value))throw new Error(label+' "'+key+'" must be finite.');
}
export function runSimulation<P extends Record<string,number>,S extends Record<string,number>>(
 model:SimulationModel<P,S>,options:{duration:number;timeStep:number;assumptions?:string[];runId?:string}
):SimulationRun<S>{
 const {duration,timeStep}=options;
 if(!model.id.trim()||!model.version.trim())throw new Error("A simulation model requires an ID and version.");
 if(!Number.isFinite(duration)||duration<=0)throw new Error("Simulation duration must be positive and finite.");
 if(!Number.isFinite(timeStep)||timeStep<=0)throw new Error("Simulation time step must be positive and finite.");
 const steps=Math.ceil(duration/timeStep);if(steps>100000)throw new Error("Simulation exceeds the 100,000-step safety limit.");
 assertFiniteRecord(model.parameters,"Parameter");assertFiniteRecord(model.initialState,"Initial state");
 const startedAt=new Date().toISOString();const snapshots:SimulationRun<S>["snapshots"]=[{time:0,state:{...model.initialState}}];
 let state={...model.initialState};let elapsed=0;
 for(let i=0;i<steps;i++){
  const dt=Math.min(timeStep,duration-elapsed);
  const next=model.step(Object.freeze({...state}),Object.freeze({...model.parameters}),dt);
  assertFiniteRecord(next,"Simulation state");state={...next};elapsed=Math.min(duration,elapsed+dt);snapshots.push({time:elapsed,state:{...state}});
 }
 return {schemaVersion:1,runId:options.runId??model.id+"-"+Date.now(),modelId:model.id,modelVersion:model.version,status:"completed",startedAt,completedAt:new Date().toISOString(),timeStep,snapshots,provenance:{engine:"life-studio-core",engineVersion:SIMULATION_ENGINE_VERSION,inputParameters:{...model.parameters},assumptions:[...(options.assumptions??[])]}};
}
export const DEMO_DIFFUSION_MODEL:SimulationModel<{transferCoefficient:number;sourceConcentration:number;destinationConcentration:number},{source:number;destination:number}>={
 id:"demo:two-compartment-exchange",version:"1.0.0",name:"Two-compartment exchange demonstration",
 description:"Dimensionless teaching model showing exchange toward equilibrium; not a physiological transfer model.",
 parameters:{transferCoefficient:0.2,sourceConcentration:1,destinationConcentration:0},initialState:{source:1,destination:0},
 step:(state,p,dt)=>{const gradient=state.source-state.destination;const transfer=Math.min(Math.abs(gradient)/2,p.transferCoefficient*gradient*dt);return {source:state.source-transfer,destination:state.destination+transfer};}
};
