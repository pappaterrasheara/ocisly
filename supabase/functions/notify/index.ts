// Sends phone notifications: new messages, new proposed times, accepted times, and date reminders.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
import webpush from 'npm:web-push@3.6.7';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT')!,
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!,
);

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

interface Payload {
  title: string;
  body: string;
  url: string;
  tag: string;
}

interface Member {
  user_id: string;
  display_name: string;
  timezone: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  try {
    const body = await req.json().catch(() => ({}));

    // The reminder job runs on a schedule in the database and proves itself with a shared secret.
    if (body.type === 'reminders') {
      if (req.headers.get('x-cron-secret') !== Deno.env.get('CRON_SECRET')) return json({ error: 'Not allowed' }, 401);
      return json(await sendReminders());
    }

    // Everything else comes from the app, sent by a signed-in person.
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
    const { data } = await admin.auth.getUser(token);
    const user = data.user;
    if (!user) return json({ error: 'Sign in first' }, 401);

    if (body.type === 'test') {
      const { data: subs } = await admin.from('push_subscriptions').select('id').eq('user_id', user.id);
      const failures: string[] = [];
      const sent = await sendTo(
        user.id,
        { title: 'Us, Planned ♡', body: 'Notifications are on.', url: '/', tag: 'test' },
        failures,
      );
      return json({ devices: subs?.length ?? 0, sent, failures });
    }

    if (body.type === 'message') return json(await notifyMessage(user.id, body.id));
    if (body.type === 'proposal' || body.type === 'accepted') return json(await notifyDate(user.id, body.id, body.type));

    return json({ error: 'Unknown request' }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});

// ---------- Sending ----------

async function sendTo(userId: string, payload: Payload, failures: string[] = []): Promise<number> {
  const { data: subs } = await admin.from('push_subscriptions').select('id, endpoint, p256dh, auth').eq('user_id', userId);
  let sent = 0;
  for (const sub of subs ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(payload),
      );
      sent++;
    } catch (error) {
      const details = error as { statusCode?: number; body?: string; message?: string };
      const reason = `${details.statusCode ?? 'no status'} ${details.body || details.message || String(error)}`.trim();
      console.error('Push failed:', reason);
      failures.push(reason);
      // The phone or browser turned notifications off or the app was removed: forget that subscription.
      if (details.statusCode === 404 || details.statusCode === 410) {
        await admin.from('push_subscriptions').delete().eq('id', sub.id);
      }
    }
  }
  return sent;
}

async function membersOf(coupleId: string): Promise<Member[]> {
  const { data } = await admin.from('members').select('user_id, display_name, timezone').eq('couple_id', coupleId);
  return (data ?? []) as Member[];
}

function when(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  }).format(new Date(iso));
}

function timeOnly(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone }).format(new Date(iso));
}

const shorten = (text: string, max = 120) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

// ---------- New message ----------

async function notifyMessage(senderId: string, messageId: string) {
  const { data: message } = await admin.from('messages').select('id, date_id, user_id, body').eq('id', messageId).single();
  if (!message || message.user_id !== senderId) return { sent: 0 };

  const { data: date } = await admin.from('dates').select('id, title, couple_id').eq('id', message.date_id).single();
  if (!date) return { sent: 0 };

  const members = await membersOf(date.couple_id);
  const sender = members.find((m) => m.user_id === senderId);
  let sent = 0;
  for (const m of members.filter((m) => m.user_id !== senderId)) {
    sent += await sendTo(m.user_id, {
      title: `${sender?.display_name ?? 'New message'} · ${date.title}`,
      body: shorten(message.body),
      url: `/?date=${date.id}`,
      tag: `message-${date.id}`,
    });
  }
  return { sent };
}

// ---------- Proposed or accepted time ----------

async function notifyDate(senderId: string, dateId: string, kind: 'proposal' | 'accepted') {
  const { data: date } = await admin.from('dates').select('id, title, couple_id, status, starts_at').eq('id', dateId).single();
  if (!date) return { sent: 0 };

  const members = await membersOf(date.couple_id);
  const sender = members.find((m) => m.user_id === senderId);
  if (!sender) return { sent: 0 };
  if (kind === 'accepted' && date.status !== 'confirmed') return { sent: 0 };

  let sent = 0;
  for (const m of members.filter((m) => m.user_id !== senderId)) {
    sent += await sendTo(m.user_id, {
      title: kind === 'accepted' ? `${sender.display_name} said yes ♡` : `${sender.display_name} proposed a time`,
      body: `${date.title} · ${when(date.starts_at, m.timezone)}`,
      url: `/?date=${date.id}`,
      tag: `date-${date.id}`,
    });
  }
  return { sent };
}

// ---------- Reminders ----------

// Turns a wall-clock time in a time zone (like 7:00 PM in America/New_York) into a real moment.
function zonedTime(year: number, month: number, day: number, hour: number, timeZone: string): number {
  const guess = Date.UTC(year, month - 1, day, hour);
  const offset = (t: number) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone,
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
      })
        .formatToParts(new Date(t))
        .map((part) => [part.type, part.value]),
    );
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  const first = guess - offset(guess);
  return guess - offset(first);
}

function localDay(iso: string, timeZone: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  );
  return { year: +p.year, month: +p.month, day: +p.day };
}

async function sendReminders() {
  const now = Date.now();
  const hour = 3_600_000;
  const { data: dates } = await admin
    .from('dates')
    .select('id, title, couple_id, starts_at, location_name')
    .eq('status', 'confirmed')
    .gt('starts_at', new Date(now).toISOString())
    .lt('starts_at', new Date(now + 36 * hour).toISOString());

  let sent = 0;
  for (const date of dates ?? []) {
    const start = new Date(date.starts_at).getTime();
    for (const m of await membersOf(date.couple_id)) {
      const { year, month, day } = localDay(date.starts_at, m.timezone);
      // 7 PM the evening before, in this person's own time zone.
      const eveningBefore = zonedTime(year, month, day - 1, 19, m.timezone);
      const place = date.location_name ? ` at ${date.location_name}` : '';

      let kind: 'evening_before' | 'two_hours' | null = null;
      let payload: Payload | null = null;
      if (now >= start - 2 * hour) {
        kind = 'two_hours';
        payload = {
          title: `In 2 hours: ${date.title}`,
          body: `${timeOnly(date.starts_at, m.timezone)}${place}. Time to get ready ♡`,
          url: `/?date=${date.id}`,
          tag: `reminder-${date.id}`,
        };
      } else if (now >= eveningBefore && now < eveningBefore + 3 * hour) {
        kind = 'evening_before';
        payload = {
          title: `Tomorrow: ${date.title}`,
          body: `${timeOnly(date.starts_at, m.timezone)}${place}`,
          url: `/?date=${date.id}`,
          tag: `reminder-${date.id}`,
        };
      }
      if (!kind || !payload) continue;

      // Record it first so a reminder is never sent twice, even if the job runs again.
      const { data: fresh } = await admin
        .from('reminders_sent')
        .upsert(
          { date_id: date.id, user_id: m.user_id, kind, starts_at: date.starts_at },
          { onConflict: 'date_id,user_id,kind,starts_at', ignoreDuplicates: true },
        )
        .select('date_id');
      if (fresh && fresh.length > 0) sent += await sendTo(m.user_id, payload);
    }
  }
  return { checked: dates?.length ?? 0, sent };
}
