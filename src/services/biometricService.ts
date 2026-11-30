import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export interface BiometricStatus {
  isAvailable: boolean;
  hasHardware: boolean;
  isEnrolled: boolean;
  biometryType: string;
}

export const BiometricService = {
  async getStatus(): Promise<BiometricStatus> {
    if (Platform.OS === 'web') {
      return {
        isAvailable: false,
        hasHardware: false,
        isEnrolled: false,
        biometryType: 'None',
      };
    }

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

      let biometryType = 'Biometrics';
      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        biometryType = Platform.OS === 'ios' ? 'Face ID' : 'Face Unlock';
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        biometryType = Platform.OS === 'ios' ? 'Touch ID' : 'Fingerprint';
      }

      return {
        isAvailable: hasHardware && isEnrolled,
        hasHardware,
        isEnrolled,
        biometryType,
      };
    } catch (e) {
      console.warn('Biometric check failed:', e);
      return {
        isAvailable: false,
        hasHardware: false,
        isEnrolled: false,
        biometryType: 'None',
      };
    }
  },

  async authenticate(promptMessage: string = 'Unlock Wayfarer to view your travel journal'): Promise<boolean> {
    if (Platform.OS === 'web') {
      return true;
    }

    try {
      const status = await this.getStatus();
      if (!status.isAvailable) {
        // Fallback: If hardware is missing or user has no biometrics enrolled, allow access
        return true;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
        fallbackLabel: 'Use Device Passcode',
      });

      return result.success;
    } catch (error) {
      console.warn('Authentication error:', error);
      return false;
    }
  },
};
