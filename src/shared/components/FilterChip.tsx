import React, { memo } from 'react';
import { Pressable, Text, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '@/core/theme/ThemeContext';

type Props = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  count?: number;
  icon?: string;
  style?: ViewStyle;
};

export const FilterChip = memo(function FilterChip({
  label,
  selected,
  onPress,
  count,
  icon,
  style,
}: Props) {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: Boolean(selected) }}
      accessibilityLabel={`${label}${selected ? ', selected' : ''}`}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.colors.chipActive : theme.colors.chip,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
        },
        style,
      ]}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text
        style={[
          styles.label,
          {
            color: selected ? theme.colors.primary : theme.colors.text,
            fontWeight: selected ? '700' : '500',
          },
        ]}>
        {label}
      </Text>
      {count !== undefined && count > 0 ? (
        <View
          style={[
            styles.badge,
            { backgroundColor: selected ? theme.colors.primary : theme.colors.textSecondary },
          ]}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  icon: {
    fontSize: 12,
    marginRight: 4,
  },
  label: {
    fontSize: 13,
  },
  badge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});
