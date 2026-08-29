import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ConsultationStackParamList } from '@/app/navigation/types';
import { DoctorListScreen } from '@/modules/consultation/screens/DoctorListScreen';
import { DoctorDetailScreen } from '@/modules/consultation/screens/DoctorDetailScreen';
import { UpcomingBookingsScreen } from '@/modules/consultation/screens/UpcomingBookingsScreen';
import { useTheme } from '@/core/theme/ThemeContext';

const Stack = createNativeStackNavigator<ConsultationStackParamList>();

export function ConsultationNavigator() {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        contentStyle: { backgroundColor: theme.colors.background },
      }}>
      <Stack.Screen name="DoctorList" component={DoctorListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="DoctorDetail" component={DoctorDetailScreen} />
      <Stack.Screen name="UpcomingBookings" component={UpcomingBookingsScreen} />
    </Stack.Navigator>
  );
}
