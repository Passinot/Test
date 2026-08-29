import { addDays } from 'date-fns';
import { pickFrom, seededRandom } from '@/shared/utils/helpers';

export type HealthRecordType =
  | 'lab_report'
  | 'prescription'
  | 'consultation'
  | 'vaccination'
  | 'allergy';

export type HealthRecord = {
  id: string;
  type: HealthRecordType;
  title: string;
  description: string;
  date: string;
  tags: string[];
  attachmentType?: 'image' | 'pdf';
  attachmentUrl?: string;
  provider?: string;
};

const TYPES: HealthRecordType[] = [
  'lab_report',
  'prescription',
  'consultation',
  'vaccination',
  'allergy',
];

const TAGS = ['ayurveda', 'immunity', 'diabetes', 'skin', 'digestion', 'stress', 'annual', 'follow-up'];

export const HEALTH_RECORD_COUNT = 10000;

function titleForType(type: HealthRecordType, seed: number): string {
  switch (type) {
    case 'lab_report':
      return `Lab Report #${1000 + seed}`;
    case 'prescription':
      return `Prescription - ${pickFrom(['Triphala', 'Ashwagandha', 'Chyawanprash'], seed)}`;
    case 'consultation':
      return `Consultation with Dr. ${pickFrom(['Sharma', 'Patel', 'Iyer'], seed)}`;
    case 'vaccination':
      return `${pickFrom(['Flu', 'Hepatitis B', 'COVID Booster'], seed)} Vaccination`;
    case 'allergy':
      return `Allergy: ${pickFrom(['Pollen', 'Dust', 'Peanuts', 'Latex'], seed)}`;
    default:
      return 'Health Record';
  }
}

export function generateHealthRecord(index: number): HealthRecord {
  const seed = index + 1;
  const type = pickFrom(TYPES, seed);
  const daysAgo = Math.floor(seededRandom(seed * 2) * 365 * 3);
  const date = addDays(new Date(), -daysAgo).toISOString();
  const hasAttachment = type === 'lab_report' || type === 'prescription';

  return {
    id: `rec-${index}`,
    type,
    title: titleForType(type, seed),
    description: `Recorded ${type.replace('_', ' ')} for ongoing wellness tracking.`,
    date,
    tags: [pickFrom(TAGS, seed * 3), pickFrom(TAGS, seed * 4)].filter((v, i, arr) => arr.indexOf(v) === i),
    attachmentType: hasAttachment ? (seededRandom(seed * 5) > 0.5 ? 'pdf' : 'image') : undefined,
    attachmentUrl: hasAttachment ? `https://cdn.amrutam.mock/records/${index}` : undefined,
    provider: pickFrom(['Amrutam Clinic', 'City Lab', 'AyurCare'], seed * 6),
  };
}

export function generateHealthRecordsRange(start: number, count: number): HealthRecord[] {
  return Array.from({ length: count }, (_, i) => generateHealthRecord(start + i));
}

export type GroupedRecords = {
  key: string;
  label: string;
  records: HealthRecord[];
};

export function groupRecordsByMonth(records: HealthRecord[]): GroupedRecords[] {
  const map = new Map<string, HealthRecord[]>();

  for (const record of records) {
    const d = new Date(record.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const existing = map.get(key) ?? [];
    existing.push(record);
    map.set(key, existing);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, grouped]) => ({
      key,
      label: new Date(`${key}-01`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      records: grouped.sort((a, b) => b.date.localeCompare(a.date)),
    }));
}
