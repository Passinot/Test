import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { logger } from '@/core/logging/logger';
import { crashReporter } from '@/core/logging/crashReporter';
import { useTheme } from '@/core/theme/ThemeContext';

type Props = {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error?: Error; onReset: () => void }>;
  onReset?: () => void;
};

type State = {
  hasError: boolean;
  error?: Error;
};

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logger.error('ErrorBoundary', error.message, info.componentStack);
    crashReporter.captureException(error, {
      componentStack: info.componentStack,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const Fallback = this.props.fallback;
        return <Fallback error={this.state.error} onReset={this.handleReset} />;
      }
      return <DefaultErrorFallback message={this.state.error?.message} onRetry={this.handleReset} />;
    }
    return this.props.children;
  }
}

function DefaultErrorFallback({ message, onRetry }: { message?: string; onRetry: () => void }) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={styles.icon}>🌿⚠️</Text>
      <Text style={[styles.title, { color: theme.colors.text }]} accessibilityRole="header">
        Something went wrong
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        {message ?? 'An unexpected error occurred in the application.'}
      </Text>
      <Pressable
        onPress={onRetry}
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        accessibilityRole="button"
        accessibilityLabel="Try again">
        <Text style={styles.buttonText}>Reload screen</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  icon: {
    fontSize: 40,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
