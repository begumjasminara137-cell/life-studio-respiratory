import {describe,expect,it} from "vitest";
import {DEMO_DIFFUSION_MODEL,runSimulation} from "./simulationEngine";
describe("shared simulation engine",()=>{
 it("records deterministic time snapshots",()=>{const r=runSimulation(DEMO_DIFFUSION_MODEL,{duration:2,timeStep:0.5});expect(r.status).toBe("completed");expect(r.snapshots).toHaveLength(5);expect(r.snapshots[0].time).toBe(0);expect(r.snapshots.at(-1)?.time).toBe(2);expect(r.snapshots.at(-1)!.state.source).toBeLessThan(1);expect(r.provenance.engine).toBe("life-studio-core");});
 it("rejects invalid durations and steps",()=>{expect(()=>runSimulation(DEMO_DIFFUSION_MODEL,{duration:0,timeStep:1})).toThrow(/duration/);expect(()=>runSimulation(DEMO_DIFFUSION_MODEL,{duration:1,timeStep:0})).toThrow(/time step/);});
 it("limits runaway simulation sizes",()=>{expect(()=>runSimulation(DEMO_DIFFUSION_MODEL,{duration:100001,timeStep:1})).toThrow(/100,000/);});
 it("rejects non-finite states",()=>{const broken={...DEMO_DIFFUSION_MODEL,step:()=>({source:Number.NaN,destination:0})};expect(()=>runSimulation(broken,{duration:1,timeStep:1})).toThrow(/finite/);});
});
