import type { PlannedDate } from '../types';

// Sample data for phase 1. In phase 2 these come from Supabase instead.
// Dates are set relative to today so the countdown and calendar always have something upcoming.
function daysFromNow(days: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const seasonLabel = 'Winter Break 2026–27';

export const sampleDates: PlannedDate[] = [
  {
    id: 'pizza',
    title: 'Pizza Cooking Date',
    status: 'confirmed',
    startsAt: daysFromNow(3, 17),
    place: '',
    isFavorite: true,
    hasBeenDoneBefore: true,
    weather: { summary: 'Heat advisory · up to 44°C', isWarning: true },
    messages: [
      { id: 'm1', fromMe: false, name: 'Luis', body: 'hi', sentAt: daysFromNow(-2, 20) },
      { id: 'm2', fromMe: true, name: 'Sheara', body: 'Hi prince', sentAt: daysFromNow(-2, 20, 2) },
      { id: 'm3', fromMe: true, name: 'Sheara', body: 'I think we can make some nice dough', sentAt: daysFromNow(-2, 20, 3) },
    ],
  },
  {
    id: 'tiramisu',
    title: 'Make a Tiramisu',
    status: 'confirmed',
    startsAt: daysFromNow(15, 16, 30),
    place: '',
    isFavorite: true,
    hasBeenDoneBefore: true,
    weather: { summary: 'Partly cloudy · 31°C', isWarning: false },
    messages: [],
  },
  {
    id: 'picnic',
    title: 'Picnic Date in El Centro Español',
    status: 'pending',
    startsAt: daysFromNow(20, 11),
    place: 'El Centro Español',
    isFavorite: true,
    hasBeenDoneBefore: false,
    weather: null,
    messages: [],
  },
  {
    id: 'spiderman',
    title: 'Spider-Man: Brand New Day',
    status: 'pending',
    startsAt: daysFromNow(34, 19),
    place: '',
    isFavorite: false,
    hasBeenDoneBefore: false,
    weather: null,
    messages: [],
  },
];
