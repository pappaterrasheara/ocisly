// Remembers, on this device, the newest message you've seen on each date.
const key = 'ocisly:seen';

export type Seen = Record<string, string>; // date id -> time of the newest message seen

export function readSeen(): Seen | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Seen) : null;
  } catch {
    return null;
  }
}

export function writeSeen(seen: Seen) {
  try {
    localStorage.setItem(key, JSON.stringify(seen));
  } catch {
    // Private browsing can block storage; unread dots just won't be remembered.
  }
}
