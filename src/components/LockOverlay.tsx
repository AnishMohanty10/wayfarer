import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme';
import { AppButton } from './AppButton';
import { HapticsUtil } from '@/utils/haptics';

export const LockOverlay: React.FC = () => {
  const isAppLocked = useAppStore((state) => state.isAppLocked);
  const biometricLockEnabled = useAppStore((state) => state.biometricLockEnabled);
  const unlockWithBiometrics = useAppStore((state) => state.unlockWithBiometrics);
  const { colors, spacing, typography, borderRadius } = useTheme();

  useEffect(() => {
    if (isAppLocked && biometricLockEnabled) {
      unlockWithBiometrics();
    }
  }, [isAppLocked, biometricLockEnabled, unlockWithBiometrics]);

  if (!isAppLocked || !biometricLockEnabled) return null;

  const handleUnlock = async () => {
    HapticsUtil.light();
    const success = await unlockWithBiometrics();
    if (!success) {
      HapticsUtil.error();
    }
  };

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.container,
        { backgroundColor: colors.background, zIndex: 99999 },
      ]}
      accessible={true}
      accessibilityRole="alert"
      accessibilityLabel="App is locked. Biometric authentication required."
    >
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: colors.primaryLight,
            borderRadius: borderRadius.full,
            width: 96,
            height: 96,
            marginBottom: spacing.xl,
          },
        ]}
      >
        <MaterialCommunityIcons name="shield-lock-outline" size={48} color={colors.primary} />
      </View>

      <Text
        style={[
          styles.title,
          {
            color: colors.text,
            fontSize: typography.fontSizes.xxl,
            fontWeight: typography.weights.bold,
            marginBottom: spacing.sm,
          },
        ]}
      >
        Wayfarer is Locked
      </Text>

      <Text
        style={[
          styles.subtitle,
          {
            color: colors.textSecondary,
            fontSize: typography.fontSizes.sm,
            marginBottom: spacing.xxxl,
          },
        ]}
      >
        Authenticate using Face ID or your fingerprint to view your travel memories.
      </Text>

      <AppButton
        title="Unlock Journal"
        variant="primary"
        size="lg"
        onPress={handleUnlock}
        icon={<MaterialCommunityIcons name="fingerprint" size={24} color={colors.primaryContrast} />}
        style={{ width: '80%' }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
  },
});
