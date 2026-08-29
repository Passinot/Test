import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { RootTabParamList } from '@/app/navigation/types';
import { ConsultationNavigator } from '@/app/navigation/ConsultationNavigator';
import { ShopNavigator } from '@/app/navigation/ShopNavigator';
import { HealthRecordsScreen } from '@/modules/healthRecords/screens/HealthRecordsScreen';
import { SettingsScreen } from '@/modules/settings/screens/SettingsScreen';
import { useTheme } from '@/core/theme/ThemeContext';

const Tab = createBottomTabNavigator<RootTabParamList>();

function TabIcon({ label }: { label: string }) {
  return <Text style={{ fontSize: 16 }}>{label}</Text>;
}

export function RootTabs() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
      }}>
      <Tab.Screen
        name="Consultation"
        component={ConsultationNavigator}
        options={{
          tabBarLabel: t('tabs.consultation'),
          tabBarIcon: () => <TabIcon label="🩺" />,
        }}
      />
      <Tab.Screen
        name="Shop"
        component={ShopNavigator}
        options={{
          tabBarLabel: t('tabs.shop'),
          tabBarIcon: () => <TabIcon label="🛒" />,
        }}
      />
      <Tab.Screen
        name="Records"
        component={HealthRecordsScreen}
        options={{
          tabBarLabel: t('tabs.records'),
          tabBarIcon: () => <TabIcon label="📋" />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: t('tabs.settings'),
          tabBarIcon: () => <TabIcon label="⚙️" />,
        }}
      />
    </Tab.Navigator>
  );
}
