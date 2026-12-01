import type { BiologicalEntity, BiologicalProcess, BiologicalRegistrySnapshot } from "../types/biology";
export class BiologicalRegistry {
 private readonly entities = new Map<string,BiologicalEntity>();
 private readonly processes = new Map<string,BiologicalProcess>();
 constructor(entities:BiologicalEntity[]=[],processes:BiologicalProcess[]=[]){for(const e of entities)this.registerEntity(e);for(const p of processes)this.registerProcess(p);this.validateRelationships();}
 registerEntity(entity:BiologicalEntity):void{
  if(!entity.id.trim()||!entity.name.trim())throw new Error("Biological entities require non-empty IDs and names.");
  if(this.entities.has(entity.id))throw new Error("Duplicate biological entity ID: "+entity.id);
  if(!Number.isInteger(entity.version)||entity.version<1)throw new Error("Entity version must be a positive integer.");
  this.entities.set(entity.id,structuredClone(entity));
 }
 registerProcess(process:BiologicalProcess):void{
  if(!process.id.trim()||!process.name.trim())throw new Error("Biological processes require non-empty IDs and names.");
  if(this.processes.has(process.id))throw new Error("Duplicate biological process ID: "+process.id);
  this.processes.set(process.id,structuredClone(process));
 }
 getEntity(id:string):BiologicalEntity|undefined{const v=this.entities.get(id);return v?structuredClone(v):undefined;}
 getProcess(id:string):BiologicalProcess|undefined{const v=this.processes.get(id);return v?structuredClone(v):undefined;}
 listEntities():BiologicalEntity[]{return [...this.entities.values()].map(v=>structuredClone(v));}
 listProcesses():BiologicalProcess[]{return [...this.processes.values()].map(v=>structuredClone(v));}
 byLevel(level:BiologicalEntity["level"]):BiologicalEntity[]{return this.listEntities().filter(v=>v.level===level);}
 snapshot():BiologicalRegistrySnapshot{return {schemaVersion:1,entities:this.listEntities(),processes:this.listProcesses()};}
 private validateRelationships():void{
  for(const e of this.entities.values()){
   for(const id of [...e.parentIds,...e.childIds])if(!this.entities.has(id))throw new Error('Entity "'+e.id+'" references missing entity "'+id+'".');
   for(const id of e.parentIds)if(!this.entities.get(id)?.childIds.includes(e.id))throw new Error("Parent/child relationship mismatch.");
   for(const id of e.childIds)if(!this.entities.get(id)?.parentIds.includes(e.id))throw new Error("Parent/child relationship mismatch.");
  }
  for(const p of this.processes.values())for(const id of p.participantIds)if(!this.entities.has(id))throw new Error('Process "'+p.id+'" references missing participant "'+id+'".');
 }
}
