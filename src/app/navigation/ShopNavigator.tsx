import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ShopStackParamList } from '@/app/navigation/types';
import { ProductListScreen } from '@/modules/shop/screens/ProductListScreen';
import { ProductDetailScreen } from '@/modules/shop/screens/ProductDetailScreen';
import { CartScreen } from '@/modules/shop/screens/CartScreen';
import { WishlistScreen } from '@/modules/shop/screens/WishlistScreen';
import { CheckoutScreen } from '@/modules/shop/screens/CheckoutScreen';
import { useTheme } from '@/core/theme/ThemeContext';

const Stack = createNativeStackNavigator<ShopStackParamList>();

export function ShopNavigator() {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        contentStyle: { backgroundColor: theme.colors.background },
      }}>
      <Stack.Screen name="ProductList" component={ProductListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Wishlist" component={WishlistScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
    </Stack.Navigator>
  );
}
