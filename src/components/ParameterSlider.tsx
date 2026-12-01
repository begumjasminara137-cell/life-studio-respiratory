import type { ParameterDefinition } from "../types/respiratory";

interface ParameterSliderProps {
  definition: ParameterDefinition;
  value: number;
  onChange: (value: number) => void;
}

export function ParameterSlider({
  definition,
  value,
  onChange,
}: ParameterSliderProps) {
  const displayValue =
    definition.key === "inspiredOxygenFraction"
      ? `${(value * 100).toFixed(0)}%`
      : definition.key === "respiratoryQuotient"
        ? value.toFixed(2)
        : Number.isInteger(value)
          ? value.toString()
          : value.toFixed(1);

  return (
    <label className="parameter-control">
      <span className="parameter-control__heading">
        <span>
          <strong>{definition.label}</strong>
          <small>{definition.description}</small>
        </span>
        <output>{displayValue} <em>{definition.unit}</em></output>
      </span>
      <input
        type="range"
        min={definition.min}
        max={definition.max}
        step={definition.step}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        aria-label={definition.label}
      />
      <span className="parameter-control__bounds">
        <small>{definition.min}</small>
        <small>{definition.max}</small>
      </span>
    </label>
  );
}