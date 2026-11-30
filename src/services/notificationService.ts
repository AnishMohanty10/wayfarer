import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const REMINDER_NOTIFICATION_ID = 'wayfarer_daily_reminder';
const ANDROID_CHANNEL_ID = 'wayfarer_journal_reminders';

export const NotificationService = {
  async init(): Promise<void> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'Daily Journal Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#22c55e',
        description: 'Friendly reminders to capture places and memories you experienced today.',
      });
    }
  },

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      return finalStatus === 'granted';
    } catch (e) {
      console.warn('Error requesting notification permissions:', e);
      return false;
    }
  },

  async scheduleDailyReminder(hour: number, minute: number): Promise<boolean> {
    if (Platform.OS === 'web') return false;

    try {
      await this.cancelDailyReminder();

      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return false;
      }

      await Notifications.scheduleNotificationAsync({
        identifier: REMINDER_NOTIFICATION_ID,
        content: {
          title: 'Time for your travel journal ✈️',
          body: "Where did today's journey take you? Capture a photo and record a memory in Wayfarer.",
          sound: true,
          data: { screen: 'capture' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          channelId: ANDROID_CHANNEL_ID,
        },
      });

      return true;
    } catch (err) {
      console.warn('Failed to schedule daily reminder notification:', err);
      return false;
    }
  },

  async cancelDailyReminder(): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
      await Notifications.cancelScheduledNotificationAsync(REMINDER_NOTIFICATION_ID);
    } catch (e) {
      console.warn('Error cancelling notification:', e);
    }
  },
};
