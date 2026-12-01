export type PhysicalDimension = "pressure" | "volume" | "time" | "length" | "mass" | "amount" | "concentration" | "volume_flow" | "temperature";
export interface UnitDefinition { symbol:string; name:string; dimension:PhysicalDimension; scaleToBase:number; offsetToBase:number }
export interface PhysicalQuantity { value:number; unit:string }
