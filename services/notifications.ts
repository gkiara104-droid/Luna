import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { effectiveBedtime, hmToMinutes, minutesToHM, parseHM } from './schedule';
import type { Settings } from './types';

const CH_REMINDER = 'reminders';
const CH_ALARM = 'alarm';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureChannels() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CH_REMINDER, {
    name: 'Recordatorios de sueño',
    importance: Notifications.AndroidImportance.HIGH,
    lightColor: '#B79CE8',
  });
  await Notifications.setNotificationChannelAsync(CH_ALARM, {
    name: 'Despertador',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 500, 300, 500, 300, 800],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: true,
    enableVibrate: true,
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Reprograma todo: alarma semanal y recordatorios de los próximos 14 días
 * (se recalculan cada vez que cambian los ajustes o se abre la app, así el
 * ajuste gradual de la hora de dormir se respeta).
 */
export async function rescheduleAll(s: Settings) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await ensureChannels();

  if (s.alarmOn) {
    const { h, m } = parseHM(s.wake);
    // expo: weekday 1 = domingo; nuestros días: 0 = lunes
    for (let i = 0; i < 7; i++) {
      if (!s.alarmDays[i]) continue;
      const weekday = ((i + 1) % 7) + 1;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Buenos días',
          body: 'Es hora de despertar. Abre Luna para detener el sonido.',
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
          data: { type: 'alarm' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour: h,
          minute: m,
          channelId: CH_ALARM,
        },
      });
    }
  }

  if (!s.windDownOn && !s.bedtimeReminderOn) return;

  const now = new Date();
  for (let d = 0; d < 14; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    const bed = effectiveBedtime(s, day);
    const bedMin = hmToMinutes(bed);

    const at = (minutes: number) => {
      const t = new Date(day);
      t.setHours(0, 0, 0, 0);
      t.setMinutes(minutes);
      return t;
    };

    if (s.windDownOn) {
      const t = at(bedMin - s.windDownMin);
      if (t.getTime() > now.getTime()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🌙 Empieza a desconectar',
            body: `Quedan ${s.windDownMin} min para tu hora de dormir (${bed}). Luces tenues y fuera pantallas.`,
            data: { type: 'winddown' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: t,
            channelId: CH_REMINDER,
          },
        });
      }
    }
    if (s.bedtimeReminderOn) {
      const t = at(bedMin);
      if (t.getTime() > now.getTime()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '😴 Hora de dormir',
            body: 'Es tu hora objetivo. Pulsa "Empezar sueño" y descansa.',
            data: { type: 'bedtime' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: t,
            channelId: CH_REMINDER,
          },
        });
      }
    }
  }
}

export function nextWakeLabel(s: Settings): string {
  return s.alarmOn ? s.wake : '--:--';
}

export { minutesToHM };
