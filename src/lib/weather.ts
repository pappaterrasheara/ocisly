// Weather from Open-Meteo (free, no key): city search and the forecast for a date's hour.
import type { Place, WeatherInfo } from '../types';

export async function searchPlaces(query: string): Promise<Place[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) return [];
  const data = (await response.json()) as {
    results?: { name: string; admin1?: string; country?: string; latitude: number; longitude: number }[];
  };
  return (data.results ?? []).map((r) => ({
    name: [r.name, r.admin1, r.country].filter((part, i, all) => part && all.indexOf(part) === i).join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

const conditions: Record<number, string> = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Cloudy',
  45: 'Fog', 48: 'Fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow',
  80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorms', 96: 'Thunderstorms with hail', 99: 'Thunderstorms with hail',
};
const roughCodes = new Set([65, 66, 67, 75, 82, 86, 95, 96, 99]);

interface Day {
  times: string[];
  temps: number[];
  codes: number[];
}

// One request per city and day, reused for 30 minutes so the forecast stays fresh without extra calls.
const fresh = 30 * 60 * 1000;
const cache = new Map<string, { at: number; day: Promise<Day | null> }>();

function loadDay(place: Place, day: string): Promise<Day | null> {
  const key = `${place.latitude.toFixed(2)},${place.longitude.toFixed(2)},${day}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < fresh) return hit.day;

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    `&hourly=temperature_2m,weather_code&timezone=GMT&start_date=${day}&end_date=${day}`;
  const request = fetch(url)
    .then(async (response) => {
      if (!response.ok) return null;
      const data = (await response.json()) as { hourly?: { time: string[]; temperature_2m: number[]; weather_code: number[] } };
      return data.hourly ? { times: data.hourly.time, temps: data.hourly.temperature_2m, codes: data.hourly.weather_code } : null;
    })
    .catch(() => null);
  cache.set(key, { at: Date.now(), day: request });
  return request;
}

export async function weatherFor(place: Place | null, startsAt: string): Promise<WeatherInfo> {
  if (!place) return { state: 'no-place' };

  const when = new Date(startsAt);
  const daysAway = (when.getTime() - Date.now()) / 86_400_000;
  if (daysAway > 15.5) return { state: 'later' };
  if (daysAway < -60) return { state: 'unavailable' };

  // Forecast hours are in GMT; use the hour closest to the date's start time.
  const nearest = new Date(Math.round(when.getTime() / 3_600_000) * 3_600_000);
  const iso = nearest.toISOString();
  const day = await loadDay(place, iso.slice(0, 10));
  const index = day ? day.times.indexOf(iso.slice(0, 13) + ':00') : -1;
  if (!day || index < 0 || day.temps[index] == null) return { state: 'unavailable' };

  const temp = Math.round(day.temps[index]);
  const code = day.codes[index];
  return {
    state: 'ready',
    summary: `${conditions[code] ?? 'Mixed'} · ${temp}°C`,
    isWarning: roughCodes.has(code) || temp >= 35 || temp <= -10,
    place: place.name,
    updatedAt: new Date().toISOString(),
  };
}
