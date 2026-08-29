import React, { memo, useCallback } from 'react';
import { Text, StyleSheet, Pressable, View } from 'react-native';
import { Product } from '@/data/generators/products';
import { Card } from '@/shared/components/Card';
import { Badge } from '@/shared/components/Badge';
import { useTheme } from '@/core/theme/ThemeContext';
import { formatCurrency } from '@/shared/utils/helpers';
import { useShopStore } from '@/modules/shop/store/shopStore';
import { useToast } from '@/core/toast/ToastContext';

type Props = {
  product: Product;
  onPress: (product: Product) => void;
};

export const ProductListItem = memo(function ProductListItem({ product, onPress }: Props) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const wishlist = useShopStore(state => state.wishlist);
  const toggleWishlist = useShopStore(state => state.toggleWishlist);
  const addToCart = useShopStore(state => state.addToCart);

  const isWishlisted = wishlist.includes(product.id);

  const handlePress = useCallback(() => onPress(product), [product, onPress]);

  const handleAddToCart = useCallback(
    (e: { stopPropagation?: () => void }) => {
      e.stopPropagation?.();
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
      });
      showToast(`Added ${product.name.slice(0, 20)}... to cart`, 'success');
    },
    [addToCart, product, showToast],
  );

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${product.brand}, ${formatCurrency(product.price)}, rating ${product.rating}`}>
      <Card>
        <View style={styles.topRow}>
          <View style={styles.brandCategory}>
            <Text style={[styles.brandText, { color: theme.colors.textSecondary }]}>
              {product.brand} · {product.category}
            </Text>
          </View>
          <Pressable
            onPress={() => toggleWishlist(product.id)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            style={styles.wishlistBtn}>
            <Text style={[styles.wishlistHeart, { color: isWishlisted ? theme.colors.error : theme.colors.textSecondary }]}>
              {isWishlisted ? '♥' : '♡'}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.ratingStockRow}>
          <Text style={[styles.ratingText, { color: theme.colors.secondary }]}>
            ★ {product.rating.toFixed(1)}
          </Text>
          {!product.inStock ? (
            <Badge label="Out of Stock" variant="error" size="sm" />
          ) : (
            <Badge label="In Stock" variant="success" size="sm" />
          )}
        </View>

        <View style={styles.priceActionRow}>
          <Text style={[styles.price, { color: theme.colors.primary }]}>
            {formatCurrency(product.price)}
          </Text>
          {product.inStock ? (
            <Pressable
              onPress={handleAddToCart}
              accessibilityRole="button"
              accessibilityLabel="Add to cart"
              style={[styles.addBtn, { backgroundColor: theme.colors.chip }]}>
              <Text style={[styles.addBtnText, { color: theme.colors.primary }]}>+ Add</Text>
            </Pressable>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  brandCategory: {
    flex: 1,
  },
  brandText: {
    fontSize: 12,
    fontWeight: '600',
  },
  wishlistBtn: {
    padding: 2,
  },
  wishlistHeart: {
    fontSize: 20,
    lineHeight: 22,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 20,
  },
  ratingStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
  },
  priceActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(150,150,150,0.2)',
    paddingTop: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
  },
  addBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
