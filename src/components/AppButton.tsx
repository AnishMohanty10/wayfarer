import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme';
import { PlatformPressable } from './PlatformPressable';
import { HapticsUtil } from '../utils/haptics';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const { colors, spacing, borderRadius, typography } = useTheme();

  const handlePress = () => {
    if (disabled || loading) return;
    HapticsUtil.light();
    onPress();
  };

  const getContainerStyles = (): ViewStyle => {
    let bg: string = colors.primary;
    let border: string = 'transparent';
    let borderWidth = 0;

    switch (variant) {
      case 'primary':
        bg = colors.primary;
        break;
      case 'secondary':
        bg = colors.surfaceElevated;
        border = colors.border;
        borderWidth = 1;
        break;
      case 'outline':
        bg = 'transparent';
        border = colors.primary;
        borderWidth = 1.5;
        break;
      case 'ghost':
        bg = 'transparent';
        break;
      case 'danger':
        bg = colors.danger;
        break;
    }

    let minHeight = 48; // minimum 44pt touch target
    let paddingHorizontal = spacing.xl;
    let paddingVertical = spacing.sm;

    if (size === 'sm') {
      minHeight = 44;
      paddingHorizontal = spacing.md;
      paddingVertical = spacing.xs;
    } else if (size === 'lg') {
      minHeight = 56;
      paddingHorizontal = spacing.xxl;
      paddingVertical = spacing.md;
    }

    return {
      backgroundColor: bg,
      borderColor: border,
      borderWidth,
      minHeight,
      paddingHorizontal,
      paddingVertical,
      borderRadius: borderRadius.md,
      opacity: disabled ? 0.5 : 1,
    };
  };

  const getTextStyles = (): TextStyle => {
    let color: string = colors.primaryContrast;

    switch (variant) {
      case 'primary':
      case 'danger':
        color = colors.isDark ? colors.surface : '#ffffff';
        break;
      case 'secondary':
        color = colors.text;
        break;
      case 'outline':
      case 'ghost':
        color = colors.primary;
        break;
    }

    return {
      color,
      fontSize: size === 'sm' ? typography.fontSizes.sm : typography.fontSizes.md,
      fontWeight: typography.weights.semibold,
      textAlign: 'center',
    };
  };

  return (
    <PlatformPressable
      onPress={handlePress}
      disabled={disabled || loading}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[styles.base, getContainerStyles(), style]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? colors.primary : colors.primaryContrast}
        />
      ) : (
        <>
          {icon ? <>{icon}</> : null}
          <Text style={[getTextStyles(), icon ? { marginLeft: spacing.sm } : undefined, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </PlatformPressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
