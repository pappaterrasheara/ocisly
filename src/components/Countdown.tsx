import type { Countdown as CountdownValue } from '../hooks/useCountdown';

const pad = (n: number) => String(n).padStart(2, '0');

export function Countdown({ value }: { value: CountdownValue }) {
  const label = `${value.days} days, ${value.hours} hours and ${value.minutes} minutes to go`;
  return (
    <div className="countdown" role="timer" aria-label={label}>
      <span className="countdown__prefix" aria-hidden="true">T–</span>
      <Unit value={pad(value.days)} label="Days" />
      <span className="countdown__colon" aria-hidden="true">:</span>
      <Unit value={pad(value.hours)} label="Hrs" />
      <span className="countdown__colon" aria-hidden="true">:</span>
      <Unit value={pad(value.minutes)} label="Min" />
    </div>
  );
}

function Unit({ value, label }: { value: string; label: string }) {
  return (
    <span className="countdown__unit" aria-hidden="true">
      <span className="countdown__number">{value}</span>
      <span className="countdown__label">{label}</span>
    </span>
  );
}
