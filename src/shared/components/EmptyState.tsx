import React, { memo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';

type Props = {
  title?: string;
  message?: string;
};

export const EmptyState = memo(function EmptyState({ title = 'Nothing to show', message }: Props) {
  const { theme } = useTheme();
  return (
    <View style={styles.container} accessibilityRole="text">
      <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
      {message ? <Text style={{ color: theme.colors.textSecondary }}>{message}</Text> : null}
    </View>
  );
});

export const LoadingSpinner = memo(function LoadingSpinner() {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.primary} accessibilityLabel="Loading" />
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
});
