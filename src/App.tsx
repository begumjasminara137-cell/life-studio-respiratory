import { useEffect, useMemo, useState } from "react";
import { FlowWave } from "./components/FlowWave";
import { CellStudio } from "./components/CellStudio";
import { FoundationPage } from "./components/FoundationPage";
import { MetricCard } from "./components/MetricCard";
import { MechanicsLab } from "./components/MechanicsLab";
import { DiffusionLab } from "./components/DiffusionLab";
import { ParameterSlider } from "./components/ParameterSlider";
import { RespiratoryScene } from "./components/RespiratoryScene";
import { DEFAULT_PARAMETERS, PARAMETER_DEFINITIONS } from "./data/defaultParameters";
import { simulateRespiration } from "./engine/respiratoryEngine";
import { loadExperimentRuns, saveExperimentRuns, serializeExperimentRuns } from "./storage/experimentStorage";
import type { ExperimentRun } from "./types/experiments";
import type {
  ParameterDefinition,
  ParameterKey,
  RespiratoryParameters,
  RespiratoryResults,
} from "./types/respiratory";

type ViewKey = "cell" | "foundation" | "overview" | "anatomy" | "mechanics" | "gas" | "experiments" | "research";

const NAV_ITEMS: { key: ViewKey; label: string; symbol: string; group: string }[] = [
  { key: "foundation", label: "LIFE STUDIO Core", symbol: "◇", group: "CORE" },
  { key: "cell", label: "Cell Studio", symbol: "✳", group: "CELL STUDIO" },
  { key: "overview", label: "Overview", symbol: "◫", group: "RESPIRATORY STUDIO" },
  { key: "anatomy", label: "Anatomy explorer", symbol: "◎", group: "RESPIRATORY STUDIO" },
  { key: "mechanics", label: "Breathing mechanics", symbol: "↗", group: "PHYSIOLOGY" },
  { key: "gas", label: "Gas exchange", symbol: "⇄", group: "PHYSIOLOGY" },
  { key: "experiments", label: "Experiment lab", symbol: "⌁", group: "RESEARCH" },
  { key: "research", label: "Model & methods", symbol: "⌘", group: "RESEARCH" },
];

function format(value: number, digits = 1) {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}

function Header({ activeView }: { activeView: ViewKey }) {
  const current = NAV_ITEMS.find((item) => item.key === activeView);
  return (
    <header className="topbar">
      <div>
        <div className="breadcrumb">LIFE STUDIO <span>/</span> {activeView === "cell" || activeView === "foundation" ? "CELL & BIOLOGICAL CORE" : "RESPIRATORY SYSTEM"}</div>
        <h1>{current?.label ?? "Respiratory Studio"}</h1>
      </div>
      <div className="topbar-status">
        <span className="status-chip"><i /> MODEL READY</span>
        <span className="avatar-mark">LS</span>
      </div>
    </header>
  );
}

function Sidebar({
  activeView,
  onNavigate,
}: {
  activeView: ViewKey;
  onNavigate: (view: ViewKey) => void;
}) {
  const groups = ["CORE", "CELL STUDIO", "RESPIRATORY STUDIO", "PHYSIOLOGY", "RESEARCH"];
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-symbol">L</div>
        <div><strong>LIFE STUDIO</strong><small>COMPUTATIONAL BIOLOGY</small></div>
      </div>
      <div className="sidebar-project">
        <span className="project-kicker">ACTIVE STUDIO</span>
        <strong>{activeView === "cell" || activeView === "foundation" ? "Cell & Biological Core" : "Respiratory System"}</strong>
        <span className="project-version">RESEARCH ENVIRONMENT · 0.3</span>
      </div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {groups.map((group) => (
          <div className="nav-group" key={group}>
            <span className="nav-group-label">{group}</span>
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => (
              <button
                key={item.key}
                className={`nav-item ${activeView === item.key ? "is-active" : ""}`}
                onClick={() => onNavigate(item.key)}
                aria-current={activeView === item.key ? "page" : undefined}
              >
                <span className="nav-symbol">{item.symbol}</span>
                {item.label}
                {activeView === item.key && <span className="nav-active-mark" />}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="system-health"><span /> LOCAL MODEL ENGINE</div>
        <small>Built for exploration and learning</small>
      </div>
    </aside>
  );
}

function ParameterPanel({
  parameters,
  onChange,
  compact = false,
}: {
  parameters: RespiratoryParameters;
  onChange: (key: ParameterKey, value: number) => void;
  compact?: boolean;
}) {
  const definitions = PARAMETER_DEFINITIONS.map((definition): ParameterDefinition => {
    if (definition.key === "deadSpaceMl") {
      return { ...definition, max: Math.min(definition.max, parameters.tidalVolumeMl - 10) };
    }
    return definition;
  });

  return (
    <section className={`panel parameter-panel ${compact ? "parameter-panel--compact" : ""}`}>
      <div className="panel-heading">
        <div>
          <span className="eyebrow">MODEL PARAMETERS</span>
          <h3>Adjust the system</h3>
        </div>
        <button className="text-button" onClick={() => onChange("tidalVolumeMl", DEFAULT_PARAMETERS.tidalVolumeMl)}>
          Reset volume
        </button>
      </div>
      <div className="parameter-list">
        {definitions.map((definition) => (
          <ParameterSlider
            key={definition.key}
            definition={definition}
            value={parameters[definition.key]}
            onChange={(value) => onChange(definition.key, value)}
          />
        ))}
      </div>
      <p className="panel-footnote">Changing a parameter recalculates the simplified model immediately.</p>
    </section>
  );
}

function Overview({
  parameters,
  results,
  onChange,
  isBreathing,
  onToggleBreathing,
}: {
  parameters: RespiratoryParameters;
  results: RespiratoryResults;
  onChange: (key: ParameterKey, value: number) => void;
  isBreathing: boolean;
  onToggleBreathing: () => void;
}) {
  return (
    <>
      <section className="welcome-row">
        <div>
          <span className="eyebrow accent-eyebrow">RESPIRATORY PHYSIOLOGY · INTERACTIVE MODEL</span>
          <h2>Understand the mechanics<br />of a breath.</h2>
          <p>Explore how ventilation moves air, how alveoli exchange gases and how changing model parameters affects the calculations.</p>
        </div>
        <div className="welcome-actions">
          <span className="model-tag">SIMPLIFIED PHYSIOLOGY MODEL</span>
          <button className="primary-button" onClick={onToggleBreathing}>
            <span>{isBreathing ? "Ⅱ" : "▶"}</span> {isBreathing ? "Pause animation" : "Resume animation"}
          </button>
        </div>
      </section>

      <section className="metric-grid">
        <MetricCard label="Minute ventilation" value={format(results.minuteVentilationLMin, 2)} unit="L/min" detail="Total air moved each minute" accent="cyan" />
        <MetricCard label="Alveolar ventilation" value={format(results.alveolarVentilationLMin, 2)} unit="L/min" detail="Estimated air reaching gas-exchanging regions" accent="green" />
        <MetricCard label="Inspired O₂ pressure" value={format(results.inspiredOxygenPressureMmHg, 1)} unit="mmHg" detail="Humidified inspired oxygen pressure" accent="violet" />
        <MetricCard label="Estimated alveolar O₂" value={format(results.estimatedAlveolarOxygenPressureMmHg, 1)} unit="mmHg" detail="Simplified alveolar gas equation output" accent="coral" />
      </section>

      <div className="content-grid content-grid--overview">
        <section className="panel scene-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">3D ANATOMY VIEW</span><h3>Respiratory structures</h3></div>
            <span className="subtle-badge">LIVE SCHEMATIC</span>
          </div>
          <RespiratoryScene breathingRate={parameters.respiratoryRatePerMin} isBreathing={isBreathing} />
          <div className="scene-bottom">
            <div><strong>Trachea & lungs</strong><small>Stylised overview of the lower respiratory tract</small></div>
            <span className="scene-focus">ANATOMY / 01</span>
          </div>
        </section>
        <div className="stack-column">
          <ParameterPanel parameters={parameters} onChange={onChange} compact />
          <FlowWave rate={parameters.respiratoryRatePerMin} active={isBreathing} />
        </div>
      </div>
    </>
  );
}

function AnatomyPage({ parameters, isBreathing }: { parameters: RespiratoryParameters; isBreathing: boolean }) {
  const structures = [
    ["01", "Nasal cavity & oral cavity", "Air entry; warming, humidification and filtration."],
    ["02", "Pharynx and larynx", "Shared passage and airway entrance structures."],
    ["03", "Trachea", "Conducts air towards the main bronchi."],
    ["04", "Main bronchi", "Branch from the trachea into the right and left lungs."],
    ["05", "Bronchioles", "Smaller conducting airways within the lungs."],
    ["06", "Alveolar region", "Microscopic air spaces associated with gas exchange."],
    ["07", "Lungs and pleura", "Organs containing the branching airway tree and gas-exchanging regions."],
    ["08", "Diaphragm", "Major muscle contributing to changes in thoracic volume during quiet inspiration."],
  ];
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow accent-eyebrow">STRUCTURE / ORGANISATION</span>
        <h2>Follow the pathway of air.</h2>
        <p>Move from the upper airway to the gas-exchanging regions. The 3D object below is an educational schematic, not a scale-accurate anatomical reconstruction.</p>
      </section>
      <section className="panel anatomy-panel">
        <div className="panel-heading"><div><span className="eyebrow">LOWER RESPIRATORY TRACT</span><h3>Trachea and lungs</h3></div><span className="subtle-badge">3D SCHEMATIC</span></div>
        <RespiratoryScene breathingRate={parameters.respiratoryRatePerMin} isBreathing={isBreathing} />
      </section>
      <section className="structure-grid">
        {structures.map(([number, title, description]) => (
          <article className="structure-card" key={number}>
            <span>{number}</span><div><h3>{title}</h3><p>{description}</p></div>
          </article>
        ))}
      </section>
    </div>
  );
}

function MechanicsPage({
  parameters,
  results,
  onChange,
  isBreathing,
  onToggleBreathing,
}: {
  parameters: RespiratoryParameters;
  results: RespiratoryResults;
  onChange: (key: ParameterKey, value: number) => void;
  isBreathing: boolean;
  onToggleBreathing: () => void;
}) {
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow accent-eyebrow">VENTILATION / PRESSURE / VOLUME</span>
        <h2>Breathing mechanics.</h2>
        <p>Explore the relationship between breath size, breathing frequency and the portion of each breath available for alveolar ventilation.</p>
      </section>
      <div className="content-grid">
        <ParameterPanel parameters={parameters} onChange={onChange} />
        <div className="stack-column">
          <section className="panel result-panel">
            <span className="eyebrow">CALCULATED OUTPUTS</span>
            <h3>Ventilation summary</h3>
            <div className="result-row"><span>Minute ventilation</span><strong>{format(results.minuteVentilationLMin, 2)} <small>L/min</small></strong></div>
            <div className="result-row"><span>Alveolar ventilation</span><strong>{format(results.alveolarVentilationLMin, 2)} <small>L/min</small></strong></div>
            <div className="result-row"><span>Breathing frequency</span><strong>{parameters.respiratoryRatePerMin} <small>breaths/min</small></strong></div>
            <div className="result-row"><span>Dead-space fraction</span><strong>{format(parameters.deadSpaceMl / parameters.tidalVolumeMl * 100, 1)}<small>%</small></strong></div>
          </section>
          <FlowWave rate={parameters.respiratoryRatePerMin} active={isBreathing} />
          <button className="secondary-button" onClick={onToggleBreathing}>{isBreathing ? "Pause 3D breathing animation" : "Resume 3D breathing animation"}</button>
        </div>
      </div>
      <MechanicsLab respiratory={parameters} />
      <section className="formula-card">
        <span className="eyebrow">CORE RELATIONSHIP</span>
        <div className="formula">V̇A = (VT − VD) × f</div>
        <p>Alveolar ventilation equals the portion of tidal volume remaining after dead space, multiplied by breathing frequency. Values are converted from millilitres to litres in the engine.</p>
      </section>
    </div>
  );
}

function GasExchangePage({ results, parameters }: { results: RespiratoryResults; parameters: RespiratoryParameters }) {
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow accent-eyebrow">DIFFUSION / PARTIAL PRESSURE</span>
        <h2>Exchange across the alveolar membrane.</h2>
        <p>Gas exchange is driven by partial-pressure gradients across the thin alveolar-capillary barrier.</p>
      </section>
      <section className="panel exchange-panel">
        <div className="exchange-header"><span className="eyebrow">CONCEPTUAL CROSS-SECTION</span><span className="subtle-badge">NOT TO SCALE</span></div>
        <div className="exchange-diagram">
          <div className="alveolus">
            <span className="diagram-label">ALVEOLAR AIR</span>
            <div className="gas-bubble oxygen-bubble">O₂</div>
            <div className="gas-bubble co2-bubble">CO₂</div>
            <small>Air space</small>
          </div>
          <div className="membrane"><span>ALVEOLAR-CAPILLARY<br />BARRIER</span><i /><i /><i /></div>
          <div className="capillary">
            <span className="diagram-label">PULMONARY CAPILLARY</span>
            <div className="blood-cell">RBC</div>
            <div className="blood-cell blood-cell--second">RBC</div>
            <small>Blood compartment</small>
          </div>
        </div>
        <div className="exchange-key">
          <div><i className="key-arrow key-arrow--oxygen">→</i><span><strong>Oxygen</strong><small>Moves from alveolar air into blood when its partial-pressure gradient favours diffusion.</small></span></div>
          <div><i className="key-arrow key-arrow--co2">←</i><span><strong>Carbon dioxide</strong><small>Moves from blood into alveolar air when its partial-pressure gradient favours diffusion.</small></span></div>
        </div>
      </section>
      <div className="metric-grid metric-grid--two">
        <MetricCard label="Inspired oxygen pressure" value={format(results.inspiredOxygenPressureMmHg, 1)} unit="mmHg" detail="PIO₂ after humidification in this model" accent="cyan" />
        <MetricCard label="Estimated alveolar oxygen pressure" value={format(results.estimatedAlveolarOxygenPressureMmHg, 1)} unit="mmHg" detail="PAO₂ estimate from the simplified equation" accent="coral" />
      </div>
      <DiffusionLab
        alveolarOxygenPressureMmHg={results.estimatedAlveolarOxygenPressureMmHg}
        alveolarCarbonDioxidePressureMmHg={parameters.arterialCO2MmHg}
      />
      <section className="formula-card">
        <span className="eyebrow">SIMPLIFIED ALVEOLAR GAS EQUATION</span>
        <div className="formula">PAO₂ ≈ FiO₂ × (Patm − PH₂O) − PaCO₂ / R</div>
        <p>PaCO₂ is used as an approximation of alveolar PCO₂. This simplified form does not represent regional ventilation-perfusion mismatch, shunt or diffusion limitation.</p>
      </section>
    </div>
  );
}

function ExperimentsPage({
  parameters,
  results,
  runs,
  onRecord,
  onExport,
}: {
  parameters: RespiratoryParameters;
  results: RespiratoryResults;
  runs: ExperimentRun[];
  onRecord: () => void;
  onExport: () => void;
}) {
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow accent-eyebrow">RESEARCH / REPRODUCIBILITY</span>
        <h2>Experiment laboratory.</h2>
        <p>Capture a parameter set and its calculated outputs as a reproducible model run. Each record keeps the inputs used for that result.</p>
      </section>
      <section className="panel current-run">
        <div><span className="eyebrow">CURRENT CONFIGURATION</span><h3>Ready to record</h3><p>{parameters.tidalVolumeMl} mL tidal volume · {parameters.respiratoryRatePerMin} breaths/min · {parameters.deadSpaceMl} mL dead space</p></div>
        <div className="current-run-result"><strong>{format(results.alveolarVentilationLMin, 2)}</strong><small>L/min alveolar ventilation</small></div>
        <button className="primary-button" onClick={onRecord}>＋ Record experiment</button>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div><span className="eyebrow">LOCAL RESEARCH ARCHIVE</span><h3>Recorded model runs</h3></div>
          <div className="experiment-actions">
            <span className="subtle-badge">{runs.length} STORED ON THIS DEVICE</span>
            <button className="text-button export-button" onClick={onExport} disabled={runs.length === 0}>↓ Export JSON</button>
          </div>
        </div>
        {runs.length === 0 ? (
          <div className="empty-state"><span>⌁</span><strong>No experiments recorded yet</strong><p>Adjust parameters in Breathing Mechanics, then record a run here.</p></div>
        ) : (
          <div className="run-list">
            {runs.map((run, index) => (
              <article className="run-row" key={run.id}>
                <span className="run-index">{String(runs.length - index).padStart(2, "0")}</span>
                <div><strong>{run.label}</strong><small>{run.createdAt} · {run.parameters.tidalVolumeMl} mL × {run.parameters.respiratoryRatePerMin} /min</small></div>
                <div className="run-output"><strong>{format(run.results.alveolarVentilationLMin, 2)}</strong><small>L/min</small></div>
              </article>
            ))}
          </div>
        )}
      </section>
      <p className="panel-footnote">Experiment snapshots are saved in this browser on this device. Export JSON to create a portable research record. Clearing browser site data may remove local records.</p>
    </div>
  );
}

function ResearchPage({ results }: { results: RespiratoryResults }) {
  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow accent-eyebrow">SCIENTIFIC TRANSPARENCY</span>
        <h2>Model, methods & assumptions.</h2>
        <p>Every output must be interpreted in the context of its equation, inputs and simplifying assumptions.</p>
      </section>
      <section className="panel methods-panel">
        <div className="panel-heading"><div><span className="eyebrow">MODEL METADATA</span><h3>Respiratory steady-state model</h3></div><span className="subtle-badge">EDUCATIONAL</span></div>
        <div className="method-status"><span className="status-dot status-dot--amber" /><div><strong>SIMPLIFIED_MODEL</strong><small>Not a real observation, clinical prediction or validated patient model.</small></div></div>
        <h4>Assumptions applied</h4>
        <ul className="assumption-list">{results.assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}</ul>
        <h4>Calculation outputs and units</h4>
        <div className="result-row"><span>Minute ventilation</span><strong>{format(results.minuteVentilationLMin, 2)} L/min</strong></div>
        <div className="result-row"><span>Alveolar ventilation</span><strong>{format(results.alveolarVentilationLMin, 2)} L/min</strong></div>
        <div className="result-row"><span>Estimated alveolar oxygen pressure</span><strong>{format(results.estimatedAlveolarOxygenPressureMmHg, 1)} mmHg</strong></div>
      </section>
      <section className="reference-list">
        <h3>Reference reading</h3>
        <p>Use established respiratory physiology texts and peer-reviewed sources when extending this model. Any future dataset imported into LIFE STUDIO must retain its source, licence, version and processing history.</p>
        <a href="https://www.ncbi.nlm.nih.gov/books/" target="_blank" rel="noreferrer">NCBI Bookshelf <span>↗</span></a>
        <a href="https://www.physiology.org/" target="_blank" rel="noreferrer">American Physiological Society <span>↗</span></a>
      </section>
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewKey>("cell");
  const [parameters, setParameters] = useState<RespiratoryParameters>(DEFAULT_PARAMETERS);
  const [isBreathing, setIsBreathing] = useState(true);
  const [runs, setRuns] = useState<ExperimentRun[]>(() => {
    try {
      return loadExperimentRuns(window.localStorage);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      saveExperimentRuns(runs, window.localStorage);
    } catch {
      // Browser storage may be unavailable or blocked; the session still works.
    }
  }, [runs]);
  const results = useMemo(() => simulateRespiration(parameters), [parameters]);

  function updateParameter(key: ParameterKey, value: number) {
    setParameters((current) => {
      const next = { ...current, [key]: value };
      if (next.deadSpaceMl >= next.tidalVolumeMl) {
        next.deadSpaceMl = Math.max(0, next.tidalVolumeMl - 10);
      }
      return next;
    });
  }

  function recordExperiment() {
    const id = Date.now();
    setRuns((current) => [
      {
        id,
        label: `Respiratory run ${current.length + 1}`,
        createdAt: new Date(id).toISOString(),
        modelVersion: "0.1.1",
        parameters: { ...parameters },
        results: { ...results, assumptions: [...results.assumptions], units: { ...results.units } },
      },
      ...current,
    ]);
    setActiveView("experiments");
  }

  function exportExperiments() {
    const json = serializeExperimentRuns(runs);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `life-studio-respiratory-experiments-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} onNavigate={setActiveView} />
      <main className="main-content">
        <Header activeView={activeView} />
        <div className="page-content">
          <div className="notice-bar"><span className="notice-icon">i</span><span>Educational simulation only. Outputs are illustrative and must not be used for medical decisions.</span></div>
          {activeView === "cell" && <CellStudio />}
          {activeView === "foundation" && <FoundationPage />}
          {activeView === "overview" && (
            <Overview
              parameters={parameters}
              results={results}
              onChange={updateParameter}
              isBreathing={isBreathing}
              onToggleBreathing={() => setIsBreathing((current) => !current)}
            />
          )}
          {activeView === "anatomy" && <AnatomyPage parameters={parameters} isBreathing={isBreathing} />}
          {activeView === "mechanics" && (
            <MechanicsPage
              parameters={parameters}
              results={results}
              onChange={updateParameter}
              isBreathing={isBreathing}
              onToggleBreathing={() => setIsBreathing((current) => !current)}
            />
          )}
          {activeView === "gas" && <GasExchangePage results={results} parameters={parameters} />}
          {activeView === "experiments" && (
            <ExperimentsPage parameters={parameters} results={results} runs={runs} onRecord={recordExperiment} onExport={exportExperiments} />
          )}
          {activeView === "research" && <ResearchPage results={results} />}
          <footer className="page-footer"><span>LIFE STUDIO / {activeView === "cell" || activeView === "foundation" ? "CELL STUDIO" : "RESPIRATORY SYSTEM STUDIO"}</span><span>MODEL VERSION 0.1.2 · RESEARCH BUILD</span></footer>
        </div>
      </main>
    </div>
  );
}