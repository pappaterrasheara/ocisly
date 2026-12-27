import { useEffect, useState } from 'react';

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
}

// Returns the time left until `targetIso`, refreshed every 30 seconds.
export function useCountdown(targetIso: string | null): Countdown | null {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!targetIso) return null;
  const msLeft = Math.max(0, new Date(targetIso).getTime() - now);
  const totalMinutes = Math.floor(msLeft / 60_000);
  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor((totalMinutes % (60 * 24)) / 60),
    minutes: totalMinutes % 60,
  };
}
