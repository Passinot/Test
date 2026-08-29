import { generateSlotsForDoctor } from '@/data/generators/slots';
import { createBooking, cancelBooking } from '@/data/repositories/consultationRepository';

jest.mock('@/core/offline/networkManager', () => ({
  mockRequest: jest.fn(async ({ handler }: { handler: () => unknown }) => handler()),
  networkManager: { isOnline: true },
  getCachedResponse: jest.fn(),
  setCachedResponse: jest.fn(),
}));

describe('consultation booking flow', () => {
  it('books an available slot and prevents double booking', async () => {
    const doctorId = 'doc-101';
    const slots = generateSlotsForDoctor(doctorId);
    const availableSlot = slots.find(slot => !slot.isExpired);
    expect(availableSlot).toBeTruthy();

    const booking = await createBooking({
      doctorId,
      doctorName: 'Dr. Test',
      slot: availableSlot!,
    });

    expect(booking.status).toBe('confirmed');

    await expect(
      createBooking({
        doctorId,
        doctorName: 'Dr. Test',
        slot: availableSlot!,
      }),
    ).rejects.toMatchObject({ code: 'SLOT_CONFLICT' });
  });

  it('rejects expired slots', async () => {
    const doctorId = 'doc-102';
    const expiredSlot = {
      id: 'expired',
      doctorId,
      startTime: new Date(Date.now() - 86400000).toISOString(),
      endTime: new Date(Date.now() - 86380000).toISOString(),
      isExpired: true,
    };

    await expect(
      createBooking({ doctorId, doctorName: 'Dr. Test', slot: expiredSlot }),
    ).rejects.toMatchObject({ code: 'SLOT_EXPIRED' });
  });

  it('cancels an existing booking', async () => {
    const doctorId = 'doc-202';
    const slots = generateSlotsForDoctor(doctorId);
    const slot = slots.find(s => !s.isExpired)!;
    const booking = await createBooking({ doctorId, doctorName: 'Dr. Test', slot });
    const cancelled = await cancelBooking(booking.id);
    expect(cancelled.status).toBe('cancelled');
  });
});
