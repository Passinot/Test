import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, StyleSheet, View, Pressable } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Badge } from '@/shared/components/Badge';
import { Modal } from '@/shared/components/Modal';
import { LoadingSpinner } from '@/shared/components/EmptyState';
import { consultationRepository } from '@/data/repositories/consultationRepository';
import { TimeSlot } from '@/data/generators/slots';
import { ConsultationStackParamList } from '@/app/navigation/types';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { formatCurrency, formatDate } from '@/shared/utils/helpers';
import { ApiError } from '@/core/api/types';
import { featureFlags } from '@/core/featureFlags/featureFlags';

type Props = NativeStackScreenProps<ConsultationStackParamList, 'DoctorDetail'>;

function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function getDayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDayLabel(iso: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
}

export function DoctorDetailScreen({ route, navigation }: Props) {
  const { doctorId } = route.params;
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [selectedDayKey, setSelectedDayKey] = useState<string>('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const doctorQuery = useQuery({
    queryKey: ['doctor', doctorId],
    queryFn: () => consultationRepository.fetchDoctorById(doctorId),
  });

  const slotsQuery = useQuery({
    queryKey: ['slots', doctorId],
    queryFn: () => consultationRepository.fetchDoctorSlots(doctorId),
  });

  // Group slots by day
  const { dayKeys, slotsByDay } = useMemo(() => {
    const slots = slotsQuery.data ?? [];
    const grouped = new Map<string, TimeSlot[]>();

    for (const slot of slots) {
      const key = getDayKey(slot.startTime);
      const existing = grouped.get(key) ?? [];
      existing.push(slot);
      grouped.set(key, existing);
    }

    const keys = Array.from(grouped.keys());
    return { dayKeys: keys, slotsByDay: grouped };
  }, [slotsQuery.data]);

  const activeDayKey = selectedDayKey || dayKeys[0] || '';
  const currentDaySlots = useMemo(() => {
    return slotsByDay.get(activeDayKey) ?? [];
  }, [slotsByDay, activeDayKey]);

  const bookingMutation = useMutation({
    mutationFn: () => {
      if (!doctorQuery.data || !selectedSlot) {
        throw new Error('Missing booking data');
      }
      return consultationRepository.createBooking({
        doctorId,
        doctorName: doctorQuery.data.name,
        slot: selectedSlot,
      });
    },
    onSuccess: booking => {
      setShowConfirmModal(false);
      void queryClient.invalidateQueries({ queryKey: ['upcoming-bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['slots', doctorId] });
      showToast(
        booking.status === 'pending_sync'
          ? t('consultation.bookingQueued')
          : t('consultation.bookingSuccess'),
        'success',
      );
      navigation.navigate('UpcomingBookings');
    },
    onError: error => {
      setShowConfirmModal(false);
      const message =
        error instanceof ApiError ? error.message : 'Unable to complete booking';
      showToast(message, 'error');
    },
  });

  const handleBookPress = useCallback(() => {
    if (!featureFlags.isEnabled('consultationBooking')) {
      showToast('Consultation booking is disabled by feature flag', 'warning');
      return;
    }
    if (!selectedSlot) {
      showToast('Please select a time slot first', 'warning');
      return;
    }
    if (selectedSlot.isExpired) {
      showToast('This slot has already expired', 'error');
      return;
    }
    setShowConfirmModal(true);
  }, [selectedSlot, showToast]);

  const handleConfirmBooking = useCallback(() => {
    bookingMutation.mutate();
  }, [bookingMutation]);

  if (doctorQuery.isLoading || slotsQuery.isLoading) {
    return (
      <ScreenContainer>
        <LoadingSpinner />
      </ScreenContainer>
    );
  }

  const doctor = doctorQuery.data!;

  return (
    <ScreenContainer title={doctor.name}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.specText, { color: theme.colors.primary }]}>
                {doctor.specialization}
              </Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                📍 {doctor.city} · 🗣 {doctor.languages.join(', ')}
              </Text>
            </View>
            {doctor.availableToday ? (
              <Badge label="Available Today" variant="success" size="sm" />
            ) : null}
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>
                {doctor.experienceYears}+
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Years Exp.
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: theme.colors.secondary }]}>
                ★ {doctor.rating}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Rating
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                {formatCurrency(doctor.consultationFee)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Fee
              </Text>
            </View>
          </View>
        </Card>

        {/* Available Slots Section */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {t('consultation.slots')}
        </Text>

        {/* 7-Day Date Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.dayScroll}>
          {dayKeys.map((dayKey, idx) => {
            const isSelected = activeDayKey === dayKey;
            const slotsForDay = slotsByDay.get(dayKey) ?? [];
            const sampleSlot = slotsForDay[0];
            const label = sampleSlot ? formatDayLabel(sampleSlot.startTime, idx) : dayKey;

            return (
              <Pressable
                key={dayKey}
                onPress={() => {
                  setSelectedDayKey(dayKey);
                  setSelectedSlot(null);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.dayTab,
                  {
                    backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                    borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.dayTabLabel,
                    { color: isSelected ? '#FFFFFF' : theme.colors.text },
                  ]}>
                  {label}
                </Text>
                <Text
                  style={[
                    styles.dayTabSub,
                    { color: isSelected ? 'rgba(255,255,255,0.8)' : theme.colors.textSecondary },
                  ]}>
                  {slotsForDay.length} slots
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Time Slots Grid */}
        <View style={styles.slotGrid}>
          {currentDaySlots.map(slot => {
            const selected = selectedSlot?.id === slot.id;
            return (
              <Button
                key={slot.id}
                label={formatTimeOnly(slot.startTime)}
                variant={selected ? 'primary' : 'outline'}
                onPress={() => setSelectedSlot(slot)}
                style={styles.slotButton}
                disabled={slot.isExpired}
              />
            );
          })}
        </View>

        <Button
          label={
            selectedSlot
              ? `${t('consultation.book')} (${formatTimeOnly(selectedSlot.startTime)})`
              : t('consultation.book')
          }
          onPress={handleBookPress}
          disabled={!selectedSlot}
          style={{ marginTop: 20, marginBottom: 30 }}
        />
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Consultation">
        {selectedSlot ? (
          <View style={styles.modalContent}>
            <Text style={[styles.modalDocName, { color: theme.colors.text }]}>
              {doctor.name}
            </Text>
            <Text style={{ color: theme.colors.primary, fontWeight: '600', marginBottom: 12 }}>
              {doctor.specialization}
            </Text>

            <View style={[styles.modalInfoBox, { backgroundColor: theme.colors.chip }]}>
              <Text style={{ color: theme.colors.text, fontSize: 13, marginBottom: 4 }}>
                📅 Date: {formatDate(selectedSlot.startTime)}
              </Text>
              <Text style={{ color: theme.colors.text, fontSize: 13, marginBottom: 4 }}>
                ⏰ Time: {formatTimeOnly(selectedSlot.startTime)} - {formatTimeOnly(selectedSlot.endTime)}
              </Text>
              <Text style={{ color: theme.colors.text, fontSize: 13 }}>
                💳 Fee: {formatCurrency(doctor.consultationFee)}
              </Text>
            </View>

            <View style={styles.modalButtons}>
              <Button
                label={t('common.cancel')}
                variant="outline"
                style={{ flex: 1 }}
                onPress={() => setShowConfirmModal(false)}
              />
              <Button
                label={t('common.confirm')}
                variant="primary"
                style={{ flex: 1 }}
                loading={bookingMutation.isPending}
                onPress={handleConfirmBooking}
              />
            </View>
          </View>
        ) : null}
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  specText: {
    fontSize: 16,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(150,150,150,0.25)',
    paddingTop: 12,
    marginTop: 6,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(150,150,150,0.3)',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 18,
    marginBottom: 10,
  },
  dayScroll: {
    marginBottom: 14,
    flexDirection: 'row',
  },
  dayTab: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 90,
  },
  dayTabLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  dayTabSub: {
    fontSize: 11,
    marginTop: 2,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  slotButton: {
    minWidth: '47%',
    marginBottom: 6,
  },
  modalContent: {
    width: '100%',
  },
  modalDocName: {
    fontSize: 18,
    fontWeight: '800',
  },
  modalInfoBox: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 18,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
});
