import { useState, useEffect, useCallback } from 'react';
import { BiometricService, BiometricStatus } from '../services/biometricService';

export function useBiometrics() {
  const [status, setStatus] = useState<BiometricStatus>({
    isAvailable: false,
    hasHardware: false,
    isEnrolled: false,
    biometryType: 'None',
  });
  const [loading, setLoading] = useState(true);

  const checkBiometrics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await BiometricService.getStatus();
      setStatus(res);
      return res;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkBiometrics();
  }, [checkBiometrics]);

  const authenticate = useCallback(async (message?: string) => {
    return await BiometricService.authenticate(message);
  }, []);

  return {
    ...status,
    loading,
    checkBiometrics,
    authenticate,
  };
}
