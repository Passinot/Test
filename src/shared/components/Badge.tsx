import React, { memo } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';

export type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'neutral';

type Props = {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export const Badge = memo(function Badge({
  label,
  variant = 'primary',
  size = 'sm',
  style,
  textStyle,
}: Props) {
  const { theme } = useTheme();

  const getColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: theme.colors.chip, text: theme.colors.primary };
      case 'secondary':
        return { bg: theme.colors.chipActive, text: theme.colors.secondary };
      case 'success':
        return { bg: theme.mode === 'dark' ? '#1B381E' : '#E8F5E9', text: theme.colors.success };
      case 'warning':
        return { bg: theme.mode === 'dark' ? '#3B2D12' : '#FFF8E1', text: theme.colors.warning };
      case 'error':
        return { bg: theme.mode === 'dark' ? '#3B1818' : '#FFEBEE', text: theme.colors.error };
      case 'neutral':
      default:
        return { bg: theme.colors.chip, text: theme.colors.textSecondary };
    }
  };

  const { bg, text } = getColors();

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        { backgroundColor: bg },
        style,
      ]}>
      <Text
        style={[
          styles.text,
          size === 'sm' ? styles.textSm : styles.textMd,
          { color: text },
          textStyle,
        ]}>
        {label}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  text: {
    fontWeight: '700',
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 13,
  },
});
