import {describe,expect,it} from "vitest";
import {CORE_BIOLOGICAL_ENTITIES,CORE_BIOLOGICAL_PROCESSES} from "../data/biologicalCatalog";
import {BiologicalRegistry} from "./biologicalRegistry";
describe("BiologicalRegistry",()=>{
 it("loads the multiscale starter catalogue",()=>{const r=new BiologicalRegistry(CORE_BIOLOGICAL_ENTITIES,CORE_BIOLOGICAL_PROCESSES);expect(r.byLevel("molecule")).toHaveLength(2);expect(r.getEntity("organ:lung")?.name).toBe("Lung");expect(r.listProcesses()).toHaveLength(5);expect(r.byLevel("organelle")).toHaveLength(8);expect(r.getEntity("organelle:nucleus")?.parentIds).toContain("cell:generic-eukaryotic");});
 it("rejects duplicate IDs",()=>{const r=new BiologicalRegistry();r.registerEntity(CORE_BIOLOGICAL_ENTITIES[0]);expect(()=>r.registerEntity(CORE_BIOLOGICAL_ENTITIES[0])).toThrow(/Duplicate/);});
 it("rejects dangling hierarchy links",()=>{const e={...CORE_BIOLOGICAL_ENTITIES[0],childIds:["missing"]};expect(()=>new BiologicalRegistry([e])).toThrow(/missing entity/);});
 it("returns defensive copies",()=>{const r=new BiologicalRegistry(CORE_BIOLOGICAL_ENTITIES);const e=r.getEntity("molecule:oxygen")!;e.name="Changed";expect(r.getEntity("molecule:oxygen")?.name).toBe("Molecular oxygen");});
});
