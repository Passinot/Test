import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/core/theme/ThemeContext';
import { ToastProvider } from '@/core/toast/ToastContext';
import { ProductListScreen } from '@/modules/shop/screens/ProductListScreen';
import { CartScreen } from '@/modules/shop/screens/CartScreen';
import { useShopStore } from '@/modules/shop/store/shopStore';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
}));

jest.mock('@/data/repositories/shopRepository', () => ({
  shopRepository: {
    fetchProductsPage: jest.fn(async () => ({
      items: [
        {
          id: 'prod-1',
          name: 'Amrutam Kuntal Care Hair Oil',
          category: 'Hair Care',
          brand: 'Amrutam',
          price: 699,
          rating: 4.8,
          inStock: true,
          tags: ['hair', 'oil'],
          description: 'Herbal hair revitalizing oil.',
        },
      ],
      total: 1,
      page: 0,
      pageSize: 24,
      hasMore: false,
    })),
  },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const navigation = {
  navigate: jest.fn(),
  popToTop: jest.fn(),
} as never;

describe('Shop E2E user flow', () => {
  beforeEach(() => {
    useShopStore.setState({ cart: [], wishlist: [] });
  });

  it('renders products and allows adding to cart', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { getByText } = await render(
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <ToastProvider>
            <ProductListScreen
              navigation={navigation}
              route={{ key: 'ProductList', name: 'ProductList', params: undefined }}
            />
          </ToastProvider>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(getByText('Amrutam Kuntal Care Hair Oil')).toBeTruthy();
    });

    // Tap '+ Add'
    const addBtn = getByText('+ Add');
    fireEvent.press(addBtn);

    expect(useShopStore.getState().cartCount()).toBe(1);
    expect(useShopStore.getState().cart[0]!.name).toBe('Amrutam Kuntal Care Hair Oil');
  });

  it('renders cart screen with items and adjusts quantity', async () => {
    useShopStore.setState({
      cart: [
        {
          productId: 'prod-1',
          name: 'Amrutam Kuntal Care Hair Oil',
          price: 699,
          quantity: 1,
        },
      ],
    });

    const { getByText } = await render(
      <ThemeProvider>
        <ToastProvider>
          <CartScreen
            navigation={navigation}
            route={{ key: 'Cart', name: 'Cart', params: undefined }}
          />
        </ToastProvider>
      </ThemeProvider>,
    );

    expect(getByText('Amrutam Kuntal Care Hair Oil')).toBeTruthy();
    const plusBtn = getByText('+');
    fireEvent.press(plusBtn);

    expect(useShopStore.getState().cartCount()).toBe(2);
    expect(useShopStore.getState().cartSubtotal()).toBe(1398);
    expect(useShopStore.getState().cartTotal()).toBe(1258); // 1398 - 10% discount (140)
  });
});
