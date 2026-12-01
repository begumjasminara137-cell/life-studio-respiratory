import {describe,expect,it} from "vitest";
import {DEMO_DIFFUSION_MODEL} from "./simulationEngine";
import {SimulationModelRegistry} from "./modelRegistry";
describe("SimulationModelRegistry",()=>{
 it("registers, retrieves and describes models",()=>{const r=new SimulationModelRegistry();r.register(DEMO_DIFFUSION_MODEL);expect(r.size).toBe(1);expect(r.get(DEMO_DIFFUSION_MODEL.id)?.version).toBe("1.1.0");expect(r.findByDomain("GENERAL")).toHaveLength(1);});
 it("rejects duplicate IDs and invalid parameters",()=>{const r=new SimulationModelRegistry();r.register(DEMO_DIFFUSION_MODEL);expect(()=>r.register(DEMO_DIFFUSION_MODEL)).toThrow(/Duplicate/);const invalid={...DEMO_DIFFUSION_MODEL,id:"invalid:model",parameters:{transferCoefficient:Number.NaN}};expect(()=>r.register(invalid)).toThrow(/finite/);});
});
