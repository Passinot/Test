import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  category?: string;
};

type ShopState = {
  cart: CartItem[];
  wishlist: string[];
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  getItemQuantity: (productId: string) => number;
  clearCart: () => void;
  cartSubtotal: () => number;
  cartDiscount: () => number;
  deliveryFee: () => number;
  cartTotal: () => number;
  cartCount: () => number;
};

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],

      addToCart: (item, quantity = 1) => {
        set(state => {
          const existing = state.cart.find(c => c.productId === item.productId);
          if (existing) {
            return {
              cart: state.cart.map(c =>
                c.productId === item.productId
                  ? { ...c, quantity: c.quantity + quantity }
                  : c,
              ),
            };
          }
          return { cart: [...state.cart, { ...item, quantity }] };
        });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set(state => ({
          cart: state.cart.map(c => (c.productId === productId ? { ...c, quantity } : c)),
        }));
      },

      removeFromCart: productId => {
        set(state => ({ cart: state.cart.filter(c => c.productId !== productId) }));
      },

      toggleWishlist: productId => {
        set(state => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter(id => id !== productId)
            : [...state.wishlist, productId],
        }));
      },

      isInWishlist: productId => {
        return get().wishlist.includes(productId);
      },

      getItemQuantity: productId => {
        const item = get().cart.find(c => c.productId === productId);
        return item ? item.quantity : 0;
      },

      clearCart: () => set({ cart: [] }),

      cartSubtotal: () => {
        return get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },

      cartDiscount: () => {
        const subtotal = get().cartSubtotal();
        // 10% wellness discount on orders above ₹999
        return subtotal >= 999 ? Math.round(subtotal * 0.1) : 0;
      },

      deliveryFee: () => {
        const subtotal = get().cartSubtotal();
        if (subtotal === 0) return 0;
        return subtotal >= 500 ? 0 : 50;
      },

      cartTotal: () => {
        const subtotal = get().cartSubtotal();
        if (subtotal === 0) return 0;
        const discount = get().cartDiscount();
        const delivery = get().deliveryFee();
        return subtotal - discount + delivery;
      },

      cartCount: () => {
        return get().cart.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'amrutam-shop',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({ cart: state.cart, wishlist: state.wishlist }),
    },
  ),
);
