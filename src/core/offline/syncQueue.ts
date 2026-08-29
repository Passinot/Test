import NetInfo from '@react-native-community/netinfo';
import { storage, STORAGE_KEYS } from '@/core/storage/storage';
import { logger } from '@/core/logging/logger';
import { networkManager } from '@/core/offline/networkManager';

export type SyncActionType = 'CREATE_BOOKING' | 'CANCEL_BOOKING';

export type SyncAction = {
  id: string;
  type: SyncActionType;
  payload: Record<string, unknown>;
  createdAt: string;
  retries: number;
};

type SyncHandler = (action: SyncAction) => Promise<void>;
type QueueSubscriber = (count: number, isSyncing: boolean) => void;

const handlers = new Map<SyncActionType, SyncHandler>();
const subscribers = new Set<QueueSubscriber>();
let isSyncing = false;
const MAX_RETRIES = 5;

async function readQueue(): Promise<SyncAction[]> {
  return (await storage.getItem<SyncAction[]>(STORAGE_KEYS.syncQueue)) ?? [];
}

async function writeQueue(queue: SyncAction[]): Promise<void> {
  await storage.setItem(STORAGE_KEYS.syncQueue, queue);
  notifySubscribers(queue.length);
}

function notifySubscribers(count: number): void {
  subscribers.forEach(sub => sub(count, isSyncing));
}

export const syncQueue = {
  register(type: SyncActionType, handler: SyncHandler) {
    handlers.set(type, handler);
  },

  subscribe(subscriber: QueueSubscriber): () => void {
    subscribers.add(subscriber);
    void readQueue().then(queue => subscriber(queue.length, isSyncing));
    return () => subscribers.delete(subscriber);
  },

  async enqueue(type: SyncActionType, payload: Record<string, unknown>): Promise<SyncAction> {
    const queue = await readQueue();
    const action: SyncAction = {
      id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      payload,
      createdAt: new Date().toISOString(),
      retries: 0,
    };
    queue.push(action);
    await writeQueue(queue);
    logger.info('syncQueue', 'Enqueued action', action);

    if (networkManager.isOnline) {
      await syncQueue.process();
    }
    return action;
  },

  async process(): Promise<void> {
    if (isSyncing || !networkManager.isOnline) {
      return;
    }

    isSyncing = true;
    try {
      let queue = await readQueue();
      if (queue.length === 0) {
        return;
      }

      notifySubscribers(queue.length);
      const remaining: SyncAction[] = [];

      for (const action of queue) {
        const handler = handlers.get(action.type);
        if (!handler) {
          remaining.push(action);
          continue;
        }

        try {
          await handler(action);
          logger.info('syncQueue', `Action synced successfully: ${action.id}`);
        } catch (error) {
          logger.warn('syncQueue', 'Sync failed for action', { action, error });
          if (action.retries + 1 < MAX_RETRIES) {
            remaining.push({ ...action, retries: action.retries + 1 });
          } else {
            logger.error('syncQueue', `Max retries exceeded for action ${action.id}, dropping from queue`);
          }
        }
      }

      await writeQueue(remaining);
    } finally {
      isSyncing = false;
      const count = (await readQueue()).length;
      notifySubscribers(count);
    }
  },

  async getPendingCount(): Promise<number> {
    const queue = await readQueue();
    return queue.length;
  },

  async clearQueue(): Promise<void> {
    await writeQueue([]);
  },

  get isSyncing() {
    return isSyncing;
  },
};

NetInfo.addEventListener(state => {
  const online = Boolean(state.isConnected && state.isInternetReachable !== false);
  if (online) {
    void syncQueue.process();
  }
});
