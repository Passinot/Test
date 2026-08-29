import React, { useState, useCallback } from 'react';
import { ScrollView, Text, StyleSheet, View, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Badge } from '@/shared/components/Badge';
import { LoadingSpinner } from '@/shared/components/EmptyState';
import { shopRepository } from '@/data/repositories/shopRepository';
import { ShopStackParamList } from '@/app/navigation/types';
import { useTheme } from '@/core/theme/ThemeContext';
import { useShopStore } from '@/modules/shop/store/shopStore';
import { useToast } from '@/core/toast/ToastContext';
import { formatCurrency } from '@/shared/utils/helpers';
import { featureFlags } from '@/core/featureFlags/featureFlags';

type Props = NativeStackScreenProps<ShopStackParamList, 'ProductDetail'>;

export function ProductDetailScreen({ route, navigation }: Props) {
  const { productId } = route.params;
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [quantity, setQuantity] = useState(1);

  const addToCart = useShopStore(state => state.addToCart);
  const toggleWishlist = useShopStore(state => state.toggleWishlist);
  const wishlist = useShopStore(state => state.wishlist);
  const isWishlisted = wishlist.includes(productId);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => shopRepository.fetchProductById(productId),
  });

  const handleAddToCart = useCallback(() => {
    if (!product || !product.inStock) return;
    addToCart(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
      },
      quantity,
    );
    showToast(`Added ${quantity} × ${product.name} to cart`, 'success');
  }, [addToCart, product, quantity, showToast]);

  const handleBuyNow = useCallback(() => {
    if (!featureFlags.isEnabled('shopCheckout')) {
      showToast('Checkout disabled by feature flag', 'warning');
      return;
    }
    handleAddToCart();
    navigation.navigate('Checkout');
  }, [handleAddToCart, navigation, showToast]);

  if (isLoading || !product) {
    return (
      <ScreenContainer>
        <LoadingSpinner />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title={product.name}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image Placeholder Canvas */}
        <View
          style={[
            styles.imageCanvas,
            { backgroundColor: theme.colors.chip, borderColor: theme.colors.border },
          ]}>
          <Text style={styles.imageIcon}>🌿</Text>
          <Text style={[styles.imageCategory, { color: theme.colors.textSecondary }]}>
            {product.category}
          </Text>
        </View>

        <Card>
          <View style={styles.brandRow}>
            <Text style={[styles.brand, { color: theme.colors.textSecondary }]}>
              {product.brand}
            </Text>
            {product.inStock ? (
              <Badge label="In Stock" variant="success" size="sm" />
            ) : (
              <Badge label="Out of Stock" variant="error" size="sm" />
            )}
          </View>

          <Text style={[styles.title, { color: theme.colors.text }]}>{product.name}</Text>

          <View style={styles.ratingPriceRow}>
            <Text style={[styles.price, { color: theme.colors.primary }]}>
              {formatCurrency(product.price)}
            </Text>
            <Text style={[styles.rating, { color: theme.colors.secondary }]}>
              ★ {product.rating.toFixed(1)} / 5.0
            </Text>
          </View>

          <Text style={[styles.descTitle, { color: theme.colors.text }]}>Description</Text>
          <Text style={[styles.descText, { color: theme.colors.textSecondary }]}>
            {product.description}
          </Text>

          <View style={styles.tagSection}>
            {product.tags.map(tag => (
              <View
                key={tag}
                style={[styles.tagBadge, { backgroundColor: theme.colors.chip }]}>
                <Text style={[styles.tagText, { color: theme.colors.textSecondary }]}>
                  #{tag}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Quantity Controls */}
        {product.inStock ? (
          <Card>
            <View style={styles.qtyRow}>
              <Text style={[styles.qtyLabel, { color: theme.colors.text }]}>Quantity</Text>
              <View style={styles.counter}>
                <Pressable
                  onPress={() => setQuantity(q => Math.max(1, q - 1))}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                  style={[styles.counterBtn, { borderColor: theme.colors.border }]}>
                  <Text style={[styles.counterBtnText, { color: theme.colors.text }]}>−</Text>
                </Pressable>
                <Text style={[styles.qtyValue, { color: theme.colors.text }]}>{quantity}</Text>
                <Pressable
                  onPress={() => setQuantity(q => Math.min(10, q + 1))}
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                  style={[styles.counterBtn, { borderColor: theme.colors.border }]}>
                  <Text style={[styles.counterBtnText, { color: theme.colors.text }]}>+</Text>
                </Pressable>
              </View>
            </View>
          </Card>
        ) : null}

        {/* Actions */}
        <View style={styles.actionSection}>
          <Button
            label={`${t('shop.addToCart')} (${formatCurrency(product.price * quantity)})`}
            onPress={handleAddToCart}
            disabled={!product.inStock}
            style={styles.actionBtn}
          />
          <Button
            label={isWishlisted ? '♥ In Wishlist' : '♡ Add to Wishlist'}
            variant="outline"
            onPress={() => {
              toggleWishlist(product.id);
              showToast(
                isWishlisted ? 'Removed from wishlist' : 'Added to wishlist',
                'info',
              );
            }}
            style={styles.actionBtn}
          />
          <Button
            label={t('shop.checkout')}
            variant="secondary"
            onPress={handleBuyNow}
            disabled={!product.inStock}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  imageCanvas: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  imageIcon: {
    fontSize: 54,
    marginBottom: 6,
  },
  imageCategory: {
    fontSize: 13,
    fontWeight: '600',
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  brand: {
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
    marginBottom: 8,
  },
  ratingPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  price: {
    fontSize: 22,
    fontWeight: '800',
  },
  rating: {
    fontSize: 14,
    fontWeight: '700',
  },
  descTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  descText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  tagSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  counterBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontSize: 18,
    fontWeight: '700',
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  actionSection: {
    gap: 10,
    marginVertical: 14,
    marginBottom: 30,
  },
  actionBtn: {
    width: '100%',
  },
});
