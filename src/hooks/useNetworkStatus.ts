import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppStore } from '../store/useAppStore';

export function useNetworkStatus() {
  const isOffline = useAppStore((state) => state.isOffline);
  const setIsOffline = useAppStore((state) => state.setIsOffline);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = state.isConnected === false || state.isInternetReachable === false;
      setIsOffline(offline);
    });

    return () => {
      unsubscribe();
    };
  }, [setIsOffline]);

  return { isOffline };
}
