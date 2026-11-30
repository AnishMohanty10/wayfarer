import React, { useState, useRef, useMemo } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/theme';
import { useJournalStore } from '@/store/useJournalStore';
import { JournalEntry } from '@/types/journal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PlatformPressable } from '@/components/PlatformPressable';
import { EmptyState } from '@/components/EmptyState';
import { HapticsUtil } from '@/utils/haptics';

// Safely require react-native-maps only if on native
let MapView: any = null;
let Marker: any = null;

if (Platform.OS !== 'web') {
  try {
    const Maps = require('react-native-maps');
    MapView = Maps.default || Maps;
    Marker = Maps.Marker;
  } catch (err) {
    console.warn('react-native-maps not available in this environment:', err);
  }
}

export default function MapScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();
  const entries = useJournalStore((state) => state.entries);

  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(
    entries.length > 0 ? entries[0] : null
  );
  const [filterFavorites, setFilterFavorites] = useState(false);

  const mapRef = useRef<any>(null);

  const displayEntries = useMemo(() => {
    if (filterFavorites) {
      return entries.filter((e) => e.isFavorite);
    }
    return entries;
  }, [entries, filterFavorites]);

  const defaultRegion = useMemo(() => {
    if (entries.length > 0) {
      return {
        latitude: entries[0].latitude,
        longitude: entries[0].longitude,
        latitudeDelta: 2.5,
        longitudeDelta: 2.5,
      };
    }
    return {
      latitude: 37.7749,
      longitude: -122.4194,
      latitudeDelta: 5.0,
      longitudeDelta: 5.0,
    };
  }, [entries]);

  const handleSelectEntry = (entry: JournalEntry) => {
    HapticsUtil.selection();
    setSelectedEntry(entry);
    if (mapRef.current && mapRef.current.animateToRegion) {
      mapRef.current.animateToRegion({
        latitude: entry.latitude,
        longitude: entry.longitude,
        latitudeDelta: 0.8,
        longitudeDelta: 0.8,
      }, 500);
    }
  };

  const handleOpenDetail = (id: string) => {
    HapticsUtil.light();
    router.push(`/entry/${id}`);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScreenHeader
        title="Travel Map"
        subtitle={`${entries.length} pinned destination${entries.length === 1 ? '' : 's'}`}
        rightAction={
          <PlatformPressable
            onPress={() => {
              HapticsUtil.selection();
              setFilterFavorites(!filterFavorites);
            }}
            style={[
              styles.filterBtn,
              {
                backgroundColor: filterFavorites ? colors.primaryLight : colors.surfaceSubtle,
                borderColor: filterFavorites ? colors.primary : colors.border,
                borderRadius: borderRadius.full,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={filterFavorites ? 'heart' : 'heart-outline'}
              size={18}
              color={filterFavorites ? colors.danger : colors.textSecondary}
            />
          </PlatformPressable>
        }
      />

      {entries.length === 0 ? (
        <EmptyState
          icon="map-search-outline"
          title="No Map Memories"
          description="Your captured places and travel photos will appear here on your world map."
          actionTitle="Capture a Place"
          onAction={() => router.push('/capture')}
        />
      ) : (
        <View style={styles.mapContainer}>
          {MapView ? (
            <MapView
              ref={mapRef}
              style={StyleSheet.absoluteFill}
              initialRegion={defaultRegion}
              showsUserLocation={true}
              showsCompass={true}
            >
              {displayEntries.map((entry) => (
                <Marker
                  key={entry.id}
                  coordinate={{
                    latitude: entry.latitude,
                    longitude: entry.longitude,
                  }}
                  title={entry.title}
                  description={entry.placeName}
                  onPress={() => handleSelectEntry(entry)}
                >
                  <View
                    style={[
                      styles.customMarker,
                      {
                        backgroundColor: selectedEntry?.id === entry.id ? colors.primary : colors.surfaceElevated,
                        borderColor: colors.surface,
                        borderRadius: borderRadius.full,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="camera"
                      size={14}
                      color={selectedEntry?.id === entry.id ? '#ffffff' : colors.primary}
                    />
                  </View>
                </Marker>
              ))}
            </MapView>
          ) : (
            // Web / non-native fallback preview
            <View style={[styles.fallbackContainer, { backgroundColor: colors.surfaceSubtle }]}>
              <MaterialCommunityIcons name="earth" size={64} color={colors.primary} />
              <Text
                style={[
                  styles.fallbackTitle,
                  {
                    color: colors.text,
                    fontSize: typography.fontSizes.lg,
                    fontWeight: typography.weights.bold,
                    marginTop: spacing.md,
                  },
                ]}
              >
                Interactive Map View
              </Text>
              <Text
                style={[
                  styles.fallbackDesc,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.fontSizes.sm,
                    textAlign: 'center',
                    maxWidth: 280,
                    marginTop: spacing.xs,
                  },
                ]}
              >
                Displaying {displayEntries.length} location coordinates across your journey.
              </Text>
            </View>
          )}

          {/* Bottom Selected Entry Card Carousel */}
          {selectedEntry ? (
            <View
              style={[
                styles.bottomCardWrapper,
                {
                  bottom: spacing.lg,
                  left: spacing.lg,
                  right: spacing.lg,
                },
              ]}
            >
              <PlatformPressable
                onPress={() => handleOpenDetail(selectedEntry.id)}
                style={[
                  styles.bottomCard,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderRadius: borderRadius.lg,
                    borderColor: colors.border,
                    padding: spacing.md,
                  },
                ]}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={`View ${selectedEntry.title} in ${selectedEntry.placeName}`}
              >
                <Image
                  source={{ uri: selectedEntry.photoUri }}
                  style={[styles.bottomCardThumb, { borderRadius: borderRadius.md }]}
                  resizeMode="cover"
                />
                <View style={styles.bottomCardDetails}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.bottomCardTitle,
                      {
                        color: colors.text,
                        fontSize: typography.fontSizes.md,
                        fontWeight: typography.weights.bold,
                      },
                    ]}
                  >
                    {selectedEntry.title}
                  </Text>
                  <View style={styles.bottomCardLocRow}>
                    <MaterialCommunityIcons name="map-marker" size={14} color={colors.primary} />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.bottomCardLocText,
                        {
                          color: colors.primary,
                          fontSize: typography.fontSizes.xs,
                          fontWeight: typography.weights.semibold,
                        },
                      ]}
                    >
                      {selectedEntry.placeName}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.bottomCardNote,
                      {
                        color: colors.textSecondary,
                        fontSize: typography.fontSizes.xs,
                        marginTop: 2,
                      },
                    ]}
                  >
                    {selectedEntry.note}
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
              </PlatformPressable>
            </View>
          ) : null}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  fallbackContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  fallbackTitle: {},
  fallbackDesc: {},
  customMarker: {
    padding: 6,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  bottomCardWrapper: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  bottomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  bottomCardThumb: {
    width: 60,
    height: 60,
  },
  bottomCardDetails: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  bottomCardTitle: {},
  bottomCardLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  bottomCardLocText: {
    marginLeft: 2,
  },
  bottomCardNote: {},
});
