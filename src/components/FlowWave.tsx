interface FlowWaveProps {
  rate: number;
  active: boolean;
}

export function FlowWave({ rate, active }: FlowWaveProps) {
  const points = Array.from({ length: 121 }, (_, index) => {
    const x = index * 4;
    const phase = (index / 120) * Math.PI * 4;
    const y = 44 - Math.sin(phase) * (active ? 22 : 7);
    return `${x},${y.toFixed(2)}`;
  }).join(" ");

  return (
    <div className="wave-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">BREATHING CYCLE</span>
          <h3>Air movement pattern</h3>
        </div>
        <span className={`live-indicator ${active ? "is-live" : ""}`}>
          <i /> {active ? "SIMULATING" : "PAUSED"}
        </span>
      </div>
      <svg className="wave-svg" viewBox="0 0 480 88" role="img" aria-label={`Illustrative breathing waveform at ${rate} breaths per minute`}>
        <defs>
          <linearGradient id="waveGradient" x1="0" x2="1">
            <stop offset="0%" stopColor="#48b9c4" />
            <stop offset="100%" stopColor="#9b86e8" />
          </linearGradient>
        </defs>
        <path d="M0 44 H480" className="wave-baseline" />
        <polyline points={points} fill="none" stroke="url(#waveGradient)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="wave-foot">
        <span>INSPIRATION</span>
        <span>EXPIRATION</span>
        <span>{rate} breaths/min · illustrative waveform</span>
      </div>
    </div>
  );
}