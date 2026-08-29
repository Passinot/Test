import React, { useCallback, useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { Badge } from '@/shared/components/Badge';
import { Modal } from '@/shared/components/Modal';
import { LoadingSpinner, EmptyState } from '@/shared/components/EmptyState';
import { consultationRepository, Booking } from '@/data/repositories/consultationRepository';
import { ConsultationStackParamList } from '@/app/navigation/types';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { formatDate } from '@/shared/utils/helpers';

type Props = NativeStackScreenProps<ConsultationStackParamList, 'UpcomingBookings'>;

function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export function UpcomingBookingsScreen(_props: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['upcoming-bookings'],
    queryFn: () => consultationRepository.fetchUpcomingBookings(),
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => consultationRepository.cancelBooking(bookingId),
    onSuccess: () => {
      setBookingToCancel(null);
      void queryClient.invalidateQueries({ queryKey: ['upcoming-bookings'] });
      showToast(t('consultation.cancelSuccess'), 'success');
    },
    onError: () => {
      setBookingToCancel(null);
      showToast('Unable to cancel booking', 'error');
    },
  });

  const renderItem = useCallback(
    ({ item }: { item: Booking }) => {
      const isPending = item.status === 'pending_sync';
      const isConfirmed = item.status === 'confirmed';

      return (
        <Card>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.colors.text }]}>{item.doctorName}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
                📅 {formatDate(item.startTime)} · ⏰ {formatTimeOnly(item.startTime)}
              </Text>
            </View>
            <Badge
              label={isPending ? 'Pending Sync ⚡' : isConfirmed ? 'Confirmed ✓' : 'Cancelled'}
              variant={isPending ? 'warning' : isConfirmed ? 'success' : 'error'}
            />
          </View>

          {item.status !== 'cancelled' ? (
            <View style={styles.actionRow}>
              <Button
                label={t('consultation.cancelBooking')}
                variant="outline"
                style={styles.cancelBtn}
                onPress={() => setBookingToCancel(item)}
              />
            </View>
          ) : null}
        </Card>
      );
    },
    [t, theme.colors.text, theme.colors.textSecondary],
  );

  if (isLoading) {
    return (
      <ScreenContainer title={t('consultation.upcoming')}>
        <LoadingSpinner />
      </ScreenContainer>
    );
  }

  const bookings = data ?? [];

  return (
    <ScreenContainer title={t('consultation.upcoming')}>
      <FlashList
        data={bookings}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        ListEmptyComponent={
          <EmptyState
            title={t('consultation.noBookings')}
            message="Your scheduled doctor appointments will appear here."
          />
        }
      />

      {/* Cancel Confirmation Modal */}
      <Modal
        visible={Boolean(bookingToCancel)}
        onClose={() => setBookingToCancel(null)}
        title="Cancel Consultation">
        {bookingToCancel ? (
          <View style={styles.modalContent}>
            <Text style={{ color: theme.colors.text, fontSize: 15, marginBottom: 12 }}>
              {t('consultation.cancelConfirm')}
            </Text>
            <View style={[styles.cancelInfoBox, { backgroundColor: theme.colors.chip }]}>
              <Text style={{ color: theme.colors.text, fontWeight: '700' }}>
                {bookingToCancel.doctorName}
              </Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                {formatDate(bookingToCancel.startTime)} at {formatTimeOnly(bookingToCancel.startTime)}
              </Text>
            </View>

            <View style={styles.modalButtons}>
              <Button
                label={t('common.close')}
                variant="outline"
                style={{ flex: 1 }}
                onPress={() => setBookingToCancel(null)}
              />
              <Button
                label={t('consultation.cancelBooking')}
                variant="danger"
                style={{ flex: 1 }}
                loading={cancelMutation.isPending}
                onPress={() => cancelMutation.mutate(bookingToCancel.id)}
              />
            </View>
          </View>
        ) : null}
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(150,150,150,0.2)',
    paddingTop: 8,
  },
  cancelBtn: {
    minHeight: 36,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  modalContent: {
    width: '100%',
  },
  cancelInfoBox: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
});
