import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query';
import NetInfo from '@react-native-community/netinfo';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/core/theme/ThemeContext';
import { ToastProvider } from '@/core/toast/ToastContext';
import { ErrorBoundary } from '@/core/errors/ErrorBoundary';
import { RootNavigator } from '@/app/navigation/RootNavigator';
import { initI18n } from '@/core/i18n';
import { remoteConfig } from '@/core/featureFlags/featureFlags';
import { syncQueue } from '@/core/offline/syncQueue';
import { LoadingSpinner } from '@/shared/components/EmptyState';

onlineManager.setEventListener(setOnline =>
  NetInfo.addEventListener(state => {
    setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    void syncQueue.process();
  }),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 2,
      networkMode: 'offlineFirst',
    },
    mutations: {
      networkMode: 'offlineFirst',
    },
  },
});

export function AppProviders() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void (async () => {
      await initI18n();
      await remoteConfig.fetch();
      await syncQueue.process();
      setReady(true);
    })();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <ToastProvider>
              <ErrorBoundary>
                {ready ? <RootNavigator /> : <LoadingSpinner />}
              </ErrorBoundary>
            </ToastProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
