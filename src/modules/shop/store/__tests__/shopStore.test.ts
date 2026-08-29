import { useShopStore } from '@/modules/shop/store/shopStore';

describe('shop store', () => {
  beforeEach(() => {
    useShopStore.setState({ cart: [], wishlist: [] });
  });

  it('adds items and updates quantities correctly', () => {
    const { addToCart, updateQuantity, cartSubtotal, cartCount } = useShopStore.getState();

    addToCart({ productId: 'p1', name: 'Ashwagandha', price: 299 }, 1);
    addToCart({ productId: 'p1', name: 'Ashwagandha', price: 299 }, 2);

    expect(cartCount()).toBe(3);
    expect(cartSubtotal()).toBe(897);

    updateQuantity('p1', 1);
    expect(cartCount()).toBe(1);
    expect(cartSubtotal()).toBe(299);
  });

  it('removes item when quantity updated to 0 or less', () => {
    const { addToCart, updateQuantity } = useShopStore.getState();

    addToCart({ productId: 'p1', name: 'Ashwagandha', price: 299 }, 1);
    expect(useShopStore.getState().cart.length).toBe(1);

    updateQuantity('p1', 0);
    expect(useShopStore.getState().cart.length).toBe(0);
  });

  it('calculates 10% wellness discount on orders >= ₹999 and free delivery on orders >= ₹500', () => {
    const { addToCart, cartSubtotal, cartDiscount, deliveryFee, cartTotal } = useShopStore.getState();

    // Below ₹500: delivery = ₹50, discount = 0
    addToCart({ productId: 'p1', name: 'Teas', price: 300 }, 1);
    expect(cartSubtotal()).toBe(300);
    expect(deliveryFee()).toBe(50);
    expect(cartDiscount()).toBe(0);
    expect(cartTotal()).toBe(350); // 300 + 50

    // Above ₹500 but below ₹999: free delivery, discount = 0
    addToCart({ productId: 'p2', name: 'Oils', price: 300 }, 1);
    expect(cartSubtotal()).toBe(600);
    expect(deliveryFee()).toBe(0);
    expect(cartDiscount()).toBe(0);
    expect(cartTotal()).toBe(600);

    // Above ₹999: free delivery + 10% discount
    addToCart({ productId: 'p3', name: 'Gold Chyawanprash', price: 1000 }, 1);
    expect(cartSubtotal()).toBe(1600);
    expect(deliveryFee()).toBe(0);
    expect(cartDiscount()).toBe(160); // 10% of 1600
    expect(cartTotal()).toBe(1440); // 1600 - 160
  });

  it('toggles wishlist membership and checks isInWishlist', () => {
    const { toggleWishlist, isInWishlist } = useShopStore.getState();
    expect(isInWishlist('p2')).toBe(false);

    toggleWishlist('p2');
    expect(isInWishlist('p2')).toBe(true);

    toggleWishlist('p2');
    expect(isInWishlist('p2')).toBe(false);
  });

  it('clears cart completely on clearCart', () => {
    const { addToCart, clearCart, cartCount } = useShopStore.getState();
    addToCart({ productId: 'p1', name: 'Herb', price: 100 }, 2);
    expect(cartCount()).toBe(2);

    clearCart();
    expect(cartCount()).toBe(0);
  });
});
