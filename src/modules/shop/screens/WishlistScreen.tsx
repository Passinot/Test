import React, { useMemo, useCallback } from 'react';
import { Text, StyleSheet, View, Pressable } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { Badge } from '@/shared/components/Badge';
import { EmptyState, LoadingSpinner } from '@/shared/components/EmptyState';
import { ShopStackParamList } from '@/app/navigation/types';
import { useShopStore } from '@/modules/shop/store/shopStore';
import { shopRepository } from '@/data/repositories/shopRepository';
import { useTheme } from '@/core/theme/ThemeContext';
import { formatCurrency } from '@/shared/utils/helpers';
import { useToast } from '@/core/toast/ToastContext';
import { Product } from '@/data/generators/products';

type Props = NativeStackScreenProps<ShopStackParamList, 'Wishlist'>;

export function WishlistScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const wishlist = useShopStore(state => state.wishlist);
  const toggleWishlist = useShopStore(state => state.toggleWishlist);
  const addToCart = useShopStore(state => state.addToCart);

  const idsKey = wishlist.join(',');

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist-products', idsKey],
    enabled: wishlist.length > 0,
    queryFn: async () => Promise.all(wishlist.map(id => shopRepository.fetchProductById(id))),
  });

  const products = useMemo(() => data ?? [], [data]);

  const handleMoveToCart = useCallback(
    (product: Product) => {
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
      });
      toggleWishlist(product.id);
      showToast(`Moved ${product.name} to cart`, 'success');
    },
    [addToCart, showToast, toggleWishlist],
  );

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <Card>
        <Pressable
          onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
          accessibilityRole="button">
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.brand, { color: theme.colors.textSecondary }]}>
                {item.brand} · {item.category}
              </Text>
              <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={2}>
                {item.name}
              </Text>
            </View>
            <Badge
              label={item.inStock ? 'In Stock' : 'Out of Stock'}
              variant={item.inStock ? 'success' : 'error'}
              size="sm"
            />
          </View>
          <Text style={[styles.price, { color: theme.colors.primary }]}>
            {formatCurrency(item.price)}
          </Text>
        </Pressable>

        <View style={styles.actionRow}>
          <Button
            label={t('shop.removeFromWishlist')}
            variant="outline"
            style={styles.actionBtn}
            onPress={() => {
              toggleWishlist(item.id);
              showToast('Removed from wishlist', 'info');
            }}
          />
          {item.inStock ? (
            <Button
              label={t('shop.moveToCart')}
              variant="primary"
              style={styles.actionBtn}
              onPress={() => handleMoveToCart(item)}
            />
          ) : null}
        </View>
      </Card>
    ),
    [handleMoveToCart, navigation, t, theme.colors.primary, theme.colors.text, theme.colors.textSecondary, toggleWishlist, showToast],
  );

  if (isLoading && wishlist.length > 0) {
    return (
      <ScreenContainer title={t('shop.wishlist')}>
        <LoadingSpinner />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title={t('shop.wishlist')}>
      <FlashList
        data={products}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={{ marginTop: 40 }}>
            <EmptyState
              title={t('shop.emptyWishlist')}
              message="Save items you love by tapping the heart icon on any product."
            />
            <Button
              label="Explore Products"
              variant="outline"
              style={{ marginTop: 16, alignSelf: 'center' }}
              onPress={() => navigation.navigate('ProductList')}
            />
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  brand: {
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    marginVertical: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(150,150,150,0.2)',
    paddingTop: 10,
  },
  actionBtn: {
    flex: 1,
    minHeight: 38,
    paddingVertical: 8,
  },
});
