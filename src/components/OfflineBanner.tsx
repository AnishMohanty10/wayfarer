import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useTheme } from '../theme';

export const OfflineBanner: React.FC = () => {
  const { isOffline } = useNetworkStatus();
  const { colors, spacing, typography } = useTheme();

  if (!isOffline) return null;

  return (
    <View
      accessible={true}
      accessibilityRole="alert"
      accessibilityLabel="You are currently offline. Changes are saved locally on your device."
      style={[
        styles.banner,
        {
          backgroundColor: colors.warning,
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.md,
        },
      ]}
    >
      <MaterialCommunityIcons name="cloud-off-outline" size={16} color="#ffffff" style={styles.icon} />
      <Text style={[styles.text, { fontSize: typography.fontSizes.xs }]}>
        Offline Mode • All memories safely saved to local storage
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  icon: {
    marginRight: 6,
  },
  text: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
