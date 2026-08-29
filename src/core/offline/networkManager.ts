import NetInfo from '@react-native-community/netinfo';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';
import { storage, STORAGE_KEYS } from '@/core/storage/storage';
import { ApiError } from '@/core/api/types';

type CacheEntry = {
  data: unknown;
  timestamp: number;
};

type CacheStore = Record<string, CacheEntry>;

const CACHE_TTL_MS = 1000 * 60 * 30;

let isOnline = true;

NetInfo.addEventListener(state => {
  isOnline = Boolean(state.isConnected && state.isInternetReachable !== false);
});

export const networkManager = {
  get isOnline() {
    return isOnline;
  },

  async refresh(): Promise<boolean> {
    const state = await NetInfo.fetch();
    isOnline = Boolean(state.isConnected && state.isInternetReachable !== false);
    return isOnline;
  },
};

async function readCache(): Promise<CacheStore> {
  return (await storage.getItem<CacheStore>(STORAGE_KEYS.apiCache)) ?? {};
}

async function writeCache(cache: CacheStore): Promise<void> {
  await storage.setItem(STORAGE_KEYS.apiCache, cache);
}

export async function getCachedResponse<T>(key: string): Promise<T | null> {
  const cache = await readCache();
  const entry = cache[key];
  if (!entry) {
    return null;
  }
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    return null;
  }
  return entry.data as T;
}

export async function setCachedResponse<T>(key: string, data: T): Promise<void> {
  const cache = await readCache();
  cache[key] = { data, timestamp: Date.now() };
  await writeCache(cache);
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function maybeSimulateFailure(): void {
  if (!env.simulateFailures) {
    return;
  }
  if (Math.random() < env.failureRate) {
    throw new ApiError('Simulated random API failure', 'RANDOM_FAILURE');
  }
}

export type MockRequestOptions<T> = {
  cacheKey: string;
  handler: () => T | Promise<T>;
  forceOffline?: boolean;
  simulateSessionExpired?: boolean;
};

export async function mockRequest<T>({
  cacheKey,
  handler,
  forceOffline = false,
  simulateSessionExpired = false,
}: MockRequestOptions<T>): Promise<T> {
  const online = !forceOffline && networkManager.isOnline;

  if (simulateSessionExpired) {
    throw new ApiError('Session expired', 'SESSION_EXPIRED', 401);
  }

  if (!online) {
    const cached = await getCachedResponse<T>(cacheKey);
    if (cached) {
      logger.info('api', `Serving cache for ${cacheKey}`);
      return cached;
    }
    throw new ApiError('No network and no cached data', 'NETWORK');
  }

  maybeSimulateFailure();

  const timeoutPromise = delay(env.apiTimeoutMs).then(() => {
    throw new ApiError('Request timed out', 'TIMEOUT');
  });

  const slowNetworkPromise = env.simulateFailures
    ? delay(Math.random() * env.slowNetworkMs)
    : Promise.resolve();

  const workPromise = (async () => {
    await slowNetworkPromise;
    const result = await handler();

    if (result === null || result === undefined) {
      throw new ApiError('Empty response from server', 'EMPTY_RESPONSE');
    }

    await setCachedResponse(cacheKey, result);
    return result;
  })();

  return Promise.race([workPromise, timeoutPromise]);
}

export async function parseJsonSafely<T>(raw: string): Promise<T> {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new ApiError('Invalid JSON response', 'INVALID_JSON');
  }
}
