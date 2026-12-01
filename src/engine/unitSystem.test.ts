import {describe,expect,it} from "vitest";
import {UnitRegistry} from "./unitSystem";
describe("UnitRegistry",()=>{
 const units=new UnitRegistry();
 it("converts pressure between mmHg and kPa",()=>{expect(units.convert({value:760,unit:"mmHg"},"kPa").value).toBeCloseTo(101.325,2);});
 it("converts volume and flow units",()=>{expect(units.convert({value:500,unit:"mL"},"L").value).toBeCloseTo(0.5);expect(units.convert({value:1,unit:"L/min"},"m3/s").value).toBeCloseTo(1/60000);});
 it("handles affine temperature conversion",()=>{expect(units.convert({value:0,unit:"°C"},"K").value).toBeCloseTo(273.15);});
 it("rejects incompatible dimensions and unknown units",()=>{expect(()=>units.convert({value:1,unit:"L"},"mmHg")).toThrow(/Incompatible/);expect(()=>units.convert({value:1,unit:"unknown"},"L")).toThrow(/Unknown source/);});
 it("validates expected dimensions",()=>{expect(()=>units.assertDimension({value:20,unit:"mmHg"},"pressure")).not.toThrow();expect(()=>units.assertDimension({value:20,unit:"mL"},"pressure")).toThrow(/Expected/);});
 it("rejects invalid definitions",()=>{expect(()=>units.register({symbol:"bad",name:"bad",dimension:"length",scaleToBase:0,offsetToBase:0})).toThrow(/scale/);});
});
