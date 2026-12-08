import { Platform } from 'react-native';
import { supabase } from './supabase';

// Clave PÚBLICA VAPID (la privada vive solo en los secrets de Supabase)
const VAPID_PUBLIC = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY;

export const pushSupported =
  Platform.OS === 'web' &&
  typeof navigator !== 'undefined' &&
  'serviceWorker' in navigator &&
  typeof window !== 'undefined' &&
  'PushManager' in window &&
  !!VAPID_PUBLIC;

// La clave VAPID viene en base64url; el navegador la quiere como bytes
function toBytes(b64: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0)) as Uint8Array<ArrayBuffer>;
}

async function currentSub(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export async function isPushOn(): Promise<boolean> {
  if (!pushSupported) return false;
  return !!(await currentSub());
}

export type PushResult = 'ok' | 'denied' | 'unsupported' | 'nologin' | 'error';

/** Pide permiso, crea la suscripción y la guarda en Supabase junto con la hora elegida. */
export async function enablePush(hour: number, minute: number, lang: string): Promise<PushResult> {
  try {
    if (!pushSupported || !supabase) return 'unsupported';
    const { data } = await supabase.auth.getUser();
    const uid = data.user?.id;
    if (!uid) return 'nologin';
    if ((await Notification.requestPermission()) !== 'granted') return 'denied';
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(VAPID_PUBLIC!) }));
    const j = sub.toJSON();
    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        user_id: uid,
        endpoint: sub.endpoint,
        p256dh: j.keys?.p256dh,
        auth: j.keys?.auth,
        hour,
        minute,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        lang,
      },
      { onConflict: 'endpoint' }
    );
    if (error) throw error;
    return 'ok';
  } catch (e) {
    console.log('ERROR PUSH:', String(e));
    return 'error';
  }
}

/** Actualiza hora/idioma de la suscripción ya creada. */
export async function updatePushTime(hour: number, minute: number, lang: string): Promise<void> {
  if (!pushSupported || !supabase) return;
  const sub = await currentSub();
  if (!sub) return;
  await supabase.from('push_subscriptions').update({ hour, minute, lang }).eq('endpoint', sub.endpoint);
}

export async function disablePush(): Promise<void> {
  if (!pushSupported || !supabase) return;
  const sub = await currentSub();
  if (!sub) return;
  await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
  await sub.unsubscribe();
}

/** Sesión de hoy completada: marcar el día como "ya avisado" para que el servidor no envíe el push. */
export async function markDonePush(day: string): Promise<void> {
  if (!pushSupported || !supabase) return;
  const sub = await currentSub();
  if (!sub) return;
  await supabase.from('push_subscriptions').update({ last_sent: day }).eq('endpoint', sub.endpoint);
}
