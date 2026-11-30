import React from 'react';
import { Tabs, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { PlatformPressable } from '@/components/PlatformPressable';
import { HapticsUtil } from '@/utils/haptics';

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom - 4 : 8,
          paddingTop: 8,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.3 : 0.05,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Journal',
          tabBarLabel: 'Journal',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="book-open-page-variant-outline"
              size={size}
              color={color as string}
            />
          ),
        }}
        listeners={{
          tabPress: () => HapticsUtil.selection(),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Map',
          tabBarLabel: 'Map',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="map-marker-radius-outline"
              size={size}
              color={color as string}
            />
          ),
        }}
        listeners={{
          tabPress: () => HapticsUtil.selection(),
        }}
      />
      <Tabs.Screen
        name="capture-tab"
        options={{
          title: 'Capture',
          tabBarLabel: '',
          tabBarButton: () => (
            <View style={styles.fabContainer}>
              <PlatformPressable
                onPress={() => {
                  HapticsUtil.medium();
                  router.push('/capture');
                }}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Capture new journal entry"
                accessibilityHint="Opens camera and journal capture screen"
                style={[
                  styles.fab,
                  {
                    backgroundColor: colors.primary,
                    borderColor: colors.tabBar,
                  },
                ]}
              >
                <MaterialCommunityIcons name="camera-plus" size={26} color="#ffffff" />
              </PlatformPressable>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="cog-outline"
              size={size}
              color={color as string}
            />
          ),
        }}
        listeners={{
          tabPress: () => HapticsUtil.selection(),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  fabContainer: {
    top: -16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
});
