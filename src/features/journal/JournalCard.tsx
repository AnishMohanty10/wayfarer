import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { JournalEntry } from '@/types/journal';
import { useTheme } from '@/theme';
import { PlatformPressable } from '@/components/PlatformPressable';
import { HapticsUtil } from '@/utils/haptics';

interface JournalCardProps {
  entry: JournalEntry;
  onPress: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

export const JournalCard: React.FC<JournalCardProps> = ({
  entry,
  onPress,
  onDelete,
  onToggleFavorite,
}) => {
  const { colors, spacing, typography, borderRadius } = useTheme();

  const formattedDate = new Date(entry.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const renderRightActions = () => {
    return (
      <View style={styles.deleteActionWrapper}>
        <PlatformPressable
          onPress={() => {
            HapticsUtil.medium();
            onDelete();
          }}
          style={[styles.deleteButton, { backgroundColor: colors.danger }]}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`Delete entry ${entry.title}`}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={24} color="#ffffff" />
          <Text style={styles.deleteText}>Delete</Text>
        </PlatformPressable>
      </View>
    );
  };

  return (
    <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
      <PlatformPressable
        onPress={() => {
          HapticsUtil.light();
          onPress();
        }}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`${entry.title}, at ${entry.placeName}, on ${formattedDate}`}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: borderRadius.lg,
            marginBottom: spacing.md,
          },
        ]}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: entry.photoUri }}
            style={[styles.image, { borderRadius: borderRadius.md }]}
            resizeMode="cover"
          />
          <PlatformPressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={entry.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            style={[
              styles.favoriteBadge,
              {
                backgroundColor: colors.overlay,
                borderRadius: borderRadius.full,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={entry.isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={entry.isFavorite ? '#ef4444' : '#ffffff'}
            />
          </PlatformPressable>
        </View>

        <View style={[styles.content, { padding: spacing.md }]}>
          <View style={styles.headerRow}>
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
              {entry.title}
            </Text>
            <Text
              style={[
                styles.date,
                {
                  color: colors.textMuted,
                  fontSize: typography.fontSizes.xs,
                },
              ]}
            >
              {formattedDate}
            </Text>
          </View>

          <View style={[styles.locationRow, { marginVertical: spacing.xs }]}>
            <MaterialCommunityIcons
              name="map-marker-outline"
              size={15}
              color={colors.primary}
              style={{ marginRight: 4 }}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.locationText,
                {
                  color: colors.primary,
                  fontSize: typography.fontSizes.xs,
                  fontWeight: typography.weights.medium,
                },
              ]}
            >
              {entry.placeName}
            </Text>
          </View>

          <Text
            numberOfLines={2}
            style={[
              styles.note,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.sm,
                lineHeight: 20,
              },
            ]}
          >
            {entry.note}
          </Text>
        </View>
      </PlatformPressable>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  imageContainer: {
    width: '100%',
    height: 190,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: {
    flex: 1,
    marginRight: 8,
  },
  date: {
    fontWeight: '500',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    flex: 1,
  },
  note: {
    marginTop: 2,
  },
  deleteActionWrapper: {
    marginBottom: 16,
    width: 90,
    justifyContent: 'center',
    alignItems: 'stretch',
  },
  deleteButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    marginLeft: 8,
  },
  deleteText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
});
