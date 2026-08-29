import React, { useCallback } from 'react';
import { Text, StyleSheet, View, Pressable } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { EmptyState } from '@/shared/components/EmptyState';
import { ShopStackParamList } from '@/app/navigation/types';
import { useShopStore } from '@/modules/shop/store/shopStore';
import { useTheme } from '@/core/theme/ThemeContext';
import { formatCurrency } from '@/shared/utils/helpers';
import { featureFlags } from '@/core/featureFlags/featureFlags';
import { useToast } from '@/core/toast/ToastContext';

type Props = NativeStackScreenProps<ShopStackParamList, 'Cart'>;

export function CartScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const cart = useShopStore(state => state.cart);
  const updateQuantity = useShopStore(state => state.updateQuantity);
  const removeFromCart = useShopStore(state => state.removeFromCart);
  const subtotal = useShopStore(state => state.cartSubtotal());
  const discount = useShopStore(state => state.cartDiscount());
  const delivery = useShopStore(state => state.deliveryFee());
  const grandTotal = useShopStore(state => state.cartTotal());

  const renderItem = useCallback(
    ({ item }: { item: (typeof cart)[number] }) => (
      <Card>
        <View style={styles.itemHeader}>
          <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={2}>
            {item.name}
          </Text>
          <Pressable
            onPress={() => {
              removeFromCart(item.productId);
              showToast('Item removed from cart', 'info');
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.name} from cart`}
            style={styles.deleteBtn}>
            <Text style={{ color: theme.colors.error, fontSize: 16, fontWeight: '700' }}>✕</Text>
          </Pressable>
        </View>

        <View style={styles.priceRow}>
          <Text style={[styles.itemPrice, { color: theme.colors.primary }]}>
            {formatCurrency(item.price)}
          </Text>
          <View style={styles.counter}>
            <Pressable
              onPress={() => updateQuantity(item.productId, item.quantity - 1)}
              accessibilityRole="button"
              accessibilityLabel="Decrease quantity"
              style={[styles.counterBtn, { borderColor: theme.colors.border }]}>
              <Text style={[styles.counterBtnText, { color: theme.colors.text }]}>−</Text>
            </Pressable>
            <Text style={[styles.qtyText, { color: theme.colors.text }]}>{item.quantity}</Text>
            <Pressable
              onPress={() => updateQuantity(item.productId, item.quantity + 1)}
              accessibilityRole="button"
              accessibilityLabel="Increase quantity"
              style={[styles.counterBtn, { borderColor: theme.colors.border }]}>
              <Text style={[styles.counterBtnText, { color: theme.colors.text }]}>+</Text>
            </Pressable>
          </View>
        </View>
      </Card>
    ),
    [removeFromCart, showToast, theme.colors.border, theme.colors.error, theme.colors.primary, theme.colors.text, updateQuantity],
  );

  const handleCheckout = () => {
    if (!featureFlags.isEnabled('shopCheckout')) {
      showToast('Checkout is disabled by feature flag', 'warning');
      return;
    }
    navigation.navigate('Checkout');
  };

  return (
    <ScreenContainer title={t('shop.cart')}>
      <FlashList
        data={cart}
        renderItem={renderItem}
        keyExtractor={item => item.productId}
        ListEmptyComponent={
          <View style={{ marginTop: 40 }}>
            <EmptyState
              title={t('shop.emptyCart')}
              message="Explore our collection of authentic Ayurvedic products."
            />
            <Button
              label="Browse Products"
              variant="outline"
              style={{ marginTop: 16, alignSelf: 'center' }}
              onPress={() => navigation.navigate('ProductList')}
            />
          </View>
        }
      />

      {cart.length > 0 ? (
        <View style={[styles.footer, { borderTopColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <View style={styles.summaryRow}>
            <Text style={{ color: theme.colors.textSecondary }}>{t('shop.subtotal')}</Text>
            <Text style={{ color: theme.colors.text, fontWeight: '600' }}>
              {formatCurrency(subtotal)}
            </Text>
          </View>

          {discount > 0 ? (
            <View style={styles.summaryRow}>
              <Text style={{ color: theme.colors.success }}>{t('shop.discount')}</Text>
              <Text style={{ color: theme.colors.success, fontWeight: '600' }}>
                −{formatCurrency(discount)}
              </Text>
            </View>
          ) : null}

          <View style={styles.summaryRow}>
            <Text style={{ color: theme.colors.textSecondary }}>{t('shop.delivery')}</Text>
            <Text style={{ color: theme.colors.text, fontWeight: '600' }}>
              {delivery === 0 ? t('shop.freeDelivery') : formatCurrency(delivery)}
            </Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: theme.colors.border }]}>
            <Text style={[styles.grandTotalLabel, { color: theme.colors.text }]}>
              {t('shop.total')}
            </Text>
            <Text style={[styles.grandTotalValue, { color: theme.colors.primary }]}>
              {formatCurrency(grandTotal)}
            </Text>
          </View>

          <Button
            label={`${t('shop.checkout')} · ${formatCurrency(grandTotal)}`}
            onPress={handleCheckout}
            style={{ marginTop: 8 }}
          />
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    paddingRight: 8,
  },
  deleteBtn: {
    padding: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  counterBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  footer: {
    borderTopWidth: 1,
    padding: 16,
    borderRadius: 14,
    marginTop: 8,
    gap: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    marginTop: 4,
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  grandTotalValue: {
    fontSize: 18,
    fontWeight: '800',
  },
});
