import { syncQueue, SyncAction } from '@/core/offline/syncQueue';

jest.mock('@/core/offline/networkManager', () => ({
  networkManager: { isOnline: true },
}));

describe('syncQueue offline manager', () => {
  beforeEach(async () => {
    await syncQueue.clearQueue();
  });

  it('enqueues actions and processes them with registered handlers', async () => {
    let processedId: string | null = null;

    syncQueue.register('CREATE_BOOKING', async (action: SyncAction) => {
      processedId = action.id;
    });

    const enqueued = await syncQueue.enqueue('CREATE_BOOKING', {
      doctorId: 'doc-1',
      slotId: 'slot-1',
    });

    expect(enqueued.type).toBe('CREATE_BOOKING');
    expect(enqueued.payload.doctorId).toBe('doc-1');

    await syncQueue.process();
    expect(processedId).toBe(enqueued.id);

    const pending = await syncQueue.getPendingCount();
    expect(pending).toBe(0);
  });

  it('subscribes to queue state changes', async () => {
    const subscriber = jest.fn();
    const unsubscribe = syncQueue.subscribe(subscriber);

    await syncQueue.enqueue('CANCEL_BOOKING', { bookingId: 'booking-1' });

    expect(subscriber).toHaveBeenCalled();
    unsubscribe();
  });
});
