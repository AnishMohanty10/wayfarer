import React, { useState, useEffect } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { useJournalStore } from '@/store/useJournalStore';
import { useCamera } from '@/hooks/useCamera';
import { ScreenHeader } from '@/components/ScreenHeader';
import { AppButton } from '@/components/AppButton';
import { PlatformPressable } from '@/components/PlatformPressable';
import { HapticsUtil } from '@/utils/haptics';

export default function EditEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, spacing, typography, borderRadius } = useTheme();

  const entries = useJournalStore((state) => state.entries);
  const updateEntry = useJournalStore((state) => state.updateEntry);
  const { pickFromLibrary, takePhoto } = useCamera();

  const entry = entries.find((e) => e.id === id);

  const [title, setTitle] = useState(entry?.title || '');
  const [note, setNote] = useState(entry?.note || '');
  const [placeName, setPlaceName] = useState(entry?.placeName || '');
  const [photoUri, setPhotoUri] = useState(entry?.photoUri || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (entry) {
      setTitle(entry.title);
      setNote(entry.note);
      setPlaceName(entry.placeName);
      setPhotoUri(entry.photoUri);
    }
  }, [entry]);

  if (!entry) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Entry Not Found" showBack={true} />
      </SafeAreaView>
    );
  }

  const handlePickPhoto = async () => {
    HapticsUtil.light();
    const photo = await pickFromLibrary();
    if (photo) {
      setPhotoUri(photo.uri);
    }
  };

  const handleTakePhoto = async () => {
    HapticsUtil.light();
    const photo = await takePhoto();
    if (photo) {
      setPhotoUri(photo.uri);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    HapticsUtil.success();

    await updateEntry(entry.id, {
      title: title.trim(),
      note: note.trim(),
      placeName: placeName.trim(),
      photoUri,
    });

    setSaving(false);
    router.back();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader
          title="Edit Memory"
          showBack={true}
          rightAction={
            <AppButton
              title="Save"
              variant="primary"
              size="sm"
              onPress={handleSave}
              loading={saving}
              disabled={!title.trim() || saving}
            />
          }
        />

        <ScrollView contentContainerStyle={[styles.content, { padding: spacing.lg }]}>
          {/* Photo with replace button */}
          <View style={styles.photoContainer}>
            <Image
              source={{ uri: photoUri }}
              style={[styles.photo, { borderRadius: borderRadius.lg }]}
              resizeMode="cover"
            />
            <View style={styles.photoButtons}>
              <PlatformPressable
                onPress={handleTakePhoto}
                style={[styles.photoBtn, { backgroundColor: colors.overlay, borderRadius: borderRadius.full }]}
              >
                <MaterialCommunityIcons name="camera" size={16} color="#ffffff" />
                <Text style={styles.photoBtnText}>Camera</Text>
              </PlatformPressable>
              <PlatformPressable
                onPress={handlePickPhoto}
                style={[styles.photoBtn, { backgroundColor: colors.overlay, borderRadius: borderRadius.full }]}
              >
                <MaterialCommunityIcons name="image" size={16} color="#ffffff" />
                <Text style={styles.photoBtnText}>Library</Text>
              </PlatformPressable>
            </View>
          </View>

          {/* Place Name */}
          <View style={{ marginTop: spacing.lg }}>
            <Text
              style={[
                styles.label,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSizes.xs,
                  fontWeight: typography.weights.bold,
                  marginBottom: spacing.xs,
                },
              ]}
            >
              PLACE NAME
            </Text>
            <TextInput
              value={placeName}
              onChangeText={setPlaceName}
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.border,
                  borderRadius: borderRadius.md,
                  color: colors.text,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.md,
                },
              ]}
            />
          </View>

          {/* Title */}
          <View style={{ marginTop: spacing.md }}>
            <Text
              style={[
                styles.label,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSizes.xs,
                  fontWeight: typography.weights.bold,
                  marginBottom: spacing.xs,
                },
              ]}
            >
              TITLE
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.border,
                  borderRadius: borderRadius.md,
                  color: colors.text,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.md,
                },
              ]}
            />
          </View>

          {/* Note */}
          <View style={{ marginTop: spacing.md }}>
            <Text
              style={[
                styles.label,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSizes.xs,
                  fontWeight: typography.weights.bold,
                  marginBottom: spacing.xs,
                },
              ]}
            >
              NOTE
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.border,
                  borderRadius: borderRadius.md,
                  color: colors.text,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.md,
                },
              ]}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  photoContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoButtons: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 6,
  },
  photoBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  label: {
    letterSpacing: 0.8,
  },
  input: {
    borderWidth: 1,
  },
  textArea: {
    borderWidth: 1,
    minHeight: 120,
  },
});
