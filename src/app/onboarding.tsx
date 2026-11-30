import React, { useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '../theme';
import { AppButton } from '../components/AppButton';
import { PlatformPressable } from '../components/PlatformPressable';
import { useAppStore } from '../store/useAppStore';
import { LocationService } from '../services/locationService';
import { BiometricService } from '../services/biometricService';
import { HapticsUtil } from '../utils/haptics';

const { width } = Dimensions.get('window');

interface Slide {
  id: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  tagline: string;
  description: string;
  permissionAction?: () => Promise<void>;
  permissionTitle?: string;
}

export default function OnboardingScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();
  const setCompletedOnboarding = useAppStore((state) => state.setCompletedOnboarding);
  const setBiometricLockEnabled = useAppStore((state) => state.setBiometricLockEnabled);

  const [currentStep, setCurrentStep] = useState(0);
  const [grantedLocations, setGrantedLocations] = useState(false);
  const [grantedBiometrics, setGrantedBiometrics] = useState(false);

  const slides: Slide[] = [
    {
      id: 'intro',
      icon: 'compass-rose',
      title: 'Welcome to Wayfarer',
      tagline: 'Your Private Travel Journal',
      description:
        'Capture unforgettable memories, photos, and destinations in one personal travel diary. Stored securely and 100% offline-first.',
    },
    {
      id: 'location',
      icon: 'map-marker-radius',
      title: 'Remember Every Place',
      tagline: 'Smart Geocoding & Maps',
      description:
        'Wayfarer tags your entries with precise coordinates and city names so you can relive your journeys across an interactive world map.',
      permissionTitle: grantedLocations ? 'Location Access Granted ✓' : 'Allow Location Access',
      permissionAction: async () => {
        const resp = await LocationService.requestPermissions();
        if (resp.status === 'granted') {
          setGrantedLocations(true);
          HapticsUtil.success();
        } else {
          HapticsUtil.warning();
        }
      },
    },
    {
      id: 'privacy',
      icon: 'shield-check',
      title: 'Private & Protected',
      tagline: 'Biometric App Lock',
      description:
        'Protect your intimate personal reflections behind Face ID or Fingerprint lock. Your journal is private to you and never uploaded to public servers.',
      permissionTitle: grantedBiometrics ? 'Biometrics Enabled ✓' : 'Enable Face ID / Fingerprint Lock',
      permissionAction: async () => {
        const authed = await BiometricService.authenticate('Authenticate to enable biometric protection');
        if (authed) {
          await setBiometricLockEnabled(true);
          setGrantedBiometrics(true);
          HapticsUtil.success();
        } else {
          HapticsUtil.warning();
        }
      },
    },
  ];

  const currentSlide = slides[currentStep];

  const handleNext = () => {
    HapticsUtil.light();
    if (currentStep < slides.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = () => {
    HapticsUtil.success();
    setCompletedOnboarding(true);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.xl }]}>
        <Text style={[styles.brand, { color: colors.primary, fontSize: typography.fontSizes.md }]}>
          WAYFARER
        </Text>
        <PlatformPressable onPress={finishOnboarding} accessible={true} accessibilityLabel="Skip onboarding">
          <Text style={[styles.skip, { color: colors.textMuted, fontSize: typography.fontSizes.sm }]}>
            Skip
          </Text>
        </PlatformPressable>
      </View>

      <View style={[styles.content, { paddingHorizontal: spacing.xxl }]}>
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: colors.primaryLight,
              borderRadius: borderRadius.full,
              width: 120,
              height: 120,
              marginBottom: spacing.xxl,
            },
          ]}
        >
          <MaterialCommunityIcons name={currentSlide.icon} size={64} color={colors.primary} />
        </View>

        <Text
          style={[
            styles.tagline,
            {
              color: colors.primary,
              fontSize: typography.fontSizes.sm,
              fontWeight: typography.weights.bold,
              letterSpacing: 1,
              marginBottom: spacing.xs,
            },
          ]}
        >
          {currentSlide.tagline.toUpperCase()}
        </Text>

        <Text
          style={[
            styles.title,
            {
              color: colors.text,
              fontSize: typography.fontSizes.xxl,
              fontWeight: typography.weights.bold,
              marginBottom: spacing.md,
            },
          ]}
        >
          {currentSlide.title}
        </Text>

        <Text
          style={[
            styles.description,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSizes.md,
              lineHeight: 24,
            },
          ]}
        >
          {currentSlide.description}
        </Text>

        {currentSlide.permissionAction ? (
          <View style={{ marginTop: spacing.xl, width: '100%' }}>
            <AppButton
              title={currentSlide.permissionTitle || 'Grant Permission'}
              variant="outline"
              size="md"
              onPress={currentSlide.permissionAction}
              icon={<MaterialCommunityIcons name="check-circle-outline" size={20} color={colors.primary} />}
            />
          </View>
        ) : null}
      </View>

      <View style={[styles.footer, { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg }]}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  borderRadius: borderRadius.full,
                  backgroundColor: index === currentStep ? colors.primary : colors.border,
                  width: index === currentStep ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>

        <AppButton
          title={currentStep === slides.length - 1 ? 'Start Exploring' : 'Continue'}
          variant="primary"
          size="lg"
          onPress={handleNext}
          style={{ width: '100%', marginTop: spacing.lg }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  brand: {
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  skip: {
    fontWeight: '600',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagline: {
    textAlign: 'center',
  },
  title: {
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    maxWidth: 320,
  },
  footer: {
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    height: 8,
    marginHorizontal: 4,
  },
});
