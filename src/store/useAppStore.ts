import { create } from 'zustand';
import { BiometricService } from '../services/biometricService';
import { NotificationService } from '../services/notificationService';

interface AppState {
  hasCompletedOnboarding: boolean;
  isAppLocked: boolean;
  biometricLockEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderHour: number;
  dailyReminderMinute: number;
  isOffline: boolean;

  // Actions
  setCompletedOnboarding: (completed: boolean) => void;
  setAppLocked: (locked: boolean) => void;
  unlockWithBiometrics: () => Promise<boolean>;
  setBiometricLockEnabled: (enabled: boolean) => Promise<boolean>;
  setDailyReminder: (enabled: boolean, hour: number, minute: number) => Promise<boolean>;
  setIsOffline: (isOffline: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  hasCompletedOnboarding: false,
  isAppLocked: false,
  biometricLockEnabled: false,
  dailyReminderEnabled: false,
  dailyReminderHour: 20, // 8:00 PM default
  dailyReminderMinute: 0,
  isOffline: false,

  setCompletedOnboarding: (hasCompletedOnboarding: boolean) => {
    set({ hasCompletedOnboarding });
  },

  setAppLocked: (isAppLocked: boolean) => {
    set({ isAppLocked });
  },

  unlockWithBiometrics: async () => {
    const success = await BiometricService.authenticate();
    if (success) {
      set({ isAppLocked: false });
    }
    return success;
  },

  setBiometricLockEnabled: async (enabled: boolean) => {
    if (enabled) {
      const status = await BiometricService.getStatus();
      if (!status.isAvailable) {
        // Authenticate check before enabling
        const auth = await BiometricService.authenticate('Confirm biometric enrollment');
        if (!auth) return false;
      }
    }
    set({ biometricLockEnabled: enabled });
    return true;
  },

  setDailyReminder: async (enabled: boolean, hour: number, minute: number) => {
    if (enabled) {
      const scheduled = await NotificationService.scheduleDailyReminder(hour, minute);
      if (!scheduled) {
        set({ dailyReminderEnabled: false });
        return false;
      }
    } else {
      await NotificationService.cancelDailyReminder();
    }
    set({
      dailyReminderEnabled: enabled,
      dailyReminderHour: hour,
      dailyReminderMinute: minute,
    });
    return true;
  },

  setIsOffline: (isOffline: boolean) => {
    set({ isOffline });
  },
}));
