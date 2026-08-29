import { pickFrom, seededRandom } from '@/shared/utils/helpers';

export type Doctor = {
  id: string;
  name: string;
  specialization: string;
  experienceYears: number;
  rating: number;
  consultationFee: number;
  languages: string[];
  city: string;
  availableToday: boolean;
};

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

const FIRST_NAMES = ['Aarav', 'Vihaan', 'Ananya', 'Isha', 'Rohan', 'Meera', 'Kavya', 'Arjun', 'Neha', 'Dev'];
const LAST_NAMES = ['Sharma', 'Patel', 'Reddy', 'Iyer', 'Gupta', 'Singh', 'Nair', 'Joshi', 'Desai', 'Rao'];
const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Ahmedabad', 'Jaipur', 'Hyderabad', 'Chennai'];
const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Gujarati', 'Tamil', 'Telugu'];

export const DOCTOR_COUNT = 5000;

export function generateDoctor(index: number): Doctor {
  const seed = index + 1;
  const first = pickFrom(FIRST_NAMES, seed);
  const last = pickFrom(LAST_NAMES, seed * 2);
  const specialization = pickFrom(SPECIALIZATIONS, seed * 3);

  return {
    id: `doc-${index}`,
    name: `Dr. ${first} ${last}`,
    specialization,
    experienceYears: 3 + Math.floor(seededRandom(seed * 4) * 28),
    rating: Number((3.5 + seededRandom(seed * 5) * 1.5).toFixed(1)),
    consultationFee: 299 + Math.floor(seededRandom(seed * 6) * 1200),
    languages: [pickFrom(LANGUAGES, seed * 7), pickFrom(LANGUAGES, seed * 8)].filter(
      (v, i, arr) => arr.indexOf(v) === i,
    ),
    city: pickFrom(CITIES, seed * 9),
    availableToday: seededRandom(seed * 10) > 0.35,
  };
}

export function generateDoctorsRange(start: number, count: number): Doctor[] {
  return Array.from({ length: count }, (_, i) => generateDoctor(start + i));
}
