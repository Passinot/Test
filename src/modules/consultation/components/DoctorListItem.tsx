import React, { memo, useCallback } from 'react';
import { Text, StyleSheet, Pressable, View } from 'react-native';
import { Doctor } from '@/data/generators/doctors';
import { Card } from '@/shared/components/Card';
import { Badge } from '@/shared/components/Badge';
import { useTheme } from '@/core/theme/ThemeContext';
import { formatCurrency } from '@/shared/utils/helpers';

type Props = {
  doctor: Doctor;
  onPress: (doctor: Doctor) => void;
};

export const DoctorListItem = memo(function DoctorListItem({ doctor, onPress }: Props) {
  const { theme } = useTheme();
  const handlePress = useCallback(() => onPress(doctor), [doctor, onPress]);

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${doctor.name}, ${doctor.specialization}, ${doctor.experienceYears} years experience, Rating ${doctor.rating}, Fee ${doctor.consultationFee} rupees`}>
      <Card>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: theme.colors.text }]}>{doctor.name}</Text>
            <Text style={[styles.spec, { color: theme.colors.primary }]}>{doctor.specialization}</Text>
          </View>
          {doctor.availableToday ? (
            <Badge label="Available Today" variant="success" size="sm" />
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
            📍 {doctor.city} · {doctor.experienceYears} yrs exp
          </Text>
          <Text style={[styles.rating, { color: theme.colors.secondary }]}>
            ★ {doctor.rating.toFixed(1)}
          </Text>
        </View>

        <View style={styles.footerRow}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
            🗣 {doctor.languages.join(', ')}
          </Text>
          <Text style={[styles.fee, { color: theme.colors.primary }]}>
            {formatCurrency(doctor.consultationFee)}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  spec: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rating: {
    fontWeight: '700',
    fontSize: 13,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(150,150,150,0.2)',
    paddingTop: 8,
    marginTop: 2,
  },
  fee: {
    fontSize: 15,
    fontWeight: '800',
  },
});
