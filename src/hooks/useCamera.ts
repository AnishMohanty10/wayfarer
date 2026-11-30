import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Linking, Platform } from 'react-native';

export interface PickedPhoto {
  uri: string;
  width?: number;
  height?: number;
}

export function useCamera() {
  const [loading, setLoading] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);

  const requestCameraPermission = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      const granted = status === ImagePicker.PermissionStatus.GRANTED;
      setCameraPermission(granted);
      return granted;
    } catch {
      setCameraPermission(false);
      return false;
    }
  }, []);

  const requestLibraryPermission = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return status === ImagePicker.PermissionStatus.GRANTED;
    } catch {
      return false;
    }
  }, []);

  const takePhoto = useCallback(async (): Promise<PickedPhoto | null> => {
    setLoading(true);
    try {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        return {
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
        };
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [requestCameraPermission]);

  const pickFromLibrary = useCallback(async (): Promise<PickedPhoto | null> => {
    setLoading(true);
    try {
      const hasPermission = await requestLibraryPermission();
      if (!hasPermission) {
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        return {
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
        };
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [requestLibraryPermission]);

  const openSettings = useCallback(() => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  }, []);

  return {
    loading,
    cameraPermission,
    takePhoto,
    pickFromLibrary,
    requestCameraPermission,
    openSettings,
  };
}
