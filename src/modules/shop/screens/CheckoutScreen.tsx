import React, { useState } from 'react';
import { ScrollView, Text, StyleSheet, View, Pressable } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { Badge } from '@/shared/components/Badge';
import { EmptyState } from '@/shared/components/EmptyState';
import { ShopStackParamList } from '@/app/navigation/types';
import { useShopStore } from '@/modules/shop/store/shopStore';
import { useTheme } from '@/core/theme/ThemeContext';
import { formatCurrency } from '@/shared/utils/helpers';
import { useToast } from '@/core/toast/ToastContext';

type Props = NativeStackScreenProps<ShopStackParamList, 'Checkout'>;

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI / Google Pay / PhonePe', icon: '⚡' },
  { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵' },
];

export function CheckoutScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const cart = useShopStore(state => state.cart);
  const subtotal = useShopStore(state => state.cartSubtotal());
  const discount = useShopStore(state => state.cartDiscount());
  const delivery = useShopStore(state => state.deliveryFee());
  const grandTotal = useShopStore(state => state.cartTotal());
  const clearCart = useShopStore(state => state.clearCart);

  if (cart.length === 0) {
    return (
      <ScreenContainer title={t('shop.checkout')}>
        <EmptyState title={t('shop.emptyCart')} message="Add items to your cart to checkout." />
      </ScreenContainer>
    );
  }

  const handlePlaceOrder = () => {
    setIsPlacingOrder(true);
    setTimeout(() => {
      clearCart();
      setIsPlacingOrder(false);
      showToast(t('shop.orderSuccess'), 'success');
      navigation.popToTop();
    }, 600);
  };

  return (
    <ScreenContainer title={t('shop.checkout')}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Delivery Address Card */}
        <Card>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              📍 Delivery Address
            </Text>
            <Badge label="Default" variant="primary" size="sm" />
          </View>
          <Text style={{ color: theme.colors.text, fontWeight: '700' }}>Ayurveda Wellness Home</Text>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 2 }}>
            Flat 402, Lotus Towers, Juhu Tara Road, Mumbai, MH - 400049
          </Text>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 }}>
            Phone: +91 98765 43210
          </Text>
        </Card>

        {/* Order Items Summary */}
        <Card>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 10 }]}>
            📦 Items Ordered ({cart.reduce((s, i) => s + i.quantity, 0)})
          </Text>
          {cart.map(item => (
            <View key={item.productId} style={styles.itemRow}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[styles.itemName, { color: theme.colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
                  Qty {item.quantity} × {formatCurrency(item.price)}
                </Text>
              </View>
              <Text style={[styles.itemLineTotal, { color: theme.colors.text }]}>
                {formatCurrency(item.price * item.quantity)}
              </Text>
            </View>
          ))}
        </Card>

        {/* Payment Method Selection */}
        <Card>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 10 }]}>
            💳 Payment Method
          </Text>
          {PAYMENT_METHODS.map(method => {
            const isSelected = paymentMethod === method.id;
            return (
              <Pressable
                key={method.id}
                onPress={() => setPaymentMethod(method.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.paymentOption,
                  {
                    backgroundColor: isSelected ? theme.colors.chipActive : theme.colors.chip,
                    borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                  },
                ]}>
                <Text style={styles.paymentIcon}>{method.icon}</Text>
                <Text
                  style={[
                    styles.paymentLabel,
                    {
                      color: isSelected ? theme.colors.primary : theme.colors.text,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}>
                  {method.label}
                </Text>
                <Text style={{ fontSize: 16, color: isSelected ? theme.colors.primary : 'transparent' }}>
                  ✓
                </Text>
              </Pressable>
            );
          })}
        </Card>

        {/* Price Breakdown */}
        <Card>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 8 }]}>
            💰 Bill Breakdown
          </Text>
          <View style={styles.billRow}>
            <Text style={{ color: theme.colors.textSecondary }}>{t('shop.subtotal')}</Text>
            <Text style={{ color: theme.colors.text, fontWeight: '600' }}>
              {formatCurrency(subtotal)}
            </Text>
          </View>

          {discount > 0 ? (
            <View style={styles.billRow}>
              <Text style={{ color: theme.colors.success }}>{t('shop.discount')} (10%)</Text>
              <Text style={{ color: theme.colors.success, fontWeight: '600' }}>
                −{formatCurrency(discount)}
              </Text>
            </View>
          ) : null}

          <View style={styles.billRow}>
            <Text style={{ color: theme.colors.textSecondary }}>{t('shop.delivery')}</Text>
            <Text style={{ color: theme.colors.text, fontWeight: '600' }}>
              {delivery === 0 ? t('shop.freeDelivery') : formatCurrency(delivery)}
            </Text>
          </View>

          <View style={[styles.billRow, styles.grandTotalRow, { borderTopColor: theme.colors.border }]}>
            <Text style={[styles.grandTotalText, { color: theme.colors.text }]}>
              {t('shop.total')}
            </Text>
            <Text style={[styles.grandTotalAmount, { color: theme.colors.primary }]}>
              {formatCurrency(grandTotal)}
            </Text>
          </View>
        </Card>

        {/* Place Order CTA */}
        <Button
          label={isPlacingOrder ? 'Processing...' : `${t('shop.placeOrder')} · ${formatCurrency(grandTotal)}`}
          onPress={handlePlaceOrder}
          loading={isPlacingOrder}
          style={{ marginVertical: 16, marginBottom: 32 }}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemLineTotal: {
    fontSize: 14,
    fontWeight: '700',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  paymentIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  paymentLabel: {
    flex: 1,
    fontSize: 14,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  grandTotalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    marginTop: 4,
  },
  grandTotalText: {
    fontSize: 16,
    fontWeight: '800',
  },
  grandTotalAmount: {
    fontSize: 18,
    fontWeight: '800',
  },
});
