import { mockRequest } from '@/core/offline/networkManager';
import {
  generateProduct,
  generateProductsRange,
  PRODUCT_COUNT,
  Product,
  ProductSort,
  sortProducts,
} from '@/data/generators/products';
import { matchesSearch } from '@/shared/utils/helpers';

export type ProductFilters = {
  category?: string;
  brand?: string;
  inStockOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
};

function filterProducts(items: Product[], query: string, filters: ProductFilters): Product[] {
  return items.filter(product => {
    const matchesQuery =
      matchesSearch(product.name, query) ||
      matchesSearch(product.brand, query) ||
      matchesSearch(product.category, query) ||
      product.tags.some(tag => matchesSearch(tag, query));

    if (!matchesQuery) {
      return false;
    }
    if (filters.category && product.category !== filters.category) {
      return false;
    }
    if (filters.brand && product.brand !== filters.brand) {
      return false;
    }
    if (filters.inStockOnly && !product.inStock) {
      return false;
    }
    if (filters.minPrice !== undefined && product.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && product.price > filters.maxPrice) {
      return false;
    }
    return true;
  });
}

export async function fetchProductsPage(params: {
  page: number;
  pageSize: number;
  query?: string;
  filters?: ProductFilters;
  sort?: ProductSort;
}) {
  const { page, pageSize, query = '', filters = {}, sort = 'ratingDesc' } = params;

  return mockRequest({
    cacheKey: `products-${page}-${pageSize}-${query}-${JSON.stringify(filters)}-${sort}`,
    handler: () => {
      const start = page * pageSize;
      const scanWindow = filters.category || filters.brand || query ? pageSize * 4 : pageSize;
      const batch = generateProductsRange(start, Math.min(scanWindow, PRODUCT_COUNT - start));
      const filtered = sortProducts(filterProducts(batch, query, filters), sort).slice(0, pageSize);

      return {
        items: filtered,
        total: PRODUCT_COUNT,
        page,
        pageSize,
        hasMore: start + pageSize < PRODUCT_COUNT,
      };
    },
  });
}

export async function fetchProductById(id: string) {
  const index = Number(id.replace('prod-', ''));
  return mockRequest({
    cacheKey: `product-${id}`,
    handler: () => generateProduct(index),
  });
}

export const shopRepository = {
  fetchProductsPage,
  fetchProductById,
};
