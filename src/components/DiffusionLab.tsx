import { useMemo, useState } from "react";
import { simulateGasDiffusion } from "../engine/diffusionEngine";
import type { DiffusionParameters } from "../types/diffusion";

interface DiffusionLabProps {
  alveolarOxygenPressureMmHg: number;
  alveolarCarbonDioxidePressureMmHg: number;
}

const INITIAL_SETTINGS = {
  incomingCapillaryOxygenPressureMmHg: 40,
  incomingCapillaryCarbonDioxidePressureMmHg: 46,
  relativeSurfaceArea: 1,
  relativeMembraneThickness: 1,
  relativePermeability: 1,
};

function DiffusionSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="diffusion-setting">
      <span><strong>{label}</strong><output>{value.toFixed(unit === "relative factor" ? 2 : 1)} <small>{unit}</small></output></span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </label>
  );
}

export function DiffusionLab({
  alveolarOxygenPressureMmHg,
  alveolarCarbonDioxidePressureMmHg,
}: DiffusionLabProps) {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const parameters: DiffusionParameters = {
    alveolarOxygenPressureMmHg,
    alveolarCarbonDioxidePressureMmHg,
    ...settings,
  };
  const result = useMemo(() => simulateGasDiffusion(parameters), [
    alveolarOxygenPressureMmHg,
    alveolarCarbonDioxidePressureMmHg,
    settings,
  ]);

  function update<K extends keyof typeof INITIAL_SETTINGS>(key: K, value: number) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="panel diffusion-lab">
      <div className="panel-heading">
        <div><span className="eyebrow">FICK'S LAW / RELATIVE COMPARISON</span><h3>Alveolar diffusion explorer</h3></div>
        <span className="subtle-badge">NORMALISED MODEL</span>
      </div>
      <p className="diffusion-intro">Explore how a pressure gradient and relative membrane properties change a normalised diffusion index.</p>

      {!result.isPressureDomainValid && (
        <div className="diffusion-warning" role="status">
          At least one calculated or entered partial pressure is negative. The current index is only a mathematical extrapolation and is outside the model's physical pressure domain.
        </div>
      )}

      <div className="diffusion-results">
        <article className="diffusion-result diffusion-result--oxygen">
          <span>OXYGEN · O₂</span>
          <strong>{result.oxygen.relativeDiffusionIndex.toFixed(2)}</strong>
          <small>Relative diffusion index · dimensionless</small>
          <div className="diffusion-direction">{result.oxygen.gradientMmHg > 0 ? "Alveoli → blood" : result.oxygen.gradientMmHg < 0 ? "Blood → alveoli" : "No net gradient"}</div>
          <small>Signed gradient: {result.oxygen.gradientMmHg.toFixed(1)} mmHg</small>
        </article>
        <article className="diffusion-result diffusion-result--co2">
          <span>CARBON DIOXIDE · CO₂</span>
          <strong>{result.carbonDioxide.relativeDiffusionIndex.toFixed(2)}</strong>
          <small>Relative diffusion index · dimensionless</small>
          <div className="diffusion-direction">{result.carbonDioxide.gradientMmHg > 0 ? "Blood → alveoli" : result.carbonDioxide.gradientMmHg < 0 ? "Alveoli → blood" : "No net gradient"}</div>
          <small>Signed gradient: {result.carbonDioxide.gradientMmHg.toFixed(1)} mmHg</small>
        </article>
      </div>

      <div className="diffusion-settings">
        <div className="diffusion-settings__heading">
          <div><span className="eyebrow">CHANGE MODEL INPUTS</span><h4>Capillary gradients and barrier properties</h4></div>
          <button className="text-button" onClick={() => setSettings(INITIAL_SETTINGS)}>Reset</button>
        </div>
        <div className="diffusion-settings__grid">
          <DiffusionSlider label="Incoming capillary O₂ pressure" value={settings.incomingCapillaryOxygenPressureMmHg} min={10} max={120} step={1} unit="mmHg" onChange={(value) => update("incomingCapillaryOxygenPressureMmHg", value)} />
          <DiffusionSlider label="Incoming capillary CO₂ pressure" value={settings.incomingCapillaryCarbonDioxidePressureMmHg} min={20} max={80} step={1} unit="mmHg" onChange={(value) => update("incomingCapillaryCarbonDioxidePressureMmHg", value)} />
          <DiffusionSlider label="Relative exchange surface area" value={settings.relativeSurfaceArea} min={0.5} max={2} step={0.05} unit="relative factor" onChange={(value) => update("relativeSurfaceArea", value)} />
          <DiffusionSlider label="Relative membrane thickness" value={settings.relativeMembraneThickness} min={0.5} max={2} step={0.05} unit="relative factor" onChange={(value) => update("relativeMembraneThickness", value)} />
          <DiffusionSlider label="Relative permeability" value={settings.relativePermeability} min={0.5} max={2} step={0.05} unit="relative factor" onChange={(value) => update("relativePermeability", value)} />
        </div>
      </div>

      <div className="diffusion-assumptions">
        <strong>Scientific interpretation</strong>
        <p>The model follows the proportional relationship in Fick's law: transfer increases with surface area, permeability and pressure gradient, and decreases with barrier thickness. Each result is a normalised comparison against a separate illustrative reference gradient (60 mmHg for O₂ and 6 mmHg for CO₂). The index is not a measured gas-transfer rate, physiological reference range or clinical result.</p>
      </div>
    </section>
  );
}