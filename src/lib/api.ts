// Every read and write to the database goes through this file.
import { supabase } from './supabase';
import type { Membership, Message, Place, PlannedDate, Person, Turn } from '../types';

interface DateRow {
  id: string;
  title: string;
  status: 'pending' | 'confirmed';
  starts_at: string;
  location_name: string;
  is_favorite: boolean;
  previous_date_id: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  messages: MessageRow[] | null;
  proposals: ProposalRow[] | null;
}

export interface MessageRow {
  id: string;
  date_id?: string;
  user_id: string;
  body: string;
  created_at: string;
}

interface ProposalRow {
  id: string;
  proposed_by: string;
  starts_at: string;
  status: 'open' | 'accepted' | 'replaced';
  created_at: string;
}

const dateColumns =
  'id, title, status, starts_at, location_name, is_favorite, previous_date_id, city, latitude, longitude, ' +
  'messages(id, user_id, body, created_at), proposals(id, proposed_by, starts_at, status, created_at)';

const timezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// Database errors come back as objects; this turns them into normal errors with readable text.
function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

const byCreatedAt = <T extends { created_at: string }>(rows: T[] | null) =>
  [...(rows ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at));

export function toMessage(row: MessageRow, membership: Membership): Message {
  const isMe = row.user_id === membership.me.userId;
  return {
    id: row.id,
    fromMe: isMe,
    name: isMe ? membership.me.displayName : membership.partner?.displayName ?? 'Someone',
    body: row.body,
    sentAt: row.created_at,
  };
}

export function toPlannedDate(row: DateRow, membership: Membership): PlannedDate {
  const nameFor = (userId: string) =>
    userId === membership.me.userId ? membership.me.displayName : membership.partner?.displayName ?? 'Someone';

  const proposals = byCreatedAt(row.proposals).map((p) => ({
    id: p.id,
    byMe: p.proposed_by === membership.me.userId,
    name: nameFor(p.proposed_by),
    startsAt: p.starts_at,
    status: p.status,
  }));
  const waiting = proposals.find((p) => p.status === 'open');
  const turn: Turn = row.status === 'pending' && waiting ? (waiting.byMe ? 'theirs' : 'mine') : 'none';

  return {
    id: row.id,
    title: row.title,
    status: row.status,
    startsAt: row.starts_at,
    place: row.location_name,
    isFavorite: row.is_favorite,
    hasBeenDoneBefore: row.previous_date_id !== null,
    city: row.city && row.latitude !== null && row.longitude !== null
      ? { name: row.city, latitude: row.latitude, longitude: row.longitude }
      : null,
    weather: { state: 'loading' },
    messages: byCreatedAt(row.messages).map((m) => toMessage(m, membership)),
    proposals,
    turn,
  };
}

function toPlace(row: { weather_place: string | null; weather_latitude: number | null; weather_longitude: number | null } | null): Place | null {
  if (!row?.weather_place || row.weather_latitude === null || row.weather_longitude === null) return null;
  return { name: row.weather_place, latitude: row.weather_latitude, longitude: row.weather_longitude };
}

// ---------- Planner membership ----------

export async function getMembership(userId: string): Promise<Membership | null> {
  const mine = check(await supabase.from('members').select('couple_id').eq('user_id', userId).maybeSingle());
  if (!mine) return null;

  const [members, couple] = await Promise.all([
    supabase.from('members').select('user_id, display_name').eq('couple_id', mine.couple_id),
    supabase.from('couples').select('season_label, weather_place, weather_latitude, weather_longitude').eq('id', mine.couple_id).single(),
  ]);
  const people: Person[] = (check(members) ?? []).map((m) => ({ userId: m.user_id, displayName: m.display_name }));

  return {
    coupleId: mine.couple_id,
    seasonLabel: check(couple)?.season_label ?? null,
    homeCity: toPlace(check(couple)),
    me: people.find((p) => p.userId === userId)!,
    partner: people.find((p) => p.userId !== userId) ?? null,
  };
}

export async function createPlanner(displayName: string, seasonLabel: string) {
  check(await supabase.rpc('create_planner', { p_display_name: displayName, p_season_label: seasonLabel, p_timezone: timezone() }));
}

export async function acceptInvite(code: string, displayName: string) {
  check(await supabase.rpc('accept_invite', { p_code: code, p_display_name: displayName, p_timezone: timezone() }));
}

export async function createInvite(): Promise<string> {
  return check(await supabase.rpc('create_invite')) as string;
}

// ---------- Dates ----------

export async function listDates(membership: Membership): Promise<PlannedDate[]> {
  const rows = check(
    await supabase.from('dates').select(dateColumns).eq('couple_id', membership.coupleId).order('starts_at'),
  ) as unknown as DateRow[];
  return rows.map((row) => toPlannedDate(row, membership));
}

export interface NewDate {
  title: string;
  startsAt: string;
  place: string;
  city: Place | null;
  previousDateId: string | null;
}

// Adding a date also creates its first proposal in the database, so the new date is read back afterwards.
export async function addDate(membership: Membership, date: NewDate): Promise<PlannedDate> {
  const created = check(
    await supabase
      .from('dates')
      .insert({
        couple_id: membership.coupleId,
        title: date.title,
        starts_at: date.startsAt,
        location_name: date.place,
        city: date.city?.name ?? null,
        latitude: date.city?.latitude ?? null,
        longitude: date.city?.longitude ?? null,
        previous_date_id: date.previousDateId,
      })
      .select('id')
      .single(),
  );
  const row = check(await supabase.from('dates').select(dateColumns).eq('id', created!.id).single()) as unknown as DateRow;
  return toPlannedDate(row, membership);
}

export async function setFavorite(id: string, isFavorite: boolean) {
  check(await supabase.from('dates').update({ is_favorite: isFavorite }).eq('id', id));
}

export async function setDateCity(id: string, city: Place) {
  check(await supabase.from('dates').update({ city: city.name, latitude: city.latitude, longitude: city.longitude }).eq('id', id));
}

export async function setHomeCity(coupleId: string, city: Place) {
  check(
    await supabase
      .from('couples')
      .update({ weather_place: city.name, weather_latitude: city.latitude, weather_longitude: city.longitude })
      .eq('id', coupleId),
  );
}

export async function deleteDate(id: string) {
  check(await supabase.from('dates').delete().eq('id', id));
}

// ---------- Proposals ----------

export async function proposeTime(dateId: string, startsAt: string) {
  check(await supabase.rpc('propose_time', { p_date_id: dateId, p_starts_at: startsAt }));
}

export async function acceptProposal(dateId: string) {
  check(await supabase.rpc('accept_proposal', { p_date_id: dateId }));
}

// ---------- Messages ----------

export async function sendMessage(dateId: string, body: string): Promise<MessageRow> {
  return check(
    await supabase.from('messages').insert({ date_id: dateId, body }).select('id, date_id, user_id, body, created_at').single(),
  ) as MessageRow;
}
