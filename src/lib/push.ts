// Phone and browser notifications: turning them on and off on this device.
import { supabase } from './supabase';

export type PushStatus = 'unsupported' | 'needs-install' | 'blocked' | 'off' | 'on';

const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export async function pushStatus(): Promise<PushStatus> {
  // iPhones only allow notifications for apps added to the Home Screen.
  if (isIOS() && !isInstalled()) return 'needs-install';
  if (!publicKey || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'denied') return 'blocked';
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  return subscription && Notification.permission === 'granted' ? 'on' : 'off';
}

// The key comes as base64url text; the browser wants raw bytes.
function keyBytes(base64url: string): Uint8Array {
  const padded = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

export async function turnOnPush(userId: string): Promise<PushStatus> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';

  const registration = await navigator.serviceWorker.ready;
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(publicKey!) as BufferSource,
    }));

  const { endpoint, keys } = subscription.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  const saved = await supabase
    .from('push_subscriptions')
    .upsert({ user_id: userId, endpoint, p256dh: keys.p256dh, auth: keys.auth }, { onConflict: 'endpoint' });
  if (saved.error) throw new Error(saved.error.message);

  // Reminders go out at 7 PM in your own time zone, so keep it current.
  await supabase
    .from('members')
    .update({ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })
    .eq('user_id', userId);

  return 'on';
}

export async function turnOffPush(): Promise<PushStatus> {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  if (subscription) {
    await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint);
    await subscription.unsubscribe();
  }
  return 'off';
}

// Asks the notification function to tell the other person about something you just did.
export function notifyPartner(type: 'message' | 'proposal' | 'accepted', id: string) {
  return supabase.functions.invoke('notify', { body: { type, id } }).catch(() => undefined);
}

// Sends a notification to your own devices and says what happened, so problems are visible.
export async function sendTestNotification(): Promise<string> {
  const { data, error } = await supabase.functions.invoke('notify', { body: { type: 'test' } });
  if (error) {
    const detail = await (error as { context?: Response }).context?.text?.().catch(() => '');
    return `Couldn’t reach the notification service: ${detail || error.message}`;
  }
  const result = data as { devices: number; sent: number; failures: string[] };
  if (result.sent > 0) return `Sent to ${result.sent} device${result.sent === 1 ? '' : 's'}. It should pop up in a few seconds.`;
  if (result.devices === 0) return 'No devices are registered yet. Turn notifications off and on again.';
  return `The phone’s notification service refused it: ${result.failures.join(' | ')}`;
}
