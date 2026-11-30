import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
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
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '../theme';
import { useCamera } from '../hooks/useCamera';
import { useLocation } from '../hooks/useLocation';
import { useJournalStore } from '../store/useJournalStore';
import { AppButton } from '../components/AppButton';
import { PlatformPressable } from '../components/PlatformPressable';
import { PermissionModal } from '../components/PermissionModal';
import { HapticsUtil } from '../utils/haptics';

export default function CaptureScreen() {
  const { colors, spacing, typography, borderRadius } = useTheme();

  const { takePhoto, pickFromLibrary, loading: mediaLoading } = useCamera();
  const { getCurrentLocation, loading: locationLoading } = useLocation();
  const createEntry = useJournalStore((state) => state.createEntry);

  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [placeName, setPlaceName] = useState('Fetching location...');
  const [address, setAddress] = useState<string | undefined>(undefined);
  const [latitude, setLatitude] = useState(37.7749);
  const [longitude, setLongitude] = useState(-122.4194);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);

  useEffect(() => {
    // Automatically fetch current location when opening capture screen
    async function initLocation() {
      const loc = await getCurrentLocation();
      setLatitude(loc.latitude);
      setLongitude(loc.longitude);
      setPlaceName(loc.placeName);
      setAddress(loc.address);
    }
    initLocation();
  }, [getCurrentLocation]);

  const handleTakePhoto = async () => {
    HapticsUtil.light();
    const photo = await takePhoto();
    if (photo) {
      setPhotoUri(photo.uri);
      setErrorMsg(null);
    }
  };

  const handlePickLibrary = async () => {
    HapticsUtil.light();
    const photo = await pickFromLibrary();
    if (photo) {
      setPhotoUri(photo.uri);
      setErrorMsg(null);
    }
  };

  const handleRefreshLocation = async () => {
    HapticsUtil.light();
    setPlaceName('Refreshing...');
    const loc = await getCurrentLocation();
    setLatitude(loc.latitude);
    setLongitude(loc.longitude);
    setPlaceName(loc.placeName);
    setAddress(loc.address);
  };

  const handleSave = async () => {
    if (!photoUri) {
      setErrorMsg('Please capture or choose a photo for your journal entry.');
      HapticsUtil.error();
      return;
    }

    if (!title.trim()) {
      setErrorMsg('Please enter a title for this memory.');
      HapticsUtil.error();
      return;
    }

    setSaving(true);
    try {
      await createEntry({
        title: title.trim(),
        note: note.trim() || 'No note written.',
        photoUri,
        latitude,
        longitude,
        placeName: placeName || 'Captured Place',
        address,
      });

      router.back();
    } catch (e) {
      console.warn('Failed to save entry:', e);
      setErrorMsg('Failed to save entry. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: spacing.lg,
              paddingVertical: spacing.md,
              borderBottomColor: colors.borderSubtle,
              borderBottomWidth: 1,
            },
          ]}
        >
          <PlatformPressable
            onPress={() => {
              HapticsUtil.light();
              router.back();
            }}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            style={styles.cancelBtn}
          >
            <Text style={{ color: colors.textSecondary, fontSize: typography.fontSizes.md }}>Cancel</Text>
          </PlatformPressable>

          <Text
            style={[
              styles.headerTitle,
              {
                color: colors.text,
                fontSize: typography.fontSizes.lg,
                fontWeight: typography.weights.bold,
              },
            ]}
          >
            New Memory
          </Text>

          <AppButton
            title="Save"
            variant="primary"
            size="sm"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
          />
        </View>

        <ScrollView contentContainerStyle={[styles.scrollContent, { padding: spacing.lg }]}>
          {errorMsg ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: colors.dangerLight,
                  borderColor: colors.danger,
                  borderRadius: borderRadius.md,
                  padding: spacing.md,
                  marginBottom: spacing.md,
                },
              ]}
            >
              <Text style={{ color: colors.danger, fontSize: typography.fontSizes.sm, fontWeight: '600' }}>
                {errorMsg}
              </Text>
            </View>
          ) : null}

          {/* Photo Picker / Preview */}
          {photoUri ? (
            <View style={styles.previewContainer}>
              <Image
                source={{ uri: photoUri }}
                style={[styles.previewImage, { borderRadius: borderRadius.lg }]}
                resizeMode="cover"
              />
              <View style={styles.photoActions}>
                <PlatformPressable
                  onPress={handleTakePhoto}
                  style={[styles.photoActionBtn, { backgroundColor: colors.overlay, borderRadius: borderRadius.full }]}
                >
                  <MaterialCommunityIcons name="camera-retake-outline" size={18} color="#ffffff" />
                  <Text style={styles.photoActionText}>Retake</Text>
                </PlatformPressable>
                <PlatformPressable
                  onPress={handlePickLibrary}
                  style={[styles.photoActionBtn, { backgroundColor: colors.overlay, borderRadius: borderRadius.full }]}
                >
                  <MaterialCommunityIcons name="image-edit-outline" size={18} color="#ffffff" />
                  <Text style={styles.photoActionText}>Library</Text>
                </PlatformPressable>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.photoPlaceholder,
                {
                  backgroundColor: colors.surfaceSubtle,
                  borderColor: colors.border,
                  borderRadius: borderRadius.lg,
                  padding: spacing.xl,
                },
              ]}
            >
              <MaterialCommunityIcons name="camera-plus-outline" size={48} color={colors.primary} />
              <Text
                style={[
                  styles.photoPrompt,
                  {
                    color: colors.text,
                    fontSize: typography.fontSizes.md,
                    fontWeight: typography.weights.semibold,
                    marginTop: spacing.sm,
                  },
                ]}
              >
                Add a photo of your journey
              </Text>
              <Text
                style={[
                  styles.photoSubPrompt,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.fontSizes.xs,
                    marginBottom: spacing.lg,
                  },
                ]}
              >
                Take a shot right now or pick one from your camera roll
              </Text>

              <View style={styles.pickerButtons}>
                <AppButton
                  title="Take Photo"
                  variant="primary"
                  size="md"
                  icon={<MaterialCommunityIcons name="camera" size={20} color="#ffffff" />}
                  onPress={handleTakePhoto}
                  loading={mediaLoading}
                  style={{ flex: 1, marginRight: spacing.sm }}
                />
                <AppButton
                  title="Choose Library"
                  variant="secondary"
                  size="md"
                  icon={<MaterialCommunityIcons name="image" size={20} color={colors.text} />}
                  onPress={handlePickLibrary}
                  loading={mediaLoading}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          )}

          {/* Location Badge */}
          <View
            style={[
              styles.locationBadge,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: borderRadius.md,
                padding: spacing.md,
                marginTop: spacing.md,
              },
            ]}
          >
            <MaterialCommunityIcons name="map-marker" size={20} color={colors.primary} />
            <View style={{ flex: 1, marginHorizontal: spacing.sm }}>
              <TextInput
                value={placeName}
                onChangeText={setPlaceName}
                placeholder="Place name"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.locationInput,
                  {
                    color: colors.text,
                    fontSize: typography.fontSizes.sm,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              />
              {address ? (
                <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: typography.fontSizes.xs }}>
                  {address}
                </Text>
              ) : null}
            </View>
            <PlatformPressable onPress={handleRefreshLocation} disabled={locationLoading}>
              {locationLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <MaterialCommunityIcons name="refresh" size={20} color={colors.textSecondary} />
              )}
            </PlatformPressable>
          </View>

          {/* Title Input */}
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
              TITLE
            </Text>
            <TextInput
              placeholder="e.g. Sunset over Amalfi cliffs"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.border,
                  borderRadius: borderRadius.md,
                  color: colors.text,
                  fontSize: typography.fontSizes.md,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.md,
                },
              ]}
              returnKeyType="next"
            />
          </View>

          {/* Notes Input */}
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
              NOTES & REFLECTIONS
            </Text>
            <TextInput
              placeholder="What made this place unforgettable? The aroma of local coffee, the breeze, the feeling..."
              placeholderTextColor={colors.textMuted}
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
                  fontSize: typography.fontSizes.md,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.md,
                },
              ]}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <PermissionModal
        visible={permissionModalVisible}
        title="Camera Access"
        description="Wayfarer needs access to your camera so you can take travel photos directly inside the app."
        icon="camera"
        confirmTitle="Allow Camera"
        onConfirm={() => {
          setPermissionModalVisible(false);
          handleTakePhoto();
        }}
        onCancel={() => setPermissionModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  headerTitle: {
    letterSpacing: -0.3,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  errorBox: {
    borderWidth: 1,
  },
  previewContainer: {
    position: 'relative',
    width: '100%',
    height: 240,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  photoActions: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
  },
  photoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 8,
  },
  photoActionText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  photoPlaceholder: {
    alignItems: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  photoPrompt: {
    textAlign: 'center',
  },
  photoSubPrompt: {
    textAlign: 'center',
    marginTop: 2,
  },
  pickerButtons: {
    flexDirection: 'row',
    width: '100%',
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  locationInput: {
    padding: 0,
    margin: 0,
  },
  label: {
    letterSpacing: 0.8,
  },
  textInput: {
    borderWidth: 1,
  },
  textArea: {
    borderWidth: 1,
    minHeight: 120,
  },
});
