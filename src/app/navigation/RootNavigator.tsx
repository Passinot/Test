import React, { useEffect } from 'react';
import { Linking } from 'react-native';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { RootStackParamList } from '@/app/navigation/types';
import { RootTabs } from '@/app/navigation/RootTabs';
import { useTheme } from '@/core/theme/ThemeContext';
import { logger } from '@/core/logging/logger';

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['amrutam://', 'https://amrutam.app'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Consultation: {
            screens: {
              DoctorDetail: 'consultation/doctor/:doctorId',
            },
          },
          Shop: {
            screens: {
              ProductDetail: 'shop/product/:productId',
            },
          },
        },
      },
    },
  },
};

export function RootNavigator() {
  const { theme } = useTheme();

  useEffect(() => {
    const sub = Linking.addEventListener('url', ({ url }) => {
      logger.info('deeplink', 'Opened URL', url);
    });
    return () => sub.remove();
  }, []);

  return (
    <NavigationContainer
      linking={linking}
      theme={{
        dark: theme.mode === 'dark',
        colors: {
          primary: theme.colors.primary,
          background: theme.colors.background,
          card: theme.colors.surface,
          text: theme.colors.text,
          border: theme.colors.border,
          notification: theme.colors.secondary,
        },
        fonts: {
          regular: { fontFamily: 'System', fontWeight: '400' },
          medium: { fontFamily: 'System', fontWeight: '500' },
          bold: { fontFamily: 'System', fontWeight: '700' },
          heavy: { fontFamily: 'System', fontWeight: '800' },
        },
      }}>
      <RootTabs />
    </NavigationContainer>
  );
}
