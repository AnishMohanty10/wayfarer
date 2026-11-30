import { useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';
import { LocationService, LocationResult } from '../services/locationService';

export function useLocation() {
  const [loading, setLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
  const [location, setLocation] = useState<LocationResult | null>(null);

  const checkPermission = useCallback(async () => {
    try {
      const resp = await LocationService.getPermissions();
      setPermissionStatus(resp.status);
      return resp.status;
    } catch {
      return Location.PermissionStatus.UNDETERMINED;
    }
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      const resp = await LocationService.requestPermissions();
      setPermissionStatus(resp.status);
      return resp.status;
    } catch {
      return Location.PermissionStatus.DENIED;
    }
  }, []);

  const getCurrentLocation = useCallback(async (): Promise<LocationResult> => {
    setLoading(true);
    try {
      const loc = await LocationService.getCurrentLocation();
      setLocation(loc);
      return loc;
    } finally {
      setLoading(false);
    }
  }, []);

  const openSettings = useCallback(() => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  }, []);

  return {
    loading,
    location,
    permissionStatus,
    checkPermission,
    requestPermission,
    getCurrentLocation,
    openSettings,
  };
}
