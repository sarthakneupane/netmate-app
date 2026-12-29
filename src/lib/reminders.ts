import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

const CHANNEL = 'daily-reminders';

/** The two fixed daily notifications, at the phone's local time. */
const REMINDERS = [
  { id: 'daily-morning', hour: 7, title: 'NetMate', body: 'Good morning! ☀️ Have a great day and spend wisely.' },
  { id: 'daily-entries', hour: 20, title: 'NetMate', body: 'Did you spend anything today? Add it while you still remember.' },
];

// Without a handler a reminder that falls due while the app is open is never shown.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/**
 * Schedules the reminders on the phone itself, so they need no server. Safe to call on every start:
 * each keeps its own id, so scheduling again replaces it.
 */
export async function scheduleDailyReminders() {
  // Android 13 only asks for permission once a channel exists.
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Daily reminders', importance: AndroidImportance.DEFAULT });
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return;
  for (const { id, hour, title, body } of REMINDERS) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title, body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: CHANNEL },
    });
  }
}
