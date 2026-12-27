import type { Weather } from '../types';
import { CloudSunIcon, WarningIcon } from './Icons';

export function WeatherBox({ weather }: { weather: Weather | null }) {
  if (!weather) {
    return (
      <div className="weather">
        <CloudSunIcon size={22} />
        <div>
          <p className="weather__summary weather__summary--muted">Forecast not out yet</p>
          <p className="weather__note">It shows up about two weeks before the date.</p>
        </div>
      </div>
    );
  }
  return (
    <div className={`weather ${weather.isWarning ? 'weather--warning' : ''}`}>
      {weather.isWarning ? <WarningIcon size={22} /> : <CloudSunIcon size={22} />}
      <div>
        <p className="weather__summary">{weather.summary}</p>
        <p className="weather__note">Live forecast, updates on its own</p>
      </div>
    </div>
  );
}

export function WeatherChip({ weather }: { weather: Weather | null }) {
  if (!weather) return null;
  return (
    <span className={`weather-chip ${weather.isWarning ? 'weather-chip--warning' : ''}`}>
      {weather.isWarning ? <WarningIcon size={15} /> : <CloudSunIcon size={15} />}
      {weather.summary}
    </span>
  );
}
