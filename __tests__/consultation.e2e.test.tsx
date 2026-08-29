import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/core/theme/ThemeContext';
import { ToastProvider } from '@/core/toast/ToastContext';
import { DoctorListScreen } from '@/modules/consultation/screens/DoctorListScreen';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
}));

jest.mock('@/data/repositories/consultationRepository', () => ({
  consultationRepository: {
    fetchDoctorsPage: jest.fn(async () => ({
      items: [
        {
          id: 'doc-1',
          name: 'Dr. Test',
          specialization: 'Ayurveda General',
          experienceYears: 10,
          rating: 4.5,
          consultationFee: 499,
          languages: ['English'],
          city: 'Mumbai',
          availableToday: true,
        },
      ],
      total: 1,
      page: 0,
      pageSize: 30,
      hasMore: false,
    })),
  },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const navigation = {
  navigate: jest.fn(),
} as never;

describe('Consultation E2E screen flow', () => {
  it('renders doctor list from repository', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { getByText } = await render(
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <ToastProvider>
            <DoctorListScreen
              navigation={navigation}
              route={{ key: 'DoctorList', name: 'DoctorList', params: undefined }}
            />
          </ToastProvider>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(getByText('Dr. Test')).toBeTruthy();
    });
  });
});


