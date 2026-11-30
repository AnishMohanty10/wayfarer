import * as Location from 'expo-location';
import { Platform } from 'react-native';

export interface LocationResult {
  latitude: number;
  longitude: number;
  placeName: string;
  address?: string;
}

export const LocationService = {
  async getPermissions(): Promise<Location.PermissionResponse> {
    return await Location.getForegroundPermissionsAsync();
  },

  async requestPermissions(): Promise<Location.PermissionResponse> {
    return await Location.requestForegroundPermissionsAsync();
  },

  async getCurrentLocation(): Promise<LocationResult> {
    // Default fallback coordinates (e.g. San Francisco) if GPS is denied or unavailable
    const defaultCoords: LocationResult = {
      latitude: 37.7749,
      longitude: -122.4194,
      placeName: 'San Francisco, CA',
      address: 'California, USA',
    };

    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        const req = await Location.requestForegroundPermissionsAsync();
        if (req.status !== 'granted') {
          return defaultCoords;
        }
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = position.coords;
      const reverse = await this.reverseGeocode(latitude, longitude);

      return {
        latitude,
        longitude,
        placeName: reverse.placeName,
        address: reverse.address,
      };
    } catch (error) {
      console.warn('Could not fetch GPS location, returning fallback:', error);
      return defaultCoords;
    }
  },

  async reverseGeocode(latitude: number, longitude: number): Promise<{ placeName: string; address?: string }> {
    try {
      const places = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (places && places.length > 0) {
        const place = places[0];
        const primaryParts = [place.city || place.subregion || place.name, place.region || place.country].filter(Boolean);
        const placeName = primaryParts.join(', ') || 'Unknown Location';

        const addressParts = [
          place.streetNumber,
          place.street,
          place.district,
          place.city,
          place.region,
          place.country,
        ].filter(Boolean);

        return {
          placeName,
          address: addressParts.join(' '),
        };
      }
    } catch (err) {
      console.warn('Reverse geocoding error:', err);
    }

    return {
      placeName: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
      address: undefined,
    };
  },
};
