import React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '../theme';
import { PlatformPressable } from './PlatformPressable';
import { HapticsUtil } from '../utils/haptics';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  largeTitle?: boolean;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightAction,
  largeTitle = false,
}) => {
  const { colors, spacing, typography } = useTheme();

  const handleBack = () => {
    HapticsUtil.light();
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          borderBottomColor: colors.borderSubtle,
          borderBottomWidth: 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.left}>
          {showBack ? (
            <PlatformPressable
              onPress={handleBack}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={[
                styles.backButton,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={Platform.OS === 'ios' ? 'chevron-left' : 'arrow-left'}
                size={24}
                color={colors.text}
              />
            </PlatformPressable>
          ) : null}
          {!largeTitle ? (
            <View style={styles.titleWrapper}>
              <Text
                numberOfLines={1}
                style={[
                  styles.title,
                  {
                    color: colors.text,
                    fontSize: typography.fontSizes.lg,
                    fontWeight: typography.weights.bold,
                  },
                ]}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  numberOfLines={1}
                  style={[
                    styles.subtitle,
                    {
                      color: colors.textSecondary,
                      fontSize: typography.fontSizes.xs,
                    },
                  ]}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        {rightAction ? <View style={styles.right}>{rightAction}</View> : null}
      </View>

      {largeTitle ? (
        <View style={{ marginTop: spacing.sm }}>
          <Text
            style={[
              styles.largeTitle,
              {
                color: colors.text,
                fontSize: typography.fontSizes.display,
                fontWeight: typography.weights.heavy,
              },
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSizes.sm,
                  marginTop: 2,
                },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  titleWrapper: {
    flex: 1,
  },
  title: {
    letterSpacing: -0.3,
  },
  largeTitle: {
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
