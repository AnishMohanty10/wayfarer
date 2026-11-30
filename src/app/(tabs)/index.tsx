import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '../../theme';
import { useJournalStore } from '../../store/useJournalStore';
import { useAppStore } from '../../store/useAppStore';
import { JournalCard } from '../../features/journal/JournalCard';
import { JournalCardSkeleton } from '../../components/SkeletonLoader';
import { EmptyState } from '../../components/EmptyState';
import { PlatformPressable } from '../../components/PlatformPressable';
import { ScreenHeader } from '../../components/ScreenHeader';
import { HapticsUtil } from '../../utils/haptics';

export default function JournalListScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();

  const entries = useJournalStore((state) => state.entries);
  const isLoading = useJournalStore((state) => state.isLoading);
  const fetchEntries = useJournalStore((state) => state.fetchEntries);
  const deleteEntry = useJournalStore((state) => state.deleteEntry);
  const toggleFavorite = useJournalStore((state) => state.toggleFavorite);

  const hasCompletedOnboarding = useAppStore((state) => state.hasCompletedOnboarding);

  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'favorites'>('all');

  useEffect(() => {
    if (!hasCompletedOnboarding) {
      router.replace('/onboarding');
    }
  }, [hasCompletedOnboarding]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    HapticsUtil.light();
    await fetchEntries();
    setRefreshing(false);
  }, [fetchEntries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesSearch =
        search.trim() === '' ||
        entry.title.toLowerCase().includes(search.toLowerCase()) ||
        entry.placeName.toLowerCase().includes(search.toLowerCase()) ||
        entry.note.toLowerCase().includes(search.toLowerCase());

      const matchesFilter = activeFilter === 'all' || (activeFilter === 'favorites' && entry.isFavorite);

      return matchesSearch && matchesFilter;
    });
  }, [entries, search, activeFilter]);

  const handleOpenDetail = (id: string) => {
    router.push(`/entry/${id}`);
  };

  const renderFilterChips = () => (
    <View style={[styles.filterRow, { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm }]}>
      <PlatformPressable
        onPress={() => {
          HapticsUtil.selection();
          setActiveFilter('all');
        }}
        style={[
          styles.chip,
          {
            backgroundColor: activeFilter === 'all' ? colors.primary : colors.surfaceSubtle,
            borderColor: activeFilter === 'all' ? colors.primary : colors.border,
            borderRadius: borderRadius.full,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
          },
        ]}
      >
        <Text
          style={[
            styles.chipText,
            {
              color: activeFilter === 'all' ? '#ffffff' : colors.textSecondary,
              fontSize: typography.fontSizes.xs,
              fontWeight: typography.weights.semibold,
            },
          ]}
        >
          All Memories ({entries.length})
        </Text>
      </PlatformPressable>

      <PlatformPressable
        onPress={() => {
          HapticsUtil.selection();
          setActiveFilter('favorites');
        }}
        style={[
          styles.chip,
          {
            backgroundColor: activeFilter === 'favorites' ? colors.primary : colors.surfaceSubtle,
            borderColor: activeFilter === 'favorites' ? colors.primary : colors.border,
            borderRadius: borderRadius.full,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
            marginLeft: spacing.sm,
          },
        ]}
      >
        <MaterialCommunityIcons
          name="heart"
          size={14}
          color={activeFilter === 'favorites' ? '#ffffff' : colors.danger}
          style={{ marginRight: 4 }}
        />
        <Text
          style={[
            styles.chipText,
            {
              color: activeFilter === 'favorites' ? '#ffffff' : colors.textSecondary,
              fontSize: typography.fontSizes.xs,
              fontWeight: typography.weights.semibold,
            },
          ]}
        >
          Favorites ({entries.filter((e) => e.isFavorite).length})
        </Text>
      </PlatformPressable>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScreenHeader
        title="Journal"
        subtitle={`${entries.length} place${entries.length === 1 ? '' : 's'} recorded`}
        largeTitle={true}
        rightAction={
          <PlatformPressable
            onPress={() => router.push('/capture')}
            style={[
              styles.headerAddBtn,
              {
                backgroundColor: colors.primaryLight,
                borderRadius: borderRadius.full,
              },
            ]}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Add new entry"
          >
            <MaterialCommunityIcons name="plus" size={24} color={colors.primary} />
          </PlatformPressable>
        }
      />

      {/* Search Bar */}
      <View style={[styles.searchContainer, { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }]}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.inputBackground,
              borderColor: colors.border,
              borderRadius: borderRadius.md,
              paddingHorizontal: spacing.md,
            },
          ]}
        >
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
          <TextInput
            placeholder="Search memories, cities, or notes..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            style={[
              styles.searchInput,
              {
                color: colors.text,
                fontSize: typography.fontSizes.sm,
              },
            ]}
            returnKeyType="search"
            accessibilityLabel="Search entries"
          />
          {search !== '' ? (
            <PlatformPressable onPress={() => setSearch('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
            </PlatformPressable>
          ) : null}
        </View>
      </View>

      {renderFilterChips()}

      {/* List or Skeleton Loading */}
      {isLoading && entries.length === 0 ? (
        <View style={{ paddingHorizontal: spacing.lg }}>
          <JournalCardSkeleton />
          <JournalCardSkeleton />
          <JournalCardSkeleton />
        </View>
      ) : (
        <FlatList
          data={filteredEntries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingHorizontal: spacing.lg,
              paddingBottom: spacing.xxxl * 2,
            },
            filteredEntries.length === 0 && { flex: 1 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item }) => (
            <JournalCard
              entry={item}
              onPress={() => handleOpenDetail(item.id)}
              onDelete={() => deleteEntry(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={search ? 'text-search' : 'book-plus-outline'}
              title={search ? 'No Matches Found' : 'No Travel Memories Yet'}
              description={
                search
                  ? `No journal entries match "${search}". Try searching for another city or keyword.`
                  : 'Capture the places you visit, pin your memories on the map, and preserve your journeys.'
              }
              actionTitle={search ? undefined : 'Capture First Memory'}
              onAction={search ? undefined : () => router.push('/capture')}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerAddBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    width: '100%',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: 8,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  chipText: {},
  listContent: {
    paddingTop: 8,
  },
});
