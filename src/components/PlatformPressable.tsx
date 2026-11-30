import React from 'react';
import {
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme';

interface PlatformPressableProps extends PressableProps {
  style?: StyleProp<ViewStyle>;
  rippleColor?: string;
  borderless?: boolean;
}

export const PlatformPressable: React.FC<PlatformPressableProps> = ({
  children,
  style,
  rippleColor,
  borderless = false,
  ...props
}) => {
  const { colors } = useTheme();
  const effectiveRipple = rippleColor || colors.ripple;

  return (
    <Pressable
      android_ripple={{
        color: effectiveRipple,
        borderless,
      }}
      style={({ pressed }) => [
        style,
        Platform.OS === 'ios' && pressed && { opacity: 0.7 },
      ]}
      {...props}
    >
      {children}
    </Pressable>
  );
};
