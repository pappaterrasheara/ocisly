import type { WeatherInfo } from '../types';
import { formatTime } from '../lib/format';
import { CloudSunIcon, WarningIcon } from './Icons';

interface BoxProps {
  weather: WeatherInfo;
  onChooseCity?: () => void;
}

export function WeatherBox({ weather, onChooseCity }: BoxProps) {
  const warning = weather.state === 'ready' && weather.isWarning;
  const changeCity = onChooseCity && (
    <button type="button" className="button button--text weather__change" onClick={onChooseCity}>
      {weather.state === 'no-place' ? 'Choose city' : 'Change city'}
    </button>
  );

  let summary = '';
  let note = '';
  switch (weather.state) {
    case 'loading':
      summary = 'Checking the forecast…';
      break;
    case 'ready':
      summary = weather.summary;
      note = `${weather.place} · updated ${formatTime(weather.updatedAt)}`;
      break;
    case 'later':
      summary = 'Forecast not out yet';
      note = 'It shows up about two weeks before the date.';
      break;
    case 'unavailable':
      summary = 'No forecast for this date';
      break;
    case 'no-place':
      summary = 'Add a city to see the weather';
      break;
  }

  return (
    <div className={`weather ${warning ? 'weather--warning' : ''}`} aria-live="polite">
      {warning ? <WarningIcon size={22} /> : <CloudSunIcon size={22} />}
      <div className="weather__text">
        <p className={`weather__summary ${weather.state === 'ready' ? '' : 'weather__summary--muted'}`}>{summary}</p>
        {note && <p className="weather__note">{note}</p>}
      </div>
      {changeCity}
    </div>
  );
}

export function WeatherChip({ weather }: { weather: WeatherInfo }) {
  if (weather.state !== 'ready') return null;
  return (
    <span className={`weather-chip ${weather.isWarning ? 'weather-chip--warning' : ''}`}>
      {weather.isWarning ? <WarningIcon size={15} /> : <CloudSunIcon size={15} />}
      {weather.summary}
    </span>
  );
}
