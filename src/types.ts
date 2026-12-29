export type DateStatus = 'pending' | 'confirmed';

export type Filter = 'all' | DateStatus;

export interface Message {
  id: string;
  fromMe: boolean;
  name: string;
  body: string;
  sentAt: string; // ISO date string
}

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

export type WeatherInfo =
  | { state: 'loading' }
  | { state: 'ready'; summary: string; isWarning: boolean; place: string; updatedAt: string }
  | { state: 'later' } // more than about two weeks away
  | { state: 'unavailable' }
  | { state: 'no-place' };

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
  city: Place | null; // where the weather comes from; null = use the planner's home city
  weather: WeatherInfo;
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
  homeCity: Place | null;
  me: Person;
  partner: Person | null;
}
