import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, Switch, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { Badge } from '@/shared/components/Badge';
import { useTheme } from '@/core/theme/ThemeContext';
import { setLocale } from '@/core/i18n';
import { featureFlags, FeatureFlagKey } from '@/core/featureFlags/featureFlags';
import { biometricsService } from '@/core/auth/biometrics';
import { syncQueue } from '@/core/offline/syncQueue';
import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';
import { useToast } from '@/core/toast/ToastContext';

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { theme, mode, toggleMode } = useTheme();
  const { isOnline, pendingSync, isSyncing } = useNetworkStatus();
  const { showToast } = useToast();

  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [flags, setFlags] = useState(featureFlags.getAll());

  useEffect(() => {
    void (async () => {
      const enabled = await biometricsService.isEnabled();
      setBiometricsEnabled(enabled);
    })();
  }, []);

  const handleBiometricsToggle = async (val: boolean) => {
    await biometricsService.setEnabled(val);
    setBiometricsEnabled(val);
    showToast(
      val ? 'Biometric lock enabled for Health Records' : 'Biometric lock disabled',
      'info',
    );
  };

  const handleFlagToggle = (key: FeatureFlagKey, val: boolean) => {
    featureFlags.setFlag(key, val);
    setFlags(featureFlags.getAll());
    showToast(`Feature flag ${key}: ${val ? 'ON' : 'OFF'}`, 'info');
  };

  const handleSyncNow = async () => {
    if (!isOnline) {
      showToast('Cannot sync while offline. Please connect to internet.', 'warning');
      return;
    }
    await syncQueue.process();
    showToast('Offline sync cycle executed', 'success');
  };

  return (
    <ScreenContainer title={t('settings.title')}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Appearance Card */}
        <Card>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Appearance & Security</Text>
          <View style={styles.row}>
            <Text style={{ color: theme.colors.text, fontSize: 15, fontWeight: '600' }}>
              {t('settings.darkMode')}
            </Text>
            <Switch
              value={mode === 'dark'}
              onValueChange={() => {
                if (featureFlags.isEnabled('darkModeToggle')) {
                  toggleMode();
                }
              }}
              accessibilityLabel={t('settings.darkMode')}
            />
          </View>

          <View style={[styles.row, { marginTop: 12 }]}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ color: theme.colors.text, fontSize: 15, fontWeight: '600' }}>
                {t('settings.biometrics')}
              </Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                Requires FaceID / Biometrics to view medical history
              </Text>
            </View>
            <Switch
              value={biometricsEnabled}
              onValueChange={handleBiometricsToggle}
              accessibilityLabel={t('settings.biometrics')}
            />
          </View>
        </Card>

        {/* Language Selection Card */}
        <Card>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{t('settings.language')}</Text>
          <View style={styles.langButtons}>
            <Pressable
              onPress={() => void setLocale('en')}
              accessibilityRole="button"
              style={[
                styles.langOption,
                {
                  backgroundColor: i18n.language === 'en' ? theme.colors.chipActive : theme.colors.chip,
                  borderColor: i18n.language === 'en' ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text
                style={{
                  color: i18n.language === 'en' ? theme.colors.primary : theme.colors.text,
                  fontWeight: '700',
                }}>
                {t('settings.english')}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => void setLocale('hi')}
              accessibilityRole="button"
              style={[
                styles.langOption,
                {
                  backgroundColor: i18n.language === 'hi' ? theme.colors.chipActive : theme.colors.chip,
                  borderColor: i18n.language === 'hi' ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text
                style={{
                  color: i18n.language === 'hi' ? theme.colors.primary : theme.colors.text,
                  fontWeight: '700',
                }}>
                {t('settings.hindi')}
              </Text>
            </Pressable>
          </View>
        </Card>

        {/* Offline Sync Card */}
        <Card>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
              {t('settings.offlineSync')}
            </Text>
            <Badge
              label={isOnline ? 'Online ✓' : 'Offline ⚡'}
              variant={isOnline ? 'success' : 'warning'}
            />
          </View>

          <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginBottom: 10 }}>
            {t('settings.pendingActions')}: {pendingSync}
          </Text>

          <Button
            label={isSyncing ? 'Syncing...' : t('settings.syncNow')}
            variant="outline"
            loading={isSyncing}
            onPress={handleSyncNow}
          />
        </Card>

        {/* Feature Flags Card */}
        <Card>
          <Text style={[styles.cardTitle, { color: theme.colors.text, marginBottom: 8 }]}>
            {t('settings.featureFlags')}
          </Text>
          {(Object.keys(flags) as FeatureFlagKey[]).map(key => (
            <View key={key} style={styles.flagRow}>
              <Text style={[styles.flagKey, { color: theme.colors.text }]}>{key}</Text>
              <Switch
                value={flags[key]}
                onValueChange={val => handleFlagToggle(key, val)}
                accessibilityLabel={`Feature flag ${key}`}
              />
            </View>
          ))}
        </Card>

        {/* Build & Architecture Info */}
        <Card>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Architecture & Scale</Text>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 12, lineHeight: 18 }}>
            • Dataset: 5,000 Doctors | 20,000 Products | 10,000 Health Records{'\n'}
            • Virtualization: Shopify FlashList with memoized row components{'\n'}
            • State: TanStack Query + Zustand with persistent AsyncStorage{'\n'}
            • Offline: NetworkManager + SyncQueue with automatic retry
          </Text>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  langButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  langOption: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  flagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(150,150,150,0.2)',
  },
  flagKey: {
    fontSize: 13,
    fontWeight: '600',
  },
});
