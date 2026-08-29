import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from '@/core/logging/logger';

const STORAGE_PREFIX = '@amrutam/';

export const storage = {
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as T;
    } catch (error) {
      logger.error('storage', `Failed to read ${key}`, error);
      return null;
    }
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch (error) {
      logger.error('storage', `Failed to write ${key}`, error);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch (error) {
      logger.error('storage', `Failed to remove ${key}`, error);
    }
  },
};

export const STORAGE_KEYS = {
  cart: 'shop/cart',
  wishlist: 'shop/wishlist',
  bookings: 'consultation/bookings',
  bookedSlots: 'consultation/booked-slots',
  apiCache: 'api/cache',
  syncQueue: 'offline/sync-queue',
  theme: 'app/theme',
  locale: 'app/locale',
} as const;
