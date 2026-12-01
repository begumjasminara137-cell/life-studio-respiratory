import type { NumericState, SimulationCheckpoint, SimulationEvent, SimulationModel, SimulationRun } from "../types/simulation";
export const SIMULATION_ENGINE_VERSION="0.2.0";
function assertFiniteRecord(record:NumericState,label:string):void{for(const [key,value] of Object.entries(record))if(!Number.isFinite(value))throw new Error(label+' "'+key+'" must be finite.');}
export function createCheckpoint<P extends NumericState,S extends NumericState>(model:SimulationModel<P,S>,time:number,state:S,completedEventIds:string[]=[]):SimulationCheckpoint<S>{
 if(!Number.isFinite(time)||time<0)throw new Error("Checkpoint time must be finite and non-negative.");assertFiniteRecord(state,"Checkpoint state");
 return {schemaVersion:1,modelId:model.id,modelVersion:model.version,engineVersion:SIMULATION_ENGINE_VERSION,time,state:{...state},completedEventIds:[...completedEventIds],inputParameters:{...model.parameters},createdAt:new Date().toISOString()};
}
export function runSimulation<P extends NumericState,S extends NumericState>(model:SimulationModel<P,S>,options:{
 duration:number;timeStep:number;assumptions?:string[];runId?:string;events?:SimulationEvent<S>[];checkpointEvery?:number;resumeFrom?:SimulationCheckpoint<S>;
}):SimulationRun<S>{
 const {duration,timeStep}=options;
 if(!model.id.trim()||!model.version.trim())throw new Error("A simulation model requires an ID and version.");
 if(!Number.isFinite(duration)||duration<=0)throw new Error("Simulation duration must be positive and finite.");
 if(!Number.isFinite(timeStep)||timeStep<=0)throw new Error("Simulation time step must be positive and finite.");
 const steps=Math.ceil(duration/timeStep);if(steps>100000)throw new Error("Simulation exceeds the 100,000-step safety limit.");
 assertFiniteRecord(model.parameters,"Parameter");
 const resume=options.resumeFrom;
 if(resume&&(resume.modelId!==model.id||resume.modelVersion!==model.version))throw new Error("Checkpoint model identity or version does not match the selected model.");
 if(resume&&JSON.stringify(resume.inputParameters)!==JSON.stringify(model.parameters))throw new Error("Checkpoint parameters do not match the selected model parameters.");
 const startTime=resume?.time??0;let state={...(resume?.state??model.initialState)} as S;assertFiniteRecord(state,"Initial state");
 const completed=new Set(resume?.completedEventIds??[]);
 const events=[...(options.events??[])].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
 const eventIds=new Set<string>();
 for(const event of events){if(!event.id.trim()||!Number.isFinite(event.time)||event.time<0)throw new Error("Events require an ID and a non-negative finite time.");if(eventIds.has(event.id))throw new Error("Duplicate simulation event ID: "+event.id);eventIds.add(event.id);}
 const startedAt=new Date().toISOString();const snapshots:SimulationRun<S>["snapshots"]=[{time:startTime,state:{...state}}];const checkpoints:SimulationCheckpoint<S>[]=[];
 const endTime=startTime+duration;let elapsed=startTime;let stepCount=0;const checkpointEvery=options.checkpointEvery??0;
 if(!Number.isInteger(checkpointEvery)||checkpointEvery<0)throw new Error("checkpointEvery must be zero or a positive integer.");
 const applyDueEvents=(atTime:number):string[]=>{const applied:string[]=[];for(const event of events){if(!completed.has(event.id)&&event.time<=atTime+1e-10){const next=event.apply(Object.freeze({...state}));assertFiniteRecord(next,"Event state");state={...next} as S;completed.add(event.id);applied.push(event.id);}}return applied;};
 const initialEvents=applyDueEvents(startTime);if(initialEvents.length)snapshots[0]={time:startTime,state:{...state},eventIds:initialEvents};
 while(elapsed<endTime-1e-10){
  if(stepCount>=100000)throw new Error("Simulation exceeds the 100,000-step safety limit after event subdivision.");
  let dt=Math.min(timeStep,endTime-elapsed);
  const nextEvent=events.find(event=>!completed.has(event.id)&&event.time>elapsed+1e-10&&event.time<elapsed+dt-1e-10);
  if(nextEvent)dt=nextEvent.time-elapsed;
  if(dt<=0)break;
  const next=model.step(Object.freeze({...state}),Object.freeze({...model.parameters}),dt);assertFiniteRecord(next,"Simulation state");state={...next} as S;elapsed+=dt;stepCount+=1;
  const applied=applyDueEvents(elapsed);snapshots.push({time:elapsed,state:{...state},...(applied.length?{eventIds:applied}:{})});
  if(checkpointEvery>0&&stepCount%checkpointEvery===0)checkpoints.push(createCheckpoint(model,elapsed,state,[...completed]));
 }
 checkpoints.push(createCheckpoint(model,elapsed,state,[...completed]));
 return {schemaVersion:1,runId:options.runId??model.id+"-"+Date.now(),modelId:model.id,modelVersion:model.version,status:"completed",startedAt,completedAt:new Date().toISOString(),startTime,endTime:elapsed,timeStep,snapshots,checkpoints,appliedEventIds:[...completed],provenance:{engine:"life-studio-core",engineVersion:SIMULATION_ENGINE_VERSION,inputParameters:{...model.parameters},assumptions:[...(options.assumptions??[])]}};
}
export const DEMO_DIFFUSION_MODEL:SimulationModel<{transferCoefficient:number;sourceConcentration:number;destinationConcentration:number},{source:number;destination:number}>={
 id:"demo:two-compartment-exchange",version:"1.1.0",name:"Two-compartment exchange demonstration",description:"Dimensionless teaching model showing exchange toward equilibrium; not a physiological transfer model.",domain:"general",tags:["demonstration","exchange","dimensionless"],
 parameters:{transferCoefficient:0.2,sourceConcentration:1,destinationConcentration:0},initialState:{source:1,destination:0},
 step:(state,p,dt)=>{const gradient=state.source-state.destination;const transfer=Math.min(Math.abs(gradient)/2,p.transferCoefficient*gradient*dt);return {source:state.source-transfer,destination:state.destination+transfer};}
};
