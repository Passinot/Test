import { storage } from '@/core/storage/storage';
import { logger } from '@/core/logging/logger';

const BIOMETRICS_ENABLED_KEY = 'auth/biometrics-enabled';

export type BiometricType = 'FaceID' | 'TouchID' | 'Biometrics' | 'None';

export type BiometricAuthResult = {
  success: boolean;
  error?: string;
};

class BiometricsService {
  private isSupported = true;
  private biometricType: BiometricType = 'FaceID';

  async isEnabled(): Promise<boolean> {
    const stored = await storage.getItem<boolean>(BIOMETRICS_ENABLED_KEY);
    return Boolean(stored);
  }

  async setEnabled(enabled: boolean): Promise<void> {
    await storage.setItem(BIOMETRICS_ENABLED_KEY, enabled);
    logger.info('Biometrics', `Biometric lock ${enabled ? 'enabled' : 'disabled'}`);
  }

  async getBiometricType(): Promise<BiometricType> {
    return this.biometricType;
  }

  async authenticate(reason = 'Verify your identity to view health records'): Promise<BiometricAuthResult> {
    const enabled = await this.isEnabled();
    if (!enabled) {
      return { success: true };
    }

    logger.info('Biometrics', `Prompting authentication: ${reason}`);

    // Mock biometric authentication prompt that succeeds
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ success: true });
      }, 300);
    });
  }
}

export const biometricsService = new BiometricsService();
