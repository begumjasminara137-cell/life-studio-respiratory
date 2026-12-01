import type { NumericState, SimulationModel } from "../types/simulation";
import type { SimulationParameterDefinition } from "../types/parameters";
import { defaultUnitRegistry, UnitRegistry } from "./unitSystem";

export interface ModelDescriptor {
 id:string; version:string; name:string; description:string; domain:string; tags:string[];
 parameterSchema:SimulationParameterDefinition[];
}
type AnyModel=SimulationModel<NumericState,NumericState>;

export class SimulationModelRegistry {
 private readonly models=new Map<string,AnyModel>();
 constructor(private readonly units:UnitRegistry=defaultUnitRegistry){}
 register<P extends NumericState,S extends NumericState>(model:SimulationModel<P,S>):void{
  if(!model.id.trim()||!model.version.trim()||!model.name.trim())throw new Error("A model requires a non-empty ID, version and name.");
  if(this.models.has(model.id))throw new Error("Duplicate simulation model ID: "+model.id);
  for(const [key,value] of Object.entries(model.parameters))if(!Number.isFinite(value))throw new Error('Model parameter "'+key+'" must be finite.');
  for(const [key,value] of Object.entries(model.initialState))if(!Number.isFinite(value))throw new Error('Initial state "'+key+'" must be finite.');
  const schema=model.parameterSchema??[];
  const seen=new Set<string>();
  for(const definition of schema){
   if(!definition.key.trim()||!definition.label.trim())throw new Error("Parameter definitions require a key and label.");
   if(seen.has(definition.key))throw new Error("Duplicate parameter definition: "+definition.key);
   seen.add(definition.key);
   if(!(definition.key in model.parameters))throw new Error("Parameter schema references missing model parameter: "+definition.key);
   const unit=this.units.get(definition.unit);
   if(!unit)throw new Error("Unknown unit for parameter "+definition.key+": "+definition.unit);
   if(unit.dimension!==definition.dimension)throw new Error("Parameter "+definition.key+" expects "+definition.dimension+" but unit "+definition.unit+" has dimension "+unit.dimension+".");
   if(definition.min!==undefined&&!Number.isFinite(definition.min))throw new Error("Parameter minimum must be finite: "+definition.key);
   if(definition.max!==undefined&&!Number.isFinite(definition.max))throw new Error("Parameter maximum must be finite: "+definition.key);
   if(definition.min!==undefined&&definition.max!==undefined&&definition.min>definition.max)throw new Error("Parameter minimum exceeds maximum: "+definition.key);
   const value=model.parameters[definition.key];
   if(definition.min!==undefined&&value<definition.min)throw new Error("Parameter "+definition.key+" is below its minimum.");
   if(definition.max!==undefined&&value>definition.max)throw new Error("Parameter "+definition.key+" exceeds its maximum.");
  }
  this.models.set(model.id,model as unknown as AnyModel);
 }
 get<P extends NumericState=NumericState,S extends NumericState=NumericState>(id:string):SimulationModel<P,S>|undefined{return this.models.get(id) as SimulationModel<P,S>|undefined;}
 describe():ModelDescriptor[]{return [...this.models.values()].map(({id,version,name,description,domain,tags,parameterSchema})=>({id,version,name,description,domain,tags:[...tags],parameterSchema:(parameterSchema??[]).map(item=>({...item}))}));}
 findByDomain(domain:string):ModelDescriptor[]{return this.describe().filter(model=>model.domain.toLowerCase()===domain.toLowerCase());}
 has(id:string):boolean{return this.models.has(id);}
 get size():number{return this.models.size;}
}
