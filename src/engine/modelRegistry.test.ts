import {describe,expect,it} from "vitest";
import {DEMO_DIFFUSION_MODEL} from "./simulationEngine";
import {SimulationModelRegistry} from "./modelRegistry";

describe("SimulationModelRegistry",()=>{
 it("registers, retrieves and describes models",()=>{const r=new SimulationModelRegistry();r.register(DEMO_DIFFUSION_MODEL);expect(r.size).toBe(1);expect(r.get(DEMO_DIFFUSION_MODEL.id)?.version).toBe("1.1.0");expect(r.findByDomain("GENERAL")).toHaveLength(1);});
 it("rejects duplicate IDs and invalid parameters",()=>{const r=new SimulationModelRegistry();r.register(DEMO_DIFFUSION_MODEL);expect(()=>r.register(DEMO_DIFFUSION_MODEL)).toThrow(/Duplicate/);const invalid={...DEMO_DIFFUSION_MODEL,id:"invalid:model",parameters:{transferCoefficient:Number.NaN}};expect(()=>r.register(invalid)).toThrow(/finite/);});
 it("validates declared units and parameter bounds",()=>{
  const r=new SimulationModelRegistry();
  const model={...DEMO_DIFFUSION_MODEL,id:"test:pressure",parameters:{pressure:12},parameterSchema:[{key:"pressure",label:"Pressure",unit:"mmHg",dimension:"pressure" as const,min:0,max:100}]};
  r.register(model);
  expect(r.describe()[0].parameterSchema[0].unit).toBe("mmHg");
  expect(()=>r.register({...model,id:"test:wrong-unit",parameterSchema:[{...model.parameterSchema[0],unit:"mL"}]})).toThrow(/expects pressure/);
  expect(()=>r.register({...model,id:"test:out-of-range",parameters:{pressure:120}})).toThrow(/exceeds its maximum/);
 });
 it("rejects duplicate and missing parameter schema keys",()=>{
  const r=new SimulationModelRegistry();
  const schema=[{key:"pressure",label:"Pressure",unit:"Pa",dimension:"pressure" as const}];
  const model={...DEMO_DIFFUSION_MODEL,id:"test:schema",parameters:{pressure:2},parameterSchema:schema};
  expect(()=>r.register({...model,parameterSchema:[...schema,...schema]})).toThrow(/Duplicate parameter/);
  expect(()=>r.register({...model,id:"test:missing",parameterSchema:[{...schema[0],key:"missing"}]})).toThrow(/missing model parameter/);
 });
});
