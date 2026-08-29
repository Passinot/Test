import { shopRepository } from '@/data/repositories/shopRepository';

jest.mock('@/core/offline/networkManager', () => ({
  mockRequest: jest.fn(async ({ handler }: { handler: () => unknown }) => handler()),
  networkManager: { isOnline: true },
  getCachedResponse: jest.fn(),
  setCachedResponse: jest.fn(),
}));

describe('shopRepository', () => {
  it('fetches products page with pagination info', async () => {
    const page = await shopRepository.fetchProductsPage({
      page: 0,
      pageSize: 10,
    });

    expect(page.items.length).toBe(10);
    expect(page.total).toBe(20000);
    expect(page.hasMore).toBe(true);
  });

  it('filters products by category and search query', async () => {
    const page = await shopRepository.fetchProductsPage({
      page: 0,
      pageSize: 10,
      query: 'Amrutam',
      filters: { category: 'Oils' },
    });

    page.items.forEach(item => {
      expect(item.category).toBe('Oils');
      expect(item.name.toLowerCase()).toContain('amrutam');
    });
  });

  it('filters by inStock only', async () => {
    const page = await shopRepository.fetchProductsPage({
      page: 0,
      pageSize: 10,
      filters: { inStockOnly: true },
    });

    page.items.forEach(item => {
      expect(item.inStock).toBe(true);
    });
  });

  it('sorts products by price ascending', async () => {
    const page = await shopRepository.fetchProductsPage({
      page: 0,
      pageSize: 10,
      sort: 'priceAsc',
    });

    for (let i = 0; i < page.items.length - 1; i++) {
      expect(page.items[i]!.price).toBeLessThanOrEqual(page.items[i + 1]!.price);
    }
  });

  it('fetches single product by ID', async () => {
    const product = await shopRepository.fetchProductById('prod-15');
    expect(product.id).toBe('prod-15');
    expect(product.name).toBeTruthy();
    expect(product.price).toBeGreaterThan(0);
  });
});
