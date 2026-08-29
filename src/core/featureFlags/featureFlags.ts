import { env } from '@/core/config/env';

export type FeatureFlagKey =
  | 'consultationBooking'
  | 'shopCheckout'
  | 'healthRecordsExport'
  | 'offlineSync'
  | 'darkModeToggle';

const defaultFlags: Record<FeatureFlagKey, boolean> = {
  consultationBooking: true,
  shopCheckout: true,
  healthRecordsExport: false,
  offlineSync: true,
  darkModeToggle: true,
};

let runtimeFlags = { ...defaultFlags };

export const featureFlags = {
  isEnabled(flag: FeatureFlagKey): boolean {
    return runtimeFlags[flag] ?? false;
  },

  setFlag(flag: FeatureFlagKey, enabled: boolean) {
    if (__DEV__) {
      runtimeFlags[flag] = enabled;
    }
  },

  getAll(): Record<FeatureFlagKey, boolean> {
    return { ...runtimeFlags };
  },

  reset() {
    runtimeFlags = { ...defaultFlags };
  },
};

export const remoteConfig = {
  async fetch(): Promise<Record<FeatureFlagKey, boolean>> {
    if (!env.simulateFailures) {
      return featureFlags.getAll();
    }
    return {
      ...defaultFlags,
      healthRecordsExport: Math.random() > 0.5,
    };
  },
};
