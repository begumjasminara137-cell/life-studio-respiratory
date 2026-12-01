import { useMemo, useState } from "react";
import { DEFAULT_MECHANICS_SETTINGS } from "../types/mechanics";
import type { MechanicsSettings } from "../types/mechanics";
import { simulateBreathingCycle } from "../engine/mechanicsEngine";
import type { RespiratoryParameters } from "../types/respiratory";

interface MechanicsLabProps {
  respiratory: RespiratoryParameters;
}

function makePolyline(
  values: number[],
  width: number,
  height: number,
  minValue: number,
  maxValue: number,
): string {
  const span = maxValue - minValue || 1;
  return values.map((value, index) => {
    const x = (index / Math.max(1, values.length - 1)) * width;
    const y = height - ((value - minValue) / span) * height;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

function WaveChart({
  title,
  unit,
  values,
  color,
  zeroLine = false,
}: {
  title: string;
  unit: string;
  values: number[];
  color: string;
  zeroLine?: boolean;
}) {
  const minimum = Math.min(...values, zeroLine ? 0 : Number.POSITIVE_INFINITY);
  const maximum = Math.max(...values, zeroLine ? 0 : Number.NEGATIVE_INFINITY);
  const padding = Math.max((maximum - minimum) * 0.12, 0.025);
  const min = minimum - padding;
  const max = maximum + padding;
  const points = makePolyline(values, 560, 116, min, max);
  const zeroY = 116 - ((0 - min) / (max - min)) * 116;

  return (
    <section className="mechanics-chart">
      <div className="mechanics-chart__heading">
        <strong>{title}</strong>
        <span>{unit}</span>
      </div>
      <svg viewBox="0 0 560 132" preserveAspectRatio="none" role="img" aria-label={`${title} over one idealised breathing cycle`}>
        <path d="M0 29 H560 M0 58 H560 M0 87 H560 M0 116 H560" className="chart-gridline" />
        {zeroLine && <path d={`M0 ${zeroY} H560`} className="chart-zero" />}
        <polyline points={points} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="mechanics-chart__axis"><span>START · INSPIRATION</span><span>EXPIRATION · END</span></div>
    </section>
  );
}

function SettingSlider({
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
    <label className="mechanics-setting">
      <span><strong>{label}</strong><output>{value.toFixed(2)} <small>{unit}</small></output></span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
      <small className="mechanics-setting__range">Exploratory model setting · {min}–{max} {unit}</small>
    </label>
  );
}

export function MechanicsLab({ respiratory }: MechanicsLabProps) {
  const [settings, setSettings] = useState<MechanicsSettings>(DEFAULT_MECHANICS_SETTINGS);
  const cycle = useMemo(
    () => simulateBreathingCycle(respiratory, settings, 160),
    [respiratory, settings],
  );

  const samples = cycle.samples;
  const volume = samples.map((sample) => sample.volumeAboveEndExpirationL);
  const flow = samples.map((sample) => sample.airflowLPerSec);
  const pressure = samples.map((sample) => sample.appliedPressureCmH2O);

  const update = (key: keyof MechanicsSettings, value: number) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  return (
    <section className="panel mechanics-lab">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">DYNAMIC SINGLE-COMPARTMENT MODEL</span>
          <h3>One breathing cycle</h3>
        </div>
        <span className="subtle-badge">SIMPLIFIED MODEL</span>
      </div>

      <div className="mechanics-summary">
        <div><small>CYCLE DURATION</small><strong>{cycle.periodSeconds.toFixed(2)} s</strong></div>
        <div><small>INSPIRATION</small><strong>{cycle.inspiratoryDurationSeconds.toFixed(2)} s</strong></div>
        <div><small>EXPIRATION</small><strong>{cycle.expiratoryDurationSeconds.toFixed(2)} s</strong></div>
      </div>

      <div className="mechanics-charts">
        <WaveChart title="Lung volume above end-expiratory baseline" unit="litres" values={volume} color="#70d2cf" />
        <WaveChart title="Airflow" unit="litres / second · + inspiration · − expiration" values={flow} color="#9c8be7" zeroLine />
        <WaveChart title="Modelled applied pressure component" unit="cmH₂O · relative to atmosphere" values={pressure} color="#efa18f" zeroLine />
      </div>

      <div className="mechanics-settings">
        <div className="mechanics-settings__title">
          <div><span className="eyebrow">MODEL EXPLORATION</span><h4>Change mechanical properties</h4></div>
          <button className="text-button" onClick={() => setSettings(DEFAULT_MECHANICS_SETTINGS)}>Reset settings</button>
        </div>
        <div className="mechanics-settings__grid">
          <SettingSlider
            label="Compliance"
            value={settings.complianceLPerCmH2O}
            min={0.02}
            max={0.12}
            step={0.005}
            unit="L/cmH₂O"
            onChange={(value) => update("complianceLPerCmH2O", value)}
          />
          <SettingSlider
            label="Airway resistance"
            value={settings.resistanceCmH2OPerLPerSec}
            min={0.5}
            max={5}
            step={0.1}
            unit="cmH₂O/(L/s)"
            onChange={(value) => update("resistanceCmH2OPerLPerSec", value)}
          />
          <SettingSlider
            label="Inspiratory fraction"
            value={settings.inspiratoryTimeFraction}
            min={0.25}
            max={0.6}
            step={0.01}
            unit="of cycle"
            onChange={(value) => update("inspiratoryTimeFraction", value)}
          />
        </div>
      </div>

      <div className="mechanics-assumptions">
        <strong>Interpretation</strong>
        <p>The volume waveform is prescribed, then the model calculates flow and a pressure component from constant compliance and resistance. It is a teaching model, not a full simulation of respiratory muscles, pleural pressure or patient physiology.</p>
      </div>
    </section>
  );
}