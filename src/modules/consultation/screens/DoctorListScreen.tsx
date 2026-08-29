import React, { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, Text, ScrollView, Pressable } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { SearchBar } from '@/shared/components/SearchBar';
import { FilterChip } from '@/shared/components/FilterChip';
import { LoadingSpinner, EmptyState } from '@/shared/components/EmptyState';
import { DoctorListItem } from '@/modules/consultation/components/DoctorListItem';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { consultationRepository, DoctorFilters } from '@/data/repositories/consultationRepository';
import { Doctor } from '@/data/generators/doctors';
import { ConsultationStackParamList } from '@/app/navigation/types';
import { useTheme } from '@/core/theme/ThemeContext';
import { performanceMonitor } from '@/core/monitoring/performance';

type Props = NativeStackScreenProps<ConsultationStackParamList, 'DoctorList'>;

const SPECIALIZATIONS = [
  'Ayurveda General',
  'Panchakarma',
  'Skin & Hair',
  'Digestive Health',
  'Women Wellness',
  'Joint Care',
  'Stress & Sleep',
  'Diabetes Care',
];

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Ahmedabad', 'Jaipur'];

export function DoctorListScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<DoctorFilters>({});
  const debouncedQuery = useDebouncedValue(query);

  const queryKey = useMemo(
    () => ['doctors', debouncedQuery, filters],
    [debouncedQuery, filters],
  );

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      performanceMonitor.measureAsync(
        `fetchDoctorsPage_${pageParam}`,
        () =>
          consultationRepository.fetchDoctorsPage({
            page: pageParam,
            pageSize: 30,
            query: debouncedQuery,
            filters,
          }),
        { page: pageParam, query: debouncedQuery },
      ),
    getNextPageParam: lastPage => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });

  const doctors = useMemo(() => data?.pages.flatMap(page => page.items) ?? [], [data]);

  const onDoctorPress = useCallback(
    (doctor: Doctor) => navigation.navigate('DoctorDetail', { doctorId: doctor.id }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Doctor }) => <DoctorListItem doctor={item} onPress={onDoctorPress} />,
    [onDoctorPress],
  );

  const keyExtractor = useCallback((item: Doctor) => item.id, []);

  const hasActiveFilters = Boolean(
    filters.specialization || filters.city || filters.availableToday || filters.minRating,
  );

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const headerRight = (
    <Pressable
      onPress={() => navigation.navigate('UpcomingBookings')}
      accessibilityRole="button"
      accessibilityLabel="View upcoming consultations"
      style={[styles.upcomingBtn, { backgroundColor: theme.colors.chip }]}>
      <Text style={[styles.upcomingBtnText, { color: theme.colors.primary }]}>
        📅 {t('consultation.upcoming')}
      </Text>
    </Pressable>
  );

  if (isLoading) {
    return (
      <ScreenContainer title={t('consultation.title')} headerRight={headerRight}>
        <LoadingSpinner />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title={t('consultation.title')} headerRight={headerRight}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder={t('common.search')}
        accessibilityLabel="Search doctors by name, specialization, or city"
      />

      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalFilterRow}>
          <FilterChip
            label={t('consultation.availableToday')}
            icon="⚡"
            selected={Boolean(filters.availableToday)}
            onPress={() =>
              setFilters(prev => ({ ...prev, availableToday: !prev.availableToday }))
            }
          />
          <FilterChip
            label="★ 4.5+"
            selected={filters.minRating === 4.5}
            onPress={() =>
              setFilters(prev => ({
                ...prev,
                minRating: prev.minRating === 4.5 ? undefined : 4.5,
              }))
            }
          />
          {SPECIALIZATIONS.map(spec => (
            <FilterChip
              key={spec}
              label={spec}
              selected={filters.specialization === spec}
              onPress={() =>
                setFilters(prev => ({
                  ...prev,
                  specialization: prev.specialization === spec ? undefined : spec,
                }))
              }
            />
          ))}
          {CITIES.map(city => (
            <FilterChip
              key={city}
              label={city}
              selected={filters.city === city}
              onPress={() =>
                setFilters(prev => ({
                  ...prev,
                  city: prev.city === city ? undefined : city,
                }))
              }
            />
          ))}
          {hasActiveFilters ? (
            <FilterChip label={t('common.reset')} onPress={clearFilters} />
          ) : null}
        </ScrollView>
      </View>

      <FlashList
        data={doctors}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        ListEmptyComponent={<EmptyState title={t('common.empty')} message="Try adjusting your search or filters" />}
        ListFooterComponent={
          isFetchingNextPage ? (
            <Text style={[styles.loadingFooter, { color: theme.colors.textSecondary }]}>
              {t('common.loading')}
            </Text>
          ) : null
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterSection: {
    marginBottom: 10,
  },
  horizontalFilterRow: {
    paddingRight: 16,
    flexDirection: 'row',
  },
  upcomingBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  upcomingBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  loadingFooter: {
    textAlign: 'center',
    marginVertical: 14,
    fontSize: 13,
  },
});
