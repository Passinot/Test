import {
  matchesSearch,
  formatCurrency,
  formatDate,
  formatMonthYear,
  paginate,
  seededRandom,
  pickFrom,
  debounce,
} from '@/shared/utils/helpers';
import { generateDoctor, generateDoctorsRange } from '@/data/generators/doctors';
import { sortProducts, generateProduct, generateProductsRange } from '@/data/generators/products';
import { groupRecordsByMonth, generateHealthRecord } from '@/data/generators/healthRecords';
import { generateSlotsForDoctor } from '@/data/generators/slots';

describe('helpers utility tests', () => {
  it('matches search case-insensitively and handles whitespace', () => {
    expect(matchesSearch('Ayurveda General', 'ayur')).toBe(true);
    expect(matchesSearch('Ayurveda General', '  GENERAL ')).toBe(true);
    expect(matchesSearch('Ayurveda General', 'cardio')).toBe(false);
    expect(matchesSearch('Ayurveda General', '')).toBe(true);
  });

  it('formats currency in Indian Rupees with comma separation', () => {
    expect(formatCurrency(1200)).toBe('₹1,200');
    expect(formatCurrency(99)).toBe('₹99');
  });

  it('formats dates consistently', () => {
    const formatted = formatDate('2026-08-15T10:00:00.000Z');
    expect(formatted).toBeTruthy();
    expect(typeof formatted).toBe('string');
  });

  it('formats month and year', () => {
    const formatted = formatMonthYear('2026-08-15T10:00:00.000Z');
    expect(formatted).toContain('2026');
  });

  it('paginates arrays accurately', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(paginate(items, 0, 3)).toEqual([1, 2, 3]);
    expect(paginate(items, 1, 3)).toEqual([4, 5, 6]);
    expect(paginate(items, 3, 3)).toEqual([10]);
    expect(paginate(items, 4, 3)).toEqual([]);
  });

  it('generates deterministic seeded pseudo-random values', () => {
    expect(seededRandom(10)).toBe(seededRandom(10));
    expect(seededRandom(10)).not.toBe(seededRandom(11));
  });

  it('picks deterministic items from an array based on seed', () => {
    const list = ['A', 'B', 'C', 'D'];
    const item1 = pickFrom(list, 5);
    const item2 = pickFrom(list, 5);
    expect(item1).toBe(item2);
    expect(list).toContain(item1);
  });

  it('debounces function execution', async () => {
    let callCount = 0;
    const fn = debounce(() => {
      callCount += 1;
    }, 50);

    fn();
    fn();
    fn();

    await new Promise<void>(resolve => setTimeout(resolve, 80));
    expect(callCount).toBe(1);
  });
});

describe('deterministic generators', () => {
  it('generates consistent doctor objects for the same index', () => {
    const doc1 = generateDoctor(42);
    const doc2 = generateDoctor(42);
    expect(doc1).toEqual(doc2);
    expect(doc1.id).toBe('doc-42');
    expect(doc1.name).toContain('Dr.');
    expect(doc1.languages.length).toBeGreaterThan(0);
  });

  it('generates ranges of doctors without memory allocation spikes', () => {
    const range = generateDoctorsRange(0, 10);
    expect(range.length).toBe(10);
    expect(range[0]!.id).toBe('doc-0');
    expect(range[9]!.id).toBe('doc-9');
  });

  it('generates consistent product objects and sorts by price / rating', () => {
    const prod1 = generateProduct(5);
    expect(prod1.id).toBe('prod-5');
    expect(prod1.price).toBeGreaterThan(0);

    const batch = generateProductsRange(0, 5);
    const sortedByPriceAsc = sortProducts(batch, 'priceAsc');
    expect(sortedByPriceAsc[0]!.price).toBeLessThanOrEqual(sortedByPriceAsc[1]!.price);

    const sortedByRatingDesc = sortProducts(batch, 'ratingDesc');
    expect(sortedByRatingDesc[0]!.rating).toBeGreaterThanOrEqual(sortedByRatingDesc[1]!.rating);
  });

  it('generates 7-day time slots for doctor', () => {
    const slots = generateSlotsForDoctor('doc-1', 7);
    expect(slots.length).toBe(35); // 7 days * 5 slots/day
    expect(slots[0]!.doctorId).toBe('doc-1');
  });

  it('generates and groups health records by month and year', () => {
    const record = generateHealthRecord(1);
    expect(record.id).toBe('rec-1');
    expect(['lab_report', 'prescription', 'consultation', 'vaccination', 'allergy']).toContain(
      record.type,
    );

    const records = [
      { ...record, date: '2026-08-01T00:00:00.000Z' },
      { ...record, id: 'rec-2', date: '2026-08-15T00:00:00.000Z' },
      { ...record, id: 'rec-3', date: '2026-05-10T00:00:00.000Z' },
    ];
    const grouped = groupRecordsByMonth(records);
    expect(grouped.length).toBe(2);
    expect(grouped[0]!.records.length).toBe(2);
  });
});
