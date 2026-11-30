import React, { useMemo } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { useJournalStore } from '@/store/useJournalStore';
import { FileStorageService } from '@/services/fileStorage';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PlatformPressable } from '@/components/PlatformPressable';
import { AppButton } from '@/components/AppButton';
import { HapticsUtil } from '@/utils/haptics';

const { width } = Dimensions.get('window');

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, spacing, typography, borderRadius } = useTheme();

  const entries = useJournalStore((state) => state.entries);
  const deleteEntry = useJournalStore((state) => state.deleteEntry);
  const toggleFavorite = useJournalStore((state) => state.toggleFavorite);

  const entry = useMemo(() => {
    return entries.find((e) => e.id === id);
  }, [entries, id]);

  if (!entry) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Memory Not Found" showBack={true} />
        <View style={styles.notFoundContent}>
          <MaterialCommunityIcons name="map-marker-remove-outline" size={56} color={colors.textMuted} />
          <Text style={[styles.notFoundText, { color: colors.textSecondary, marginTop: spacing.md }]}>
            This journal entry could not be found or was removed.
          </Text>
          <AppButton
            title="Return to Journal"
            variant="primary"
            onPress={() => router.replace('/(tabs)')}
            style={{ marginTop: spacing.lg }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const formattedDate = new Date(entry.createdAt).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleShare = async () => {
    HapticsUtil.light();
    await FileStorageService.shareEntry(entry);
  };

  const handleDelete = () => {
    HapticsUtil.medium();
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this memory? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEntry(entry.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScreenHeader
        title={entry.title}
        showBack={true}
        rightAction={
          <View style={styles.headerActions}>
            <PlatformPressable
              onPress={() => toggleFavorite(entry.id)}
              style={styles.actionBtn}
              accessible={true}
              accessibilityLabel="Favorite"
            >
              <MaterialCommunityIcons
                name={entry.isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={entry.isFavorite ? '#ef4444' : colors.text}
              />
            </PlatformPressable>

            <PlatformPressable
              onPress={handleShare}
              style={styles.actionBtn}
              accessible={true}
              accessibilityLabel="Share entry"
            >
              <MaterialCommunityIcons
                name={Platform.OS === 'ios' ? 'export-variant' : 'share-variant'}
                size={22}
                color={colors.text}
              />
            </PlatformPressable>

            <PlatformPressable
              onPress={() => router.push(`/entry/edit/${entry.id}`)}
              style={styles.actionBtn}
              accessible={true}
              accessibilityLabel="Edit entry"
            >
              <MaterialCommunityIcons name="pencil-outline" size={22} color={colors.text} />
            </PlatformPressable>

            <PlatformPressable
              onPress={handleDelete}
              style={styles.actionBtn}
              accessible={true}
              accessibilityLabel="Delete entry"
            >
              <MaterialCommunityIcons name="trash-can-outline" size={22} color={colors.danger} />
            </PlatformPressable>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Photo view */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: entry.photoUri }} style={styles.image} resizeMode="cover" />
        </View>

        {/* Content details */}
        <View style={[styles.body, { padding: spacing.xl }]}>
          <Text
            style={[
              styles.date,
              {
                color: colors.textMuted,
                fontSize: typography.fontSizes.sm,
                fontWeight: typography.weights.medium,
                marginBottom: spacing.xs,
              },
            ]}
          >
            {formattedDate}
          </Text>

          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                fontSize: typography.fontSizes.xxl,
                fontWeight: typography.weights.heavy,
                marginBottom: spacing.md,
              },
            ]}
          >
            {entry.title}
          </Text>

          {/* Location Chip */}
          <View
            style={[
              styles.locationCard,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                marginBottom: spacing.xl,
              },
            ]}
          >
            <View style={styles.locationHeader}>
              <MaterialCommunityIcons name="map-marker-radius" size={22} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Text
                  style={[
                    styles.placeName,
                    {
                      color: colors.text,
                      fontSize: typography.fontSizes.md,
                      fontWeight: typography.weights.bold,
                    },
                  ]}
                >
                  {entry.placeName}
                </Text>
                {entry.address ? (
                  <Text style={[styles.address, { color: colors.textSecondary, fontSize: typography.fontSizes.xs }]}>
                    {entry.address}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={[styles.coordinatesRow, { marginTop: spacing.sm }]}>
              <Text style={[styles.coordinates, { color: colors.textMuted, fontSize: typography.fontSizes.xs }]}>
                Coordinates: {entry.latitude.toFixed(4)}°, {entry.longitude.toFixed(4)}°
              </Text>
            </View>
          </View>

          {/* Note content */}
          <Text
            style={[
              styles.sectionTitle,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.xs,
                fontWeight: typography.weights.bold,
                letterSpacing: 1,
                marginBottom: spacing.sm,
              },
            ]}
          >
            JOURNAL NOTE
          </Text>
          <Text
            style={[
              styles.noteText,
              {
                color: colors.text,
                fontSize: typography.fontSizes.md,
                lineHeight: typography.lineHeights.md,
              },
            ]}
          >
            {entry.note}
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    padding: 6,
    marginLeft: 6,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  imageContainer: {
    width: '100%',
    height: width * 0.75,
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  body: {},
  date: {},
  title: {
    letterSpacing: -0.5,
  },
  locationCard: {
    borderWidth: 1,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  placeName: {},
  address: {
    marginTop: 2,
  },
  coordinatesRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(150, 150, 150, 0.15)',
    paddingTop: 6,
  },
  coordinates: {},
  sectionTitle: {},
  noteText: {},
  notFoundContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundText: {
    textAlign: 'center',
  },
});
