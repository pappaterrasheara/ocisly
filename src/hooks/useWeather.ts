import { useEffect, useState } from 'react';
import type { Place, PlannedDate, WeatherInfo } from '../types';
import { weatherFor } from '../lib/weather';

// Forecast for every date, refreshed every 30 minutes and whenever the app is opened again.
export function useWeather(dates: PlannedDate[], homeCity: Place | null): Record<string, WeatherInfo> {
  const [weather, setWeather] = useState<Record<string, WeatherInfo>>({});
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((n) => n + 1), 30 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') setTick((n) => n + 1);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const wanted = dates
    .map((d) => `${d.id}|${d.startsAt}|${d.city?.latitude ?? ''}|${d.city?.longitude ?? ''}`)
    .join(';') + `|${homeCity?.latitude ?? ''},${homeCity?.longitude ?? ''}`;

  useEffect(() => {
    let cancelled = false;
    Promise.all(dates.map(async (d) => [d.id, await weatherFor(d.city ?? homeCity, d.startsAt)] as const)).then(
      (results) => {
        if (!cancelled) setWeather(Object.fromEntries(results));
      },
    );
    return () => {
      cancelled = true;
    };
    // `wanted` sums up everything in `dates` and `homeCity` that affects the forecast.
  }, [wanted, tick]);

  return weather;
}
