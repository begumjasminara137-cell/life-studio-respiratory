import type { PhysicalDimension, PhysicalQuantity, UnitDefinition } from "../types/units";

export const SI_UNITS: UnitDefinition[] = [
 {symbol:"Pa",name:"pascal",dimension:"pressure",scaleToBase:1,offsetToBase:0},
 {symbol:"kPa",name:"kilopascal",dimension:"pressure",scaleToBase:1000,offsetToBase:0},
 {symbol:"mmHg",name:"millimetre of mercury",dimension:"pressure",scaleToBase:133.322387415,offsetToBase:0},
 {symbol:"m3",name:"cubic metre",dimension:"volume",scaleToBase:1,offsetToBase:0},
 {symbol:"L",name:"litre",dimension:"volume",scaleToBase:0.001,offsetToBase:0},
 {symbol:"mL",name:"millilitre",dimension:"volume",scaleToBase:0.000001,offsetToBase:0},
 {symbol:"s",name:"second",dimension:"time",scaleToBase:1,offsetToBase:0},
 {symbol:"min",name:"minute",dimension:"time",scaleToBase:60,offsetToBase:0},
 {symbol:"m",name:"metre",dimension:"length",scaleToBase:1,offsetToBase:0},
 {symbol:"cm",name:"centimetre",dimension:"length",scaleToBase:0.01,offsetToBase:0},
 {symbol:"kg",name:"kilogram",dimension:"mass",scaleToBase:1,offsetToBase:0},
 {symbol:"g",name:"gram",dimension:"mass",scaleToBase:0.001,offsetToBase:0},
 {symbol:"mol",name:"mole",dimension:"amount",scaleToBase:1,offsetToBase:0},
 {symbol:"mmol",name:"millimole",dimension:"amount",scaleToBase:0.001,offsetToBase:0},
 {symbol:"mol/L",name:"mole per litre",dimension:"concentration",scaleToBase:1000,offsetToBase:0},
 {symbol:"mmol/L",name:"millimole per litre",dimension:"concentration",scaleToBase:1,offsetToBase:0},
 {symbol:"m3/s",name:"cubic metre per second",dimension:"volume_flow",scaleToBase:1,offsetToBase:0},
 {symbol:"L/min",name:"litre per minute",dimension:"volume_flow",scaleToBase:0.001/60,offsetToBase:0},
 {symbol:"mL/s",name:"millilitre per second",dimension:"volume_flow",scaleToBase:0.000001,offsetToBase:0},
 {symbol:"K",name:"kelvin",dimension:"temperature",scaleToBase:1,offsetToBase:0},
 {symbol:"°C",name:"degree Celsius",dimension:"temperature",scaleToBase:1,offsetToBase:273.15},
];

export class UnitRegistry {
 private readonly units=new Map<string,UnitDefinition>();
 constructor(definitions:UnitDefinition[]=SI_UNITS){for(const unit of definitions)this.register(unit);}
 register(unit:UnitDefinition):void{
  if(!unit.symbol.trim()||!unit.name.trim())throw new Error("A unit requires a symbol and name.");
  if(this.units.has(unit.symbol))throw new Error("Duplicate unit symbol: "+unit.symbol);
  if(!Number.isFinite(unit.scaleToBase)||unit.scaleToBase<=0||!Number.isFinite(unit.offsetToBase))throw new Error("Unit conversion factors must be finite and scale must be positive.");
  this.units.set(unit.symbol,{...unit});
 }
 get(symbol:string):UnitDefinition|undefined{const unit=this.units.get(symbol);return unit?{...unit}:undefined;}
 list(dimension?:PhysicalDimension):UnitDefinition[]{return [...this.units.values()].filter(unit=>!dimension||unit.dimension===dimension).map(unit=>({...unit}));}
 convert(quantity:PhysicalQuantity,targetSymbol:string):PhysicalQuantity{
  if(!Number.isFinite(quantity.value))throw new Error("Quantity value must be finite.");
  const source=this.units.get(quantity.unit),target=this.units.get(targetSymbol);
  if(!source)throw new Error("Unknown source unit: "+quantity.unit);
  if(!target)throw new Error("Unknown target unit: "+targetSymbol);
  if(source.dimension!==target.dimension)throw new Error("Incompatible dimensions: "+source.dimension+" cannot convert to "+target.dimension+".");
  const base=quantity.value*source.scaleToBase+source.offsetToBase;
  return {value:(base-target.offsetToBase)/target.scaleToBase,unit:target.symbol};
 }
 assertDimension(quantity:PhysicalQuantity,expected:PhysicalDimension):void{
  const unit=this.units.get(quantity.unit);
  if(!unit)throw new Error("Unknown unit: "+quantity.unit);
  if(unit.dimension!==expected)throw new Error("Expected "+expected+" but received "+unit.dimension+".");
  if(!Number.isFinite(quantity.value))throw new Error("Quantity value must be finite.");
 }
}
export const defaultUnitRegistry=new UnitRegistry();
