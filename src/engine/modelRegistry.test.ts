import {describe,expect,it} from "vitest";
import type {SimulationModel} from "../types/simulation";
import {DEMO_DIFFUSION_MODEL} from "./simulationEngine";
import {SimulationModelRegistry} from "./modelRegistry";

describe("SimulationModelRegistry",()=>{
 it("registers, retrieves and describes models",()=>{const r=new SimulationModelRegistry();r.register(DEMO_DIFFUSION_MODEL);expect(r.size).toBe(1);expect(r.get(DEMO_DIFFUSION_MODEL.id)?.version).toBe("1.1.0");expect(r.findByDomain("GENERAL")).toHaveLength(1);});
 it("rejects duplicate IDs and invalid parameters",()=>{const r=new SimulationModelRegistry();r.register(DEMO_DIFFUSION_MODEL);expect(()=>r.register(DEMO_DIFFUSION_MODEL)).toThrow(/Duplicate/);const invalid={...DEMO_DIFFUSION_MODEL,id:"invalid:model",parameters:{...DEMO_DIFFUSION_MODEL.parameters,transferCoefficient:Number.NaN}};expect(()=>r.register(invalid)).toThrow(/finite/);});
 const pressureModel:SimulationModel<{pressure:number},{value:number}>={
  id:"test:pressure",version:"1.0.0",name:"Pressure parameter test",description:"Registry validation fixture.",domain:"test",tags:[],
  parameters:{pressure:12},initialState:{value:0},step:state=>({value:state.value}),
  parameterSchema:[{key:"pressure",label:"Pressure",unit:"mmHg",dimension:"pressure",min:0,max:100}]
 };
 it("validates declared units and parameter bounds",()=>{
  const r=new SimulationModelRegistry();r.register(pressureModel);
  expect(r.describe()[0].parameterSchema[0].unit).toBe("mmHg");
  expect(()=>r.register({...pressureModel,id:"test:wrong-unit",parameterSchema:[{...pressureModel.parameterSchema![0],unit:"mL"}]})).toThrow(/expects pressure/);
  expect(()=>r.register({...pressureModel,id:"test:out-of-range",parameters:{pressure:120}})).toThrow(/exceeds its maximum/);
 });
 it("rejects duplicate and missing parameter schema keys",()=>{
  const schema=pressureModel.parameterSchema![0];
  expect(()=>new SimulationModelRegistry().register({...pressureModel,id:"test:duplicate",parameterSchema:[schema,schema]})).toThrow(/Duplicate parameter/);
  expect(()=>new SimulationModelRegistry().register({...pressureModel,id:"test:missing",parameterSchema:[{...schema,key:"missing"}]})).toThrow(/missing model parameter/);
 });
});
