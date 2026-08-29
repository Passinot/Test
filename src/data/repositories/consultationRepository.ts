import { mockRequest } from '@/core/offline/networkManager';
import { ApiError } from '@/core/api/types';
import {
  DOCTOR_COUNT,
  Doctor,
  generateDoctor,
  generateDoctorsRange,
} from '@/data/generators/doctors';
import { generateSlotsForDoctor, TimeSlot } from '@/data/generators/slots';
import { matchesSearch } from '@/shared/utils/helpers';
import { storage, STORAGE_KEYS } from '@/core/storage/storage';
import { syncQueue } from '@/core/offline/syncQueue';
import { networkManager } from '@/core/offline/networkManager';

export type DoctorFilters = {
  specialization?: string;
  city?: string;
  availableToday?: boolean;
  minRating?: number;
};

export type Booking = {
  id: string;
  doctorId: string;
  doctorName: string;
  slotId: string;
  startTime: string;
  endTime: string;
  status: 'confirmed' | 'cancelled' | 'pending_sync';
  createdAt: string;
};

const bookedSlotIds = new Set<string>();

async function hydrateBookedSlots() {
  const stored = (await storage.getItem<string[]>(STORAGE_KEYS.bookedSlots)) ?? [];
  stored.forEach(id => bookedSlotIds.add(id));
}

void hydrateBookedSlots();

function filterDoctors(items: Doctor[], query: string, filters: DoctorFilters): Doctor[] {
  return items.filter(doctor => {
    const matchesQuery =
      matchesSearch(doctor.name, query) ||
      matchesSearch(doctor.specialization, query) ||
      matchesSearch(doctor.city, query);

    if (!matchesQuery) {
      return false;
    }
    if (filters.specialization && doctor.specialization !== filters.specialization) {
      return false;
    }
    if (filters.city && doctor.city !== filters.city) {
      return false;
    }
    if (filters.availableToday && !doctor.availableToday) {
      return false;
    }
    if (filters.minRating && doctor.rating < filters.minRating) {
      return false;
    }
    return true;
  });
}

export async function fetchDoctorsPage(params: {
  page: number;
  pageSize: number;
  query?: string;
  filters?: DoctorFilters;
}) {
  const { page, pageSize, query = '', filters = {} } = params;

  return mockRequest({
    cacheKey: `doctors-${page}-${pageSize}-${query}-${JSON.stringify(filters)}`,
    handler: () => {
      const start = page * pageSize;
      const batch = generateDoctorsRange(start, pageSize);
      const filtered = filterDoctors(batch, query, filters);
      return {
        items: filtered,
        total: DOCTOR_COUNT,
        page,
        pageSize,
        hasMore: start + pageSize < DOCTOR_COUNT,
      };
    },
  });
}

export async function fetchDoctorById(id: string) {
  const index = Number(id.replace('doc-', ''));
  return mockRequest({
    cacheKey: `doctor-${id}`,
    handler: () => generateDoctor(index),
  });
}

export async function fetchDoctorSlots(doctorId: string) {
  return mockRequest({
    cacheKey: `slots-${doctorId}`,
    handler: () => {
      const slots = generateSlotsForDoctor(doctorId).filter(slot => !bookedSlotIds.has(slot.id));
      return slots;
    },
  });
}

async function readBookings(): Promise<Booking[]> {
  return (await storage.getItem<Booking[]>(STORAGE_KEYS.bookings)) ?? [];
}

async function writeBookings(bookings: Booking[]) {
  await storage.setItem(STORAGE_KEYS.bookings, bookings);
}

async function persistBookedSlots() {
  await storage.setItem(STORAGE_KEYS.bookedSlots, Array.from(bookedSlotIds));
}

export async function fetchUpcomingBookings() {
  return mockRequest({
    cacheKey: 'upcoming-bookings',
    handler: async () => {
      const bookings = await readBookings();
      return bookings.filter(b => b.status !== 'cancelled');
    },
  });
}

export async function createBooking(input: {
  doctorId: string;
  doctorName: string;
  slot: TimeSlot;
}) {
  const { doctorId, doctorName, slot } = input;

  if (slot.isExpired) {
    throw new ApiError('Selected slot has expired', 'SLOT_EXPIRED');
  }

  if (bookedSlotIds.has(slot.id)) {
    throw new ApiError('Slot already booked', 'SLOT_CONFLICT');
  }

  const booking: Booking = {
    id: `booking-${Date.now()}`,
    doctorId,
    doctorName,
    slotId: slot.id,
    startTime: slot.startTime,
    endTime: slot.endTime,
    status: networkManager.isOnline ? 'confirmed' : 'pending_sync',
    createdAt: new Date().toISOString(),
  };

  const persistLocally = async () => {
    bookedSlotIds.add(slot.id);
    await persistBookedSlots();
    const bookings = await readBookings();
    bookings.unshift(booking);
    await writeBookings(bookings);
  };

  if (!networkManager.isOnline) {
    await persistLocally();
    await syncQueue.enqueue('CREATE_BOOKING', booking as unknown as Record<string, unknown>);
    return booking;
  }

  return mockRequest({
    cacheKey: `create-booking-${booking.id}`,
    handler: async () => {
      await persistLocally();
      return booking;
    },
  });
}

export async function cancelBooking(bookingId: string) {
  const bookings = await readBookings();
  const booking = bookings.find(b => b.id === bookingId);
  if (!booking) {
    throw new ApiError('Booking not found', 'UNKNOWN');
  }

  booking.status = 'cancelled';
  bookedSlotIds.delete(booking.slotId);
  await persistBookedSlots();
  await writeBookings(bookings);

  if (!networkManager.isOnline) {
    await syncQueue.enqueue('CANCEL_BOOKING', { bookingId });
  }

  return booking;
}

syncQueue.register('CREATE_BOOKING', async action => {
  const booking = action.payload as unknown as Booking;
  booking.status = 'confirmed';
  const bookings = await readBookings();
  const index = bookings.findIndex(b => b.id === booking.id);
  if (index >= 0) {
    bookings[index] = booking;
    await writeBookings(bookings);
  }
});

syncQueue.register('CANCEL_BOOKING', async action => {
  const bookingId = action.payload.bookingId as string;
  await cancelBooking(bookingId);
});

export const consultationRepository = {
  fetchDoctorsPage,
  fetchDoctorById,
  fetchDoctorSlots,
  fetchUpcomingBookings,
  createBooking,
  cancelBooking,
};
