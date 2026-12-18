import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useShopStore } from '../store/useShopStore';

const sampleProductA = {
  id: 1,
  name: 'Wireless Bluetooth Earbuds',
  category: 'Audio',
  price: 99,
  description: 'ANC earbuds',
  icon: 'earbuds',
};

const sampleProductB = {
  id: 2,
  name: 'Mechanical Keyboard',
  category: 'Peripherals',
  price: 129,
  description: 'Tactile switches',
  icon: 'keyboard',
};

function resetStore() {
  useShopStore.setState({
    products: [sampleProductA, sampleProductB],
    isLoadingProducts: false,
    productsError: null,
    searchQuery: '',
    cart: [],
    isCartOpen: false,
    isCheckingOut: false,
    toasts: [],
    confirmDialog: null,
  });
}

describe('useShopStore', () => {
  beforeEach(() => {
    resetStore();
    vi.useFakeTimers();
  });

  it('adds items to cart, accumulates quantities, and creates toast notifications', () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProductA, 1);
    store.addToCart(sampleProductA, 2);
    store.addToCart(sampleProductB, 1);

    const state = useShopStore.getState();
    expect(state.cart).toHaveLength(2);
    expect(state.cart[0].quantity).toBe(3);
    expect(state.cart[1].quantity).toBe(1);
    expect(state.toasts).toHaveLength(3);
    expect(state.toasts[0].message).toContain('Added "Wireless Bluetooth Earbuds" (x1)');

    vi.advanceTimersByTime(3000);
    expect(useShopStore.getState().toasts).toHaveLength(0);
  });

  it('guards addToCart against invalid products, non-finite quantities, and clamps max quantity', () => {
    const store = useShopStore.getState();
    store.addToCart(null, 1);
    store.addToCart({}, 1);
    store.addToCart(sampleProductA, Infinity);
    store.addToCart(sampleProductA, NaN);
    expect(useShopStore.getState().cart).toHaveLength(0);

    store.addToCart(sampleProductA, 50000);
    expect(useShopStore.getState().cart[0].quantity).toBe(9999);
  });

  it('updates quantity by positive and negative multiples', () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProductA, 1);
    store.updateQuantity(sampleProductA.id, 5);
    expect(useShopStore.getState().cart[0].quantity).toBe(6);

    store.updateQuantity(sampleProductA.id, 10);
    expect(useShopStore.getState().cart[0].quantity).toBe(16);

    store.updateQuantity(sampleProductA.id, -5);
    expect(useShopStore.getState().cart[0].quantity).toBe(11);
  });

  it('opens remove confirmation dialog when updateQuantity drops to zero or below', () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProductA, 3);
    store.updateQuantity(sampleProductA.id, -5);

    const state = useShopStore.getState();
    expect(state.cart[0].quantity).toBe(3);
    expect(state.confirmDialog).toMatchObject({
      type: 'remove',
      productId: sampleProductA.id,
    });
  });

  it('handles setItemQuantity edge cases safely', () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProductA, 2);

    // Empty, null, undefined, NaN, Infinity should be ignored
    store.setItemQuantity(sampleProductA.id, '');
    store.setItemQuantity(sampleProductA.id, null);
    store.setItemQuantity(sampleProductA.id, undefined);
    store.setItemQuantity(sampleProductA.id, NaN);
    store.setItemQuantity(sampleProductA.id, Infinity);
    expect(useShopStore.getState().cart[0].quantity).toBe(2);
    expect(useShopStore.getState().confirmDialog).toBeNull();

    // Clamps huge numbers to MAX_QUANTITY
    store.setItemQuantity(sampleProductA.id, 25000);
    expect(useShopStore.getState().cart[0].quantity).toBe(9999);

    // 0 triggers remove confirmation dialog
    store.setItemQuantity(sampleProductA.id, 0);
    expect(useShopStore.getState().confirmDialog?.type).toBe('remove');
  });

  it('removes item only after confirming dialog', async () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProductA, 1);
    store.requestRemoveItem(sampleProductA);

    expect(useShopStore.getState().confirmDialog?.type).toBe('remove');

    // Cancel keeps item
    useShopStore.getState().closeConfirmDialog();
    expect(useShopStore.getState().cart).toHaveLength(1);
    expect(useShopStore.getState().confirmDialog).toBeNull();

    // Confirm removes item
    useShopStore.getState().requestRemoveItem(sampleProductA);
    await useShopStore.getState().confirmDialogAction();
    expect(useShopStore.getState().cart).toHaveLength(0);
    expect(useShopStore.getState().confirmDialog).toBeNull();
  });

  it('prevents checkout on empty cart and completes simulated checkout on confirm', async () => {
    const store = useShopStore.getState();
    store.requestCheckout();
    expect(useShopStore.getState().confirmDialog).toBeNull();
    expect(useShopStore.getState().toasts[0].type).toBe('warning');

    store.addToCart(sampleProductA, 2);
    store.openCart();
    store.requestCheckout();
    expect(useShopStore.getState().confirmDialog?.type).toBe('checkout');

    const checkoutPromise = useShopStore.getState().confirmDialogAction();
    expect(useShopStore.getState().isCheckingOut).toBe(true);

    // Duplicate call while checking out should be ignored
    await useShopStore.getState().confirmDialogAction();

    await vi.advanceTimersByTimeAsync(1000);
    await checkoutPromise;

    const finalState = useShopStore.getState();
    expect(finalState.isCheckingOut).toBe(false);
    expect(finalState.cart).toHaveLength(0);
    expect(finalState.isCartOpen).toBe(false);
    expect(finalState.confirmDialog).toBeNull();
    expect(finalState.toasts.some((t) => t.message.includes('confirmed'))).toBe(true);
  });

  it('clears pending toast timer when removeToast is called manually', () => {
    const clearSpy = vi.spyOn(globalThis, 'clearTimeout');
    const store = useShopStore.getState();
    store.addToast('Manual dismiss test', 'info');

    const toastId = useShopStore.getState().toasts[0].id;
    store.removeToast(toastId);

    expect(useShopStore.getState().toasts).toHaveLength(0);
    expect(clearSpy).toHaveBeenCalled();
    clearSpy.mockRestore();
  });

  it('blocks cart mutations and remove dialogs while checkout is in progress', async () => {
    const store = useShopStore.getState();
    store.addToCart(sampleProductA, 2);
    store.requestCheckout();

    const checkoutPromise = useShopStore.getState().confirmDialogAction();
    expect(useShopStore.getState().isCheckingOut).toBe(true);

    // Attempt mutations during in-flight checkout
    useShopStore.getState().addToCart(sampleProductB, 1);
    useShopStore.getState().updateQuantity(sampleProductA.id, 5);
    useShopStore.getState().setItemQuantity(sampleProductA.id, 10);
    useShopStore.getState().removeFromCart(sampleProductA.id);
    useShopStore.getState().requestRemoveItem(sampleProductA);

    expect(useShopStore.getState().cart).toHaveLength(1);
    expect(useShopStore.getState().cart[0].quantity).toBe(2);
    expect(useShopStore.getState().confirmDialog?.type).toBe('checkout');

    await vi.advanceTimersByTimeAsync(1000);
    await checkoutPromise;
    expect(useShopStore.getState().cart).toHaveLength(0);
  });
});
