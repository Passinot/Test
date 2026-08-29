import { healthRecordsRepository } from '@/data/repositories/healthRecordsRepository';

jest.mock('@/core/offline/networkManager', () => ({
  mockRequest: jest.fn(async ({ handler }: { handler: () => unknown }) => handler()),
  networkManager: { isOnline: true },
  getCachedResponse: jest.fn(),
  setCachedResponse: jest.fn(),
}));

describe('healthRecordsRepository', () => {
  it('fetches health records page with month grouping and total counts', async () => {
    const result = await healthRecordsRepository.fetchRecordsPage({
      page: 0,
      pageSize: 15,
    });

    expect(result.items.length).toBeLessThanOrEqual(15);
    expect(result.total).toBe(10000);
    expect(result.grouped.length).toBeGreaterThan(0);
  });

  it('filters health records by type (lab_report, allergy, vaccination, etc.)', async () => {
    const result = await healthRecordsRepository.fetchRecordsPage({
      page: 0,
      pageSize: 20,
      filters: { type: 'lab_report' },
    });

    result.items.forEach(record => {
      expect(record.type).toBe('lab_report');
    });
  });

  it('filters health records by tag', async () => {
    const result = await healthRecordsRepository.fetchRecordsPage({
      page: 0,
      pageSize: 20,
      filters: { tag: 'ayurveda' },
    });

    result.items.forEach(record => {
      expect(record.tags).toContain('ayurveda');
    });
  });

  it('fetches record by ID', async () => {
    const record = await healthRecordsRepository.fetchRecordById('rec-25');
    expect(record.id).toBe('rec-25');
    expect(record.title).toBeTruthy();
    expect(record.date).toBeTruthy();
  });
});
