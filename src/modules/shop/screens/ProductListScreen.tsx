import React, { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, Text, ScrollView, Pressable } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { SearchBar } from '@/shared/components/SearchBar';
import { FilterChip } from '@/shared/components/FilterChip';
import { Badge } from '@/shared/components/Badge';
import { LoadingSpinner, EmptyState } from '@/shared/components/EmptyState';
import { ProductListItem } from '@/modules/shop/components/ProductListItem';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { shopRepository, ProductFilters } from '@/data/repositories/shopRepository';
import { Product, ProductSort } from '@/data/generators/products';
import { ShopStackParamList } from '@/app/navigation/types';
import { useTheme } from '@/core/theme/ThemeContext';
import { useShopStore } from '@/modules/shop/store/shopStore';
import { performanceMonitor } from '@/core/monitoring/performance';

type Props = NativeStackScreenProps<ShopStackParamList, 'ProductList'>;

const SORT_OPTIONS: { label: string; value: ProductSort }[] = [
  { label: '★ Rating', value: 'ratingDesc' },
  { label: 'Price: Low to High', value: 'priceAsc' },
  { label: 'Price: High to Low', value: 'priceDesc' },
  { label: 'Name A-Z', value: 'nameAsc' },
];

const CATEGORIES = [
  'Herbal Supplements',
  'Oils',
  'Teas',
  'Skincare',
  'Hair Care',
  'Immunity',
];

const BRANDS = ['Amrutam', 'Dabur', 'Himalaya', 'Patanjali', 'Baidyanath', 'Zandu'];

export function ProductListScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const cartCount = useShopStore(state => state.cartCount());
  const wishlistCount = useShopStore(state => state.wishlist.length);

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<ProductFilters>({ inStockOnly: false });
  const [sort, setSort] = useState<ProductSort>('ratingDesc');
  const debouncedQuery = useDebouncedValue(query);

  const queryKey = useMemo(
    () => ['products', debouncedQuery, filters, sort],
    [debouncedQuery, filters, sort],
  );

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      performanceMonitor.measureAsync(
        `fetchProductsPage_${pageParam}`,
        () =>
          shopRepository.fetchProductsPage({
            page: pageParam,
            pageSize: 24,
            query: debouncedQuery,
            filters,
            sort,
          }),
        { page: pageParam, query: debouncedQuery },
      ),
    getNextPageParam: lastPage => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });

  const products = useMemo(() => data?.pages.flatMap(page => page.items) ?? [], [data]);

  const onProductPress = useCallback(
    (product: Product) => navigation.navigate('ProductDetail', { productId: product.id }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Product }) => <ProductListItem product={item} onPress={onProductPress} />,
    [onProductPress],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const hasActiveFilters = Boolean(
    filters.category || filters.brand || filters.inStockOnly || filters.minPrice,
  );

  const clearFilters = useCallback(() => {
    setFilters({ inStockOnly: false });
    setSort('ratingDesc');
  }, []);

  const headerRight = (
    <View style={styles.headerActionRow}>
      <Pressable
        onPress={() => navigation.navigate('Wishlist')}
        accessibilityRole="button"
        accessibilityLabel={`View wishlist with ${wishlistCount} items`}
        style={[styles.headerBtn, { backgroundColor: theme.colors.chip }]}>
        <Text style={[styles.headerBtnText, { color: theme.colors.text }]}>♥</Text>
        {wishlistCount > 0 ? (
          <Badge label={String(wishlistCount)} variant="error" size="sm" style={styles.headerBadge} />
        ) : null}
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('Cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart with ${cartCount} items`}
        style={[styles.headerBtn, { backgroundColor: theme.colors.chip }]}>
        <Text style={[styles.headerBtnText, { color: theme.colors.primary }]}>🛒</Text>
        {cartCount > 0 ? (
          <Badge label={String(cartCount)} variant="primary" size="sm" style={styles.headerBadge} />
        ) : null}
      </Pressable>
    </View>
  );

  if (isLoading) {
    return (
      <ScreenContainer title={t('shop.title')} headerRight={headerRight}>
        <LoadingSpinner />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title={t('shop.title')} headerRight={headerRight}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder={t('common.search')}
        accessibilityLabel="Search ayurvedic products, brands, or herbs"
      />

      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalFilterRow}>
          {/* In Stock toggle */}
          <FilterChip
            label={t('shop.inStock')}
            selected={Boolean(filters.inStockOnly)}
            onPress={() => setFilters(prev => ({ ...prev, inStockOnly: !prev.inStockOnly }))}
          />

          {/* Under ₹500 */}
          <FilterChip
            label="Under ₹500"
            selected={filters.maxPrice === 500}
            onPress={() =>
              setFilters(prev => ({
                ...prev,
                maxPrice: prev.maxPrice === 500 ? undefined : 500,
                minPrice: undefined,
              }))
            }
          />

          {/* Categories */}
          {CATEGORIES.map(category => (
            <FilterChip
              key={category}
              label={category}
              selected={filters.category === category}
              onPress={() =>
                setFilters(prev => ({
                  ...prev,
                  category: prev.category === category ? undefined : category,
                }))
              }
            />
          ))}

          {/* Brands */}
          {BRANDS.map(brand => (
            <FilterChip
              key={brand}
              label={brand}
              selected={filters.brand === brand}
              onPress={() =>
                setFilters(prev => ({
                  ...prev,
                  brand: prev.brand === brand ? undefined : brand,
                }))
              }
            />
          ))}

          {/* Sort options */}
          {SORT_OPTIONS.map(opt => (
            <FilterChip
              key={opt.value}
              label={opt.label}
              selected={sort === opt.value}
              onPress={() => setSort(opt.value)}
            />
          ))}

          {hasActiveFilters ? (
            <FilterChip label={t('common.reset')} onPress={clearFilters} />
          ) : null}
        </ScrollView>
      </View>

      <FlashList
        data={products}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            void fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        ListEmptyComponent={
          <EmptyState
            title={t('common.empty')}
            message="No products found matching your active filters."
          />
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <Text style={[styles.loadingFooter, { color: theme.colors.textSecondary }]}>
              {t('common.loading')}
            </Text>
          ) : null
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerBtnText: {
    fontSize: 16,
  },
  headerBadge: {
    marginLeft: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  filterSection: {
    marginBottom: 10,
  },
  horizontalFilterRow: {
    paddingRight: 16,
    flexDirection: 'row',
  },
  loadingFooter: {
    textAlign: 'center',
    marginVertical: 14,
    fontSize: 13,
  },
});
