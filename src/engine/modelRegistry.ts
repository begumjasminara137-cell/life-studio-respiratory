import type { NumericState, SimulationModel } from "../types/simulation";
export interface ModelDescriptor { id:string; version:string; name:string; description:string; domain:string; tags:string[] }
type AnyModel=SimulationModel<NumericState,NumericState>;
export class SimulationModelRegistry {
 private readonly models=new Map<string,AnyModel>();
 register<P extends NumericState,S extends NumericState>(model:SimulationModel<P,S>):void{
  if(!model.id.trim()||!model.version.trim()||!model.name.trim())throw new Error("A model requires a non-empty ID, version and name.");
  if(this.models.has(model.id))throw new Error("Duplicate simulation model ID: "+model.id);
  for(const [key,value] of Object.entries(model.parameters))if(!Number.isFinite(value))throw new Error('Model parameter "'+key+'" must be finite.');
  for(const [key,value] of Object.entries(model.initialState))if(!Number.isFinite(value))throw new Error('Initial state "'+key+'" must be finite.');
  this.models.set(model.id,model as unknown as AnyModel);
 }
 get<P extends NumericState=NumericState,S extends NumericState=NumericState>(id:string):SimulationModel<P,S>|undefined{return this.models.get(id) as SimulationModel<P,S>|undefined;}
 describe():ModelDescriptor[]{return [...this.models.values()].map(({id,version,name,description,domain,tags})=>({id,version,name,description,domain,tags:[...tags]}));}
 findByDomain(domain:string):ModelDescriptor[]{return this.describe().filter(model=>model.domain.toLowerCase()===domain.toLowerCase());}
 has(id:string):boolean{return this.models.has(id);}
 get size():number{return this.models.size;}
}
