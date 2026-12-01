import { useMemo, useState } from "react";
import { CORE_BIOLOGICAL_ENTITIES, CORE_BIOLOGICAL_PROCESSES } from "../data/biologicalCatalog";
import { BiologicalRegistry } from "../engine/biologicalRegistry";
import { DEMO_DIFFUSION_MODEL, runSimulation } from "../engine/simulationEngine";
import { SimulationModelRegistry } from "../engine/modelRegistry";
import { defaultUnitRegistry } from "../engine/unitSystem";
import type { BiologicalLevel } from "../types/biology";

const LEVELS: BiologicalLevel[] = ["atom","molecule","macromolecule","molecular_complex","organelle","cell","tissue","organ","organ_system","organism"];
const registry = new BiologicalRegistry(CORE_BIOLOGICAL_ENTITIES, CORE_BIOLOGICAL_PROCESSES);
const modelRegistry = new SimulationModelRegistry();
modelRegistry.register(DEMO_DIFFUSION_MODEL);

export function FoundationPage() {
 const [level,setLevel]=useState<BiologicalLevel>("molecule");
 const [runDemo,setRunDemo]=useState(false);
 const entities=useMemo(()=>registry.byLevel(level),[level]);
 const simulation=useMemo(()=>runDemo?runSimulation(DEMO_DIFFUSION_MODEL,{duration:5,timeStep:0.25,assumptions:["Dimensionless concentrations","Closed two-compartment teaching example","No biological or clinical calibration"]}):null,[runDemo]);
 const levelLabel=(value:string)=>value.replaceAll("_"," ");
 return <div className="page-stack">
  <section className="page-intro"><span className="eyebrow accent-eyebrow">PLATFORM FOUNDATION / DOMAIN CORE</span><h2>One biological model. Every scale.</h2><p>The shared LIFE STUDIO foundation gives every studio the same biological identities, relationships, process definitions and simulation contracts.</p></section>
  <div className="foundation-stats">
   <article className="foundation-stat"><strong>{CORE_BIOLOGICAL_ENTITIES.length}</strong><span>STARTER ENTITIES</span></article>
   <article className="foundation-stat"><strong>{CORE_BIOLOGICAL_PROCESSES.length}</strong><span>PROCESS DEFINITIONS</span></article>
   <article className="foundation-stat"><strong>{LEVELS.length}</strong><span>ORGANISATION LEVELS</span></article>
   <article className="foundation-stat"><strong>0.2.0</strong><span>CORE ENGINE</span></article>
  </div>
  <section className="panel foundation-panel">
   <div className="panel-heading"><div><span className="eyebrow">UNIVERSAL BIOLOGICAL OBJECT MODEL</span><h3>Explore the hierarchy</h3></div><span className="subtle-badge">SHARED REGISTRY</span></div>
   <div className="foundation-levels">{LEVELS.map((item,index)=><button key={item} className={level===item?"is-selected":""} onClick={()=>setLevel(item)}><small>{String(index+1).padStart(2,"0")}</small>{levelLabel(item)}</button>)}</div>
   <div className="foundation-entity-list">{entities.length?entities.map(entity=><article className="foundation-entity" key={entity.id}><div><strong>{entity.name}</strong><small>{entity.id} · {entity.kind.replaceAll("_"," ")}</small><p>{entity.description}</p></div><span className="subtle-badge">{entity.origin.replaceAll("_"," ")}</span></article>):<div className="empty-state"><strong>No starter entries at this scale yet</strong><p>The schema supports this level; the curated catalogue will grow as each studio is built.</p></div>}</div>
  </section>
  <section className="panel foundation-panel">
   <div className="panel-heading"><div><span className="eyebrow">BIOLOGICAL PROCESS GRAPH</span><h3>Cross-scale processes</h3></div><span className="subtle-badge">{CORE_BIOLOGICAL_PROCESSES.length} REGISTERED</span></div>
   {CORE_BIOLOGICAL_PROCESSES.map(process=><article className="foundation-process" key={process.id}><div><strong>{process.name}</strong><small>{process.kind.replaceAll("_"," ")} · {process.directionality}</small><p>{process.description}</p></div><span>{process.participantIds.length} participants</span></article>)}
  </section>
  <section className="panel foundation-panel">
   <div className="panel-heading"><div><span className="eyebrow">MODEL REGISTRY</span><h3>Available simulation models</h3></div><span className="subtle-badge">{modelRegistry.size} REGISTERED</span></div>
   {modelRegistry.describe().map(model=><article className="foundation-process" key={model.id}><div><strong>{model.name}</strong><small>{model.id} · v{model.version} · {model.domain}</small><p>{model.description}</p></div><span>{model.tags.join(" · ")}</span></article>)}
  </section>
  <section className="panel foundation-panel">
   <div className="panel-heading"><div><span className="eyebrow">UNIVERSAL SIMULATION CORE</span><h3>Run the core demonstration</h3></div><span className="subtle-badge">DETERMINISTIC / FIXED STEP</span></div>
   <p className="foundation-copy">This dimensionless two-compartment example verifies that a model can provide state, parameters and a time-step function to the shared engine. It is not a physiological model.</p>
   <button className="primary-button" onClick={()=>setRunDemo(value=>!value)}>{runDemo?"Reset demonstration":"Run 5-unit demonstration"}</button>
   {simulation&&<div className="foundation-run"><div className="result-row"><span>Snapshots</span><strong>{simulation.snapshots.length}</strong></div><div className="result-row"><span>Final source state</span><strong>{simulation.snapshots.at(-1)?.state.source.toFixed(4)}</strong></div><div className="result-row"><span>Final destination state</span><strong>{simulation.snapshots.at(-1)?.state.destination.toFixed(4)}</strong></div><div className="result-row"><span>Provenance</span><strong>{simulation.provenance.engine} / {simulation.modelVersion}</strong></div><p className="panel-footnote">Run ID: {simulation.runId}. Input parameters, model version, engine version, assumptions and time snapshots are retained in the returned run object.</p></div>}
  </section>
  <section className="panel foundation-panel">\n   <div className="panel-heading"><div><span className="eyebrow">DIMENSIONAL UNIT SYSTEM</span><h3>Unit-aware quantities</h3></div><span className="subtle-badge">{defaultUnitRegistry.list().length} UNITS</span></div>\n   <div className="foundation-run"><div className="result-row"><span>Pressure conversion</span><strong>760 mmHg = {defaultUnitRegistry.convert({value:760,unit:"mmHg"},"kPa").value.toFixed(3)} kPa</strong></div><div className="result-row"><span>Volume conversion</span><strong>500 mL = {defaultUnitRegistry.convert({value:500,unit:"mL"},"L").value.toFixed(3)} L</strong></div><div className="result-row"><span>Temperature conversion</span><strong>0 °C = {defaultUnitRegistry.convert({value:0,unit:"°C"},"K").value.toFixed(2)} K</strong></div><p className="panel-footnote">Conversions are allowed only within matching physical dimensions. Unit definitions and conversion factors are centralised in the shared core.</p></div>\n  </section>\n  <section className="formula-card"><span className="eyebrow">ARCHITECTURE RULE</span><div className="formula">Shared identity → Shared process → Shared engine → Studio interface</div><p>Respiratory, cell, molecular, tissue and future organ studios must use these common contracts rather than creating incompatible parallel data models.</p></section>
 </div>;
}
