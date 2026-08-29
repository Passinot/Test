import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { syncQueue } from '@/core/offline/syncQueue';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSync, setPendingSync] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const unsubNet = NetInfo.addEventListener(state => {
      setIsOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    });

    const unsubQueue = syncQueue.subscribe((count, syncing) => {
      setPendingSync(count);
      setIsSyncing(syncing);
    });

    return () => {
      unsubNet();
      unsubQueue();
    };
  }, []);

  return { isOnline, pendingSync, isSyncing };
}
