import { mockRequest } from '@/core/offline/networkManager';
import {
  generateHealthRecord,
  generateHealthRecordsRange,
  groupRecordsByMonth,
  HEALTH_RECORD_COUNT,
  HealthRecord,
  HealthRecordType,
} from '@/data/generators/healthRecords';
import { matchesSearch } from '@/shared/utils/helpers';

export type RecordFilters = {
  type?: HealthRecordType;
  tag?: string;
};

function filterRecords(items: HealthRecord[], query: string, filters: RecordFilters): HealthRecord[] {
  return items.filter(record => {
    const matchesQuery =
      matchesSearch(record.title, query) ||
      matchesSearch(record.description, query) ||
      (record.provider ? matchesSearch(record.provider, query) : false) ||
      record.tags.some(tag => matchesSearch(tag, query));

    if (!matchesQuery) {
      return false;
    }
    if (filters.type && record.type !== filters.type) {
      return false;
    }
    if (filters.tag && !record.tags.includes(filters.tag)) {
      return false;
    }
    return true;
  });
}

export async function fetchRecordsPage(params: {
  page: number;
  pageSize: number;
  query?: string;
  filters?: RecordFilters;
}) {
  const { page, pageSize, query = '', filters = {} } = params;

  return mockRequest({
    cacheKey: `records-${page}-${pageSize}-${query}-${JSON.stringify(filters)}`,
    handler: () => {
      const start = page * pageSize;
      const scanWindow = filters.type || filters.tag || query ? pageSize * 4 : pageSize * 2;
      const batch = generateHealthRecordsRange(start, Math.min(scanWindow, HEALTH_RECORD_COUNT - start));
      const filtered = filterRecords(batch, query, filters)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, pageSize);

      return {
        items: filtered,
        grouped: groupRecordsByMonth(filtered),
        total: HEALTH_RECORD_COUNT,
        page,
        pageSize,
        hasMore: start + pageSize < HEALTH_RECORD_COUNT,
      };
    },
  });
}

export async function fetchRecordById(id: string) {
  const index = Number(id.replace('rec-', ''));
  return mockRequest({
    cacheKey: `record-${id}`,
    handler: () => generateHealthRecord(index),
  });
}

export const healthRecordsRepository = {
  fetchRecordsPage,
  fetchRecordById,
};
