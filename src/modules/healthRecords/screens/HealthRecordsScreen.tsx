import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Text, ScrollView } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { SearchBar } from '@/shared/components/SearchBar';
import { FilterChip } from '@/shared/components/FilterChip';
import { Button } from '@/shared/components/Button';
import { LoadingSpinner, EmptyState } from '@/shared/components/EmptyState';
import { RecordListItem } from '@/modules/healthRecords/components/RecordListItem';
import { AttachmentViewerModal } from '@/shared/components/AttachmentViewerModal';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { healthRecordsRepository, RecordFilters } from '@/data/repositories/healthRecordsRepository';
import { HealthRecord, HealthRecordType } from '@/data/generators/healthRecords';
import { useTheme } from '@/core/theme/ThemeContext';
import { biometricsService } from '@/core/auth/biometrics';
import { performanceMonitor } from '@/core/monitoring/performance';

const TYPE_FILTERS: { label: string; value?: HealthRecordType; icon?: string }[] = [
  { label: 'All', icon: '📋' },
  { label: 'Lab Report', value: 'lab_report', icon: '🧪' },
  { label: 'Prescription', value: 'prescription', icon: '💊' },
  { label: 'Consultation', value: 'consultation', icon: '🩺' },
  { label: 'Vaccination', value: 'vaccination', icon: '💉' },
  { label: 'Allergy', value: 'allergy', icon: '⚠️' },
];

const POPULAR_TAGS = ['ayurveda', 'immunity', 'diabetes', 'skin', 'digestion', 'stress', 'annual'];

type TimelineRow =
  | { kind: 'header'; id: string; label: string; count: number }
  | { kind: 'record'; id: string; record: HealthRecord };

export function HealthRecordsScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [selectedRecordForPreview, setSelectedRecordForPreview] = useState<HealthRecord | null>(null);

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<RecordFilters>({});
  const debouncedQuery = useDebouncedValue(query);

  // Check biometric lock on initial mount
  useEffect(() => {
    void (async () => {
      const enabled = await biometricsService.isEnabled();
      if (enabled) {
        setIsLocked(true);
        const result = await biometricsService.authenticate();
        if (result.success) {
          setIsLocked(false);
        }
      }
      setIsAuthenticating(false);
    })();
  }, []);

  const handleUnlock = async () => {
    setIsAuthenticating(true);
    const result = await biometricsService.authenticate();
    if (result.success) {
      setIsLocked(false);
    }
    setIsAuthenticating(false);
  };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['health-records', debouncedQuery, filters],
    initialPageParam: 0,
    enabled: !isLocked,
    queryFn: ({ pageParam }) =>
      performanceMonitor.measureAsync(
        `fetchRecordsPage_${pageParam}`,
        () =>
          healthRecordsRepository.fetchRecordsPage({
            page: pageParam,
            pageSize: 30,
            query: debouncedQuery,
            filters,
          }),
        { page: pageParam, query: debouncedQuery },
      ),
    getNextPageParam: lastPage => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });

  const timelineRows = useMemo(() => {
    const records = data?.pages.flatMap(page => page.items) ?? [];
    const grouped = new Map<string, HealthRecord[]>();

    for (const record of records) {
      const d = new Date(record.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = grouped.get(key) ?? [];
      bucket.push(record);
      grouped.set(key, bucket);
    }

    const rows: TimelineRow[] = [];
    Array.from(grouped.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .forEach(([key, bucket]) => {
        rows.push({
          kind: 'header',
          id: `header-${key}`,
          label: new Date(`${key}-01`).toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric',
          }),
          count: bucket.length,
        });
        bucket.forEach(record => rows.push({ kind: 'record', id: record.id, record }));
      });

    return rows;
  }, [data]);

  const handleTagPress = useCallback((tag: string) => {
    setFilters(prev => ({
      ...prev,
      tag: prev.tag === tag ? undefined : tag,
    }));
  }, []);

  const handleAttachmentPress = useCallback((record: HealthRecord) => {
    setSelectedRecordForPreview(record);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  if (isLocked) {
    return (
      <ScreenContainer title={t('records.title')}>
        <View style={styles.lockedContainer}>
          <Text style={styles.lockIcon}>🔒</Text>
          <Text style={[styles.lockTitle, { color: theme.colors.text }]}>
            {t('records.lockedTitle')}
          </Text>
          <Text style={[styles.lockSubtitle, { color: theme.colors.textSecondary }]}>
            {t('records.unlockPrompt')}
          </Text>
          <Button
            label="Unlock Health Records"
            onPress={handleUnlock}
            loading={isAuthenticating}
            style={{ minWidth: 200, marginTop: 12 }}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (isLoading) {
    return (
      <ScreenContainer title={t('records.title')}>
        <LoadingSpinner />
      </ScreenContainer>
    );
  }

  const hasActiveFilters = Boolean(filters.type || filters.tag);

  return (
    <ScreenContainer title={t('records.title')}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder={t('common.search')}
        accessibilityLabel="Search health records by title, doctor, or keyword"
      />

      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalFilterRow}>
          {/* Record Types */}
          {TYPE_FILTERS.map(option => (
            <FilterChip
              key={option.label}
              label={option.label}
              icon={option.icon}
              selected={filters.type === option.value || (!filters.type && !option.value)}
              onPress={() => setFilters(prev => ({ ...prev, type: option.value }))}
            />
          ))}

          {/* Tags */}
          {POPULAR_TAGS.map(tag => (
            <FilterChip
              key={tag}
              label={`#${tag}`}
              selected={filters.tag === tag}
              onPress={() => handleTagPress(tag)}
            />
          ))}

          {hasActiveFilters ? (
            <FilterChip label={t('common.reset')} onPress={clearFilters} />
          ) : null}
        </ScrollView>
      </View>

      <FlashList
        data={timelineRows}
        keyExtractor={item => item.id}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        renderItem={({ item }) =>
          item.kind === 'header' ? (
            <View style={styles.sectionHeaderContainer}>
              <Text
                style={[styles.sectionHeader, { color: theme.colors.text }]}
                accessibilityRole="header">
                📅 {item.label}
              </Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
                {item.count} record{item.count !== 1 ? 's' : ''}
              </Text>
            </View>
          ) : (
            <RecordListItem
              record={item.record}
              onAttachmentPress={handleAttachmentPress}
              onTagPress={handleTagPress}
            />
          )
        }
        ListEmptyComponent={
          <EmptyState
            title={t('common.empty')}
            message="No health records matching your criteria."
          />
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <Text style={[styles.loadingFooter, { color: theme.colors.textSecondary }]}>
              {t('common.loading')}
            </Text>
          ) : null
        }
      />

      {/* Attachment Inspection Modal */}
      <AttachmentViewerModal
        record={selectedRecordForPreview}
        visible={Boolean(selectedRecordForPreview)}
        onClose={() => setSelectedRecordForPreview(null)}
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
  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
    marginTop: 16,
  },
  sectionHeader: {
    fontSize: 17,
    fontWeight: '800',
  },
  lockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  lockIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  lockTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  lockSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  loadingFooter: {
    textAlign: 'center',
    marginVertical: 14,
    fontSize: 13,
  },
});
