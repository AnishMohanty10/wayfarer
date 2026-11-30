import React, { useState, useEffect } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, ThemePreference } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { useJournalStore } from '../../store/useJournalStore';
import { useBiometrics } from '../../hooks/useBiometrics';
import { FileStorageService } from '../../services/fileStorage';
import { LocationService } from '../../services/locationService';
import { NotificationService } from '../../services/notificationService';
import { ScreenHeader } from '../../components/ScreenHeader';
import { PlatformPressable } from '../../components/PlatformPressable';
import { AppButton } from '../../components/AppButton';
import { HapticsUtil } from '../../utils/haptics';

export default function SettingsScreen() {
  const { colors, spacing, typography, borderRadius, preference, setPreference } = useTheme();

  const biometricLockEnabled = useAppStore((state) => state.biometricLockEnabled);
  const setBiometricLockEnabled = useAppStore((state) => state.setBiometricLockEnabled);
  const dailyReminderEnabled = useAppStore((state) => state.dailyReminderEnabled);
  const dailyReminderHour = useAppStore((state) => state.dailyReminderHour);
  const dailyReminderMinute = useAppStore((state) => state.dailyReminderMinute);
  const setDailyReminder = useAppStore((state) => state.setDailyReminder);

  const entries = useJournalStore((state) => state.entries);

  const { isAvailable, biometryType } = useBiometrics();

  const [reminderHour, setReminderHour] = useState(dailyReminderHour);
  const [reminderMinute, setReminderMinute] = useState(dailyReminderMinute);
  const [exporting, setExporting] = useState(false);

  // Time picker options for reminder
  const reminderTimeOptions = [
    { label: '7:00 PM', hour: 19, minute: 0 },
    { label: '8:00 PM', hour: 20, minute: 0 },
    { label: '9:00 PM', hour: 21, minute: 0 },
    { label: '10:00 PM', hour: 22, minute: 0 },
  ];

  const handleToggleBiometrics = async (value: boolean) => {
    HapticsUtil.selection();
    const success = await setBiometricLockEnabled(value);
    if (!success && value) {
      Alert.alert(
        'Biometrics Not Configured',
        `Please ensure ${biometryType || 'biometrics'} is set up and enrolled in your device settings.`
      );
    }
  };

  const handleToggleReminder = async (value: boolean) => {
    HapticsUtil.selection();
    const success = await setDailyReminder(value, reminderHour, reminderMinute);
    if (!success && value) {
      Alert.alert(
        'Permission Needed',
        'Notification permissions are required to deliver your daily journaling reminder.'
      );
    }
  };

  const handleSelectReminderTime = async (h: number, m: number) => {
    HapticsUtil.selection();
    setReminderHour(h);
    setReminderMinute(m);
    if (dailyReminderEnabled) {
      await setDailyReminder(true, h, m);
    }
  };

  const handleExportJson = async () => {
    if (entries.length === 0) {
      Alert.alert('No Entries', 'Create some journal entries first before exporting.');
      return;
    }
    setExporting(true);
    HapticsUtil.light();
    try {
      await FileStorageService.exportEntriesAsJson(entries);
      HapticsUtil.success();
    } catch (e) {
      console.warn('Export failed:', e);
      Alert.alert('Export Failed', 'An error occurred while exporting your journal data.');
    } finally {
      setExporting(false);
    }
  };

  const themeOptions: { label: string; value: ThemePreference; icon: keyof typeof MaterialCommunityIcons.glyphMap }[] = [
    { label: 'System', value: 'system', icon: 'theme-light-dark' },
    { label: 'Light', value: 'light', icon: 'white-balance-sunny' },
    { label: 'Dark', value: 'dark', icon: 'weather-night' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScreenHeader title="Settings" subtitle="Preferences & Security" largeTitle={true} />

      <ScrollView contentContainerStyle={[styles.content, { padding: spacing.lg }]}>
        {/* Appearance Section */}
        <Text
          style={[
            styles.sectionHeader,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSizes.xs,
              fontWeight: typography.weights.bold,
              marginBottom: spacing.xs,
            },
          ]}
        >
          APPEARANCE
        </Text>
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderRadius: borderRadius.lg,
              padding: spacing.md,
              marginBottom: spacing.xl,
            },
          ]}
        >
          <View style={styles.themeSelector}>
            {themeOptions.map((opt) => {
              const isSelected = preference === opt.value;
              return (
                <PlatformPressable
                  key={opt.value}
                  onPress={() => {
                    HapticsUtil.selection();
                    setPreference(opt.value);
                  }}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceSubtle,
                      borderColor: isSelected ? colors.primary : colors.border,
                      borderRadius: borderRadius.md,
                      paddingVertical: spacing.sm,
                    },
                  ]}
                  accessible={true}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                >
                  <MaterialCommunityIcons
                    name={opt.icon}
                    size={18}
                    color={isSelected ? '#ffffff' : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.themeLabel,
                      {
                        color: isSelected ? '#ffffff' : colors.text,
                        fontSize: typography.fontSizes.xs,
                        fontWeight: typography.weights.semibold,
                        marginTop: 4,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </PlatformPressable>
              );
            })}
          </View>
        </View>

        {/* Security Section */}
        <Text
          style={[
            styles.sectionHeader,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSizes.xs,
              fontWeight: typography.weights.bold,
              marginBottom: spacing.xs,
            },
          ]}
        >
          SECURITY & PRIVACY
        </Text>
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderRadius: borderRadius.lg,
              padding: spacing.md,
              marginBottom: spacing.xl,
            },
          ]}
        >
          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text
                style={[
                  styles.rowTitle,
                  {
                    color: colors.text,
                    fontSize: typography.fontSizes.md,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                {biometryType || 'Biometric'} App Lock
              </Text>
              <Text
                style={[
                  styles.rowDesc,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.fontSizes.xs,
                    marginTop: 2,
                  },
                ]}
              >
                Require {biometryType || 'Face ID / Fingerprint'} when opening Wayfarer
              </Text>
            </View>
            <Switch
              value={biometricLockEnabled}
              onValueChange={handleToggleBiometrics}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={Platform.OS === 'android' ? '#ffffff' : undefined}
            />
          </View>
        </View>

        {/* Daily Reminders Section */}
        <Text
          style={[
            styles.sectionHeader,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSizes.xs,
              fontWeight: typography.weights.bold,
              marginBottom: spacing.xs,
            },
          ]}
        >
          DAILY JOURNALING REMINDER
        </Text>
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderRadius: borderRadius.lg,
              padding: spacing.md,
              marginBottom: spacing.xl,
            },
          ]}
        >
          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text
                style={[
                  styles.rowTitle,
                  {
                    color: colors.text,
                    fontSize: typography.fontSizes.md,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                Evening Reminder
              </Text>
              <Text
                style={[
                  styles.rowDesc,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.fontSizes.xs,
                    marginTop: 2,
                  },
                ]}
              >
                Receive a daily nudge to record memories and places visited
              </Text>
            </View>
            <Switch
              value={dailyReminderEnabled}
              onValueChange={handleToggleReminder}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={Platform.OS === 'android' ? '#ffffff' : undefined}
            />
          </View>

          {dailyReminderEnabled ? (
            <View style={[styles.timeOptionsRow, { marginTop: spacing.md, paddingTop: spacing.md, borderTopColor: colors.borderSubtle, borderTopWidth: 1 }]}>
              {reminderTimeOptions.map((opt) => {
                const isSelected = reminderHour === opt.hour && reminderMinute === opt.minute;
                return (
                  <PlatformPressable
                    key={opt.label}
                    onPress={() => handleSelectReminderTime(opt.hour, opt.minute)}
                    style={[
                      styles.timeChip,
                      {
                        backgroundColor: isSelected ? colors.primary : colors.surfaceSubtle,
                        borderColor: isSelected ? colors.primary : colors.border,
                        borderRadius: borderRadius.full,
                        paddingHorizontal: spacing.sm,
                        paddingVertical: spacing.xs,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.timeText,
                        {
                          color: isSelected ? '#ffffff' : colors.text,
                          fontSize: typography.fontSizes.xs,
                          fontWeight: typography.weights.semibold,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </PlatformPressable>
                );
              })}
            </View>
          ) : null}
        </View>

        {/* Data & Backup Section */}
        <Text
          style={[
            styles.sectionHeader,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSizes.xs,
              fontWeight: typography.weights.bold,
              marginBottom: spacing.xs,
            },
          ]}
        >
          DATA MANAGEMENT
        </Text>
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderRadius: borderRadius.lg,
              padding: spacing.md,
              marginBottom: spacing.xl,
            },
          ]}
        >
          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text
                style={[
                  styles.rowTitle,
                  {
                    color: colors.text,
                    fontSize: typography.fontSizes.md,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                Export Journal as JSON
              </Text>
              <Text
                style={[
                  styles.rowDesc,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.fontSizes.xs,
                    marginTop: 2,
                  },
                ]}
              >
                Download or share an unencrypted JSON backup of all {entries.length} entries
              </Text>
            </View>
          </View>
          <View style={{ marginTop: spacing.md }}>
            <AppButton
              title="Export All Entries (.JSON)"
              variant="outline"
              size="md"
              loading={exporting}
              onPress={handleExportJson}
              icon={<MaterialCommunityIcons name="cloud-download-outline" size={20} color={colors.primary} />}
            />
          </View>
        </View>

        {/* Privacy & Version info */}
        <View style={styles.footer}>
          <Text style={[styles.brand, { color: colors.textMuted, fontSize: typography.fontSizes.xs }]}>
            Wayfarer v1.0.0 • 100% Offline & Private
          </Text>
          <Text style={[styles.subBrand, { color: colors.textMuted, fontSize: typography.fontSizes.xs, marginTop: 4 }]}>
            Photos and notes remain exclusively on your device.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  sectionHeader: {
    letterSpacing: 0.8,
  },
  sectionCard: {
    borderWidth: 1,
  },
  themeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
  },
  themeLabel: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowInfo: {
    flex: 1,
    marginRight: 16,
  },
  rowTitle: {},
  rowDesc: {},
  timeOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  timeChip: {
    borderWidth: 1,
  },
  timeText: {},
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  brand: {
    fontWeight: '600',
  },
  subBrand: {
    textAlign: 'center',
  },
});
