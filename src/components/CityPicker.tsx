import { useEffect, useId, useState } from 'react';
import type { Place } from '../types';
import { searchPlaces } from '../lib/weather';

interface Props {
  value: Place | null;
  onChange: (place: Place) => void;
  disabled?: boolean;
}

// Type a city, pick it from the list. Used for the weather forecast.
export function CityPicker({ value, onChange, disabled }: Props) {
  const id = useId();
  const [query, setQuery] = useState(value?.name ?? '');
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => setQuery(value?.name ?? ''), [value?.name]);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 2 || text === value?.name) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      const found = await searchPlaces(text).catch(() => []);
      if (!cancelled) {
        setResults(found);
        setSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, value?.name]);

  const pick = (place: Place) => {
    onChange(place);
    setQuery(place.name);
    setResults([]);
  };

  return (
    <div className="city-picker">
      <label className="field" htmlFor={id}>
        <span className="field__label">City for the weather</span>
        <input
          id={id}
          className="input"
          type="text"
          placeholder="Search for a city"
          autoComplete="off"
          value={query}
          disabled={disabled}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {searching && <p className="city-picker__hint">Searching…</p>}
      {results.length > 0 && (
        <ul className="city-picker__results" aria-label="Matching cities">
          {results.map((place) => (
            <li key={`${place.latitude},${place.longitude}`}>
              <button type="button" className="city-picker__option" onClick={() => pick(place)}>
                {place.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
