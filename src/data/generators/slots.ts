import { addDays, addMinutes, setHours, setMinutes, startOfDay } from 'date-fns';

export type TimeSlot = {
  id: string;
  doctorId: string;
  startTime: string;
  endTime: string;
  isExpired: boolean;
};

export function generateSlotsForDoctor(doctorId: string, days = 7): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const now = new Date();

  for (let day = 0; day < days; day += 1) {
    const date = addDays(startOfDay(now), day);
    const hours = [9, 11, 14, 16, 18];

    for (const hour of hours) {
      const start = setMinutes(setHours(date, hour), 0);
      const end = addMinutes(start, 30);
      const startTime = start.toISOString();
      slots.push({
        id: `${doctorId}-${startTime}`,
        doctorId,
        startTime,
        endTime: end.toISOString(),
        isExpired: start.getTime() < now.getTime(),
      });
    }
  }

  return slots;
}
