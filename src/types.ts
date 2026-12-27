export type DateStatus = 'pending' | 'confirmed';

export type Filter = 'all' | DateStatus;

export interface Message {
  id: string;
  fromMe: boolean;
  name: string;
  body: string;
  sentAt: string; // ISO date string
}

export interface Weather {
  summary: string;
  isWarning: boolean;
}

export interface Proposal {
  id: string;
  byMe: boolean;
  name: string;
  startsAt: string;
  status: 'open' | 'accepted' | 'replaced';
}

// Whose move it is on a pending date: 'mine' = I need to answer, 'theirs' = waiting on the other person.
export type Turn = 'mine' | 'theirs' | 'none';

export interface PlannedDate {
  id: string;
  title: string;
  status: DateStatus;
  startsAt: string; // ISO date string
  place: string;
  isFavorite: boolean;
  hasBeenDoneBefore: boolean;
  weather: Weather | null; // null = forecast not out yet (real weather comes in phase 5)
  messages: Message[];
  proposals: Proposal[]; // oldest first
  turn: Turn;
}

export interface Person {
  userId: string;
  displayName: string;
}

export interface Membership {
  coupleId: string;
  seasonLabel: string | null;
  me: Person;
  partner: Person | null;
}
