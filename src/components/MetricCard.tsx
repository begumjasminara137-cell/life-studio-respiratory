interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  detail: string;
  accent?: "cyan" | "coral" | "violet" | "green";
}

export function MetricCard({
  label,
  value,
  unit,
  detail,
  accent = "cyan",
}: MetricCardProps) {
  return (
    <article className={`metric-card metric-card--${accent}`}>
      <div className="metric-card__top">
        <span className="eyebrow">{label}</span>
        <span className="metric-card__dot" aria-hidden="true" />
      </div>
      <div className="metric-card__value">
        <strong>{value}</strong>
        <span>{unit}</span>
      </div>
      <p>{detail}</p>
    </article>
  );
}