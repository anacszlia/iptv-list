import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { formatTime } from '@/src/lib/time';
import type { Reminder } from '@/src/types';

export const REMINDER_CHANNEL = 'sky-lembretes';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, {
    name: 'Lembretes da programação',
    importance: 6,
    vibrationPattern: [0, 180, 120, 180],
    lightColor: '#E10600',
  });
}

export async function getPermissionStatus(): Promise<string> {
  if (Platform.OS === 'web') return 'undetermined';
  const current = await Notifications.getPermissionsAsync();
  return current.status;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await ensureNotificationChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export async function cancelReminderNotification(notificationId?: string): Promise<void> {
  if (!notificationId || Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function scheduleReminderNotification(reminder: Reminder): Promise<string | undefined> {
  if (Platform.OS === 'web') return undefined;
  const fireAt = reminder.notifyAt;
  if (reminder.start <= Date.now()) {
    return undefined;
  }

  const seconds = Math.max(1, Math.round((fireAt - Date.now()) / 1000));
  const trigger =
    fireAt <= Date.now()
      ? null
      : {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(fireAt),
          channelId: REMINDER_CHANNEL,
        };

  return Notifications.scheduleNotificationAsync({
    identifier: reminder.id,
    content: {
      title: `${reminder.channelName} às ${formatTime(reminder.start)}`,
      body: reminder.title,
      data: {
        url: `/programa?channelId=${encodeURIComponent(reminder.channelId)}&start=${reminder.start}`,
        reminderId: reminder.id,
      },
      sound: true,
    },
    trigger: trigger ?? { seconds, channelId: REMINDER_CHANNEL },
  });
}

export async function rescheduleReminders(reminders: Reminder[]): Promise<Reminder[]> {
  await ensureNotificationChannel();
  const next: Reminder[] = [];

  for (const reminder of reminders) {
    await cancelReminderNotification(reminder.notificationId ?? reminder.id);
    if (reminder.start <= Date.now()) {
      continue;
    }
    const notificationId = await scheduleReminderNotification(reminder);
    next.push({ ...reminder, notificationId });
  }

  return next;
}
