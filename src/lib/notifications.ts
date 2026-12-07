import * as Notifications from 'expo-notifications';
import { translate } from './i18n';
import type { Lang, ReminderSettings } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export type ReminderStatus = 'off' | 'ok' | 'denied' | 'error';

async function ensureChannel(): Promise<string | undefined> {
  try {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Recordatorio diario',
      importance: Notifications.AndroidImportance.HIGH,
    });
    return 'default';
  } catch (e) {
    console.log('ERROR CANAL:', String(e));
    return undefined;
  }
}

async function doSync(r: ReminderSettings, lang: Lang, skipToday: boolean): Promise<ReminderStatus> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!r.enabled) return 'off';
    const channelId = await ensureChannel();
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return 'denied';

    // 30 avisos con fecha concreta (más fiables que un aviso diario repetido).
    // Se vuelven a programar cada vez que se abre la app.
    const when = new Date();
    when.setHours(r.hour, r.minute, 0, 0);
    if (skipToday || when.getTime() <= Date.now()) when.setDate(when.getDate() + 1);
    for (let k = 0; k < 30; k++) {
      await Notifications.scheduleNotificationAsync({
        content: { title: translate(lang, 'notif_title'), body: translate(lang, 'notif_body') },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(when.getTime()),
          ...(channelId ? { channelId } : {}),
        },
      });
      when.setDate(when.getDate() + 1);
    }
    return 'ok';
  } catch (e) {
    console.log('ERROR RECORDATORIO:', String(e));
    return 'error';
  }
}

// Las llamadas se encadenan para que dos cambios seguidos no dupliquen avisos
let chain: Promise<unknown> = Promise.resolve();

/**
 * Programa (o cancela) los avisos diarios.
 * skipToday = true cuando ya se ha completado la sesión de hoy: el primer aviso es mañana.
 */
export function syncReminder(r: ReminderSettings, lang: Lang, skipToday: boolean): Promise<ReminderStatus> {
  const run = chain.then(() => doSync(r, lang, skipToday));
  chain = run.catch(() => undefined);
  return run;
}

/** Aviso de prueba a los 10 segundos. */
export async function testReminder(lang: Lang): Promise<boolean> {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return false;
    await Notifications.scheduleNotificationAsync({
      content: { title: translate(lang, 'notif_title'), body: translate(lang, 'notif_body') },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10 },
    });
    return true;
  } catch (e) {
    console.log('ERROR PRUEBA:', String(e));
    return false;
  }
}
