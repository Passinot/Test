import React, { memo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/core/theme/ThemeContext';
import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';

type Props = {
  children: React.ReactNode;
  title?: string;
  headerRight?: React.ReactNode;
  scrollable?: boolean;
};

export const ScreenContainer = memo(function ScreenContainer({
  children,
  title,
  headerRight,
}: Props) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { isOnline, pendingSync, isSyncing } = useNetworkStatus();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 8,
        },
      ]}>
      {!isOnline ? (
        <View style={[styles.offlineBanner, { backgroundColor: theme.colors.warning }]}>
          <Text style={styles.offlineText}>
            ⚡ Offline Mode · Serving Cache {pendingSync > 0 ? `(${pendingSync} queued)` : ''}
          </Text>
        </View>
      ) : isSyncing ? (
        <View style={[styles.offlineBanner, { backgroundColor: theme.colors.primary }]}>
          <View style={styles.syncRow}>
            <ActivityIndicator size="small" color="#fff" style={{ marginRight: 6 }} />
            <Text style={[styles.offlineText, { color: '#fff' }]}>
              Syncing {pendingSync} offline action{pendingSync !== 1 ? 's' : ''}...
            </Text>
          </View>
        </View>
      ) : null}

      {title || headerRight ? (
        <View style={styles.headerRow}>
          {title ? (
            <Text
              style={[styles.title, { color: theme.colors.text }]}
              accessibilityRole="header"
              numberOfLines={1}>
              {title}
            </Text>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          {headerRight ? <View style={styles.headerRight}>{headerRight}</View> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    minHeight: 34,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  offlineBanner: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
