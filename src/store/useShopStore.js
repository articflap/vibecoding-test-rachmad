import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { fetchProductsApi, submitCheckoutApi } from '../services/productService';

let toastCounter = 0;
const toastTimers = new Map();
const MAX_QUANTITY = 9999;

export const useShopStore = create(
  persist(
    (set, get) => ({
      // Products state
      products: [],
      isLoadingProducts: false,
      productsError: null,
      searchQuery: '',

      // Cart state
      cart: [],
      isCartOpen: false,
      isCheckingOut: false,

      // UI feedback state
      toasts: [],
      confirmDialog: null,

      // Product actions
      loadProducts: async () => {
        if (get().isLoadingProducts) return;
        set({ isLoadingProducts: true, productsError: null });
        try {
          const products = await fetchProductsApi();
          set({ products, isLoadingProducts: false });
        } catch (error) {
          set({
            productsError: error?.message || 'Failed to load products.',
            isLoadingProducts: false,
          });
        }
      },

      setSearchQuery: (query) => set({ searchQuery: query }),

      // Toast actions
      addToast: (message, type = 'success') => {
        const id = ++toastCounter;
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }],
        }));
        const timerId = setTimeout(() => {
          toastTimers.delete(id);
          get().removeToast(id);
        }, 3000);
        toastTimers.set(id, timerId);
      },

      removeToast: (id) => {
        const timerId = toastTimers.get(id);
        if (timerId !== undefined) {
          clearTimeout(timerId);
          toastTimers.delete(id);
        }
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== id),
        }));
      },

      // Cart actions
      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),

      addToCart: (product, quantity = 1) => {
        if (get().isCheckingOut) return;
        if (!product || product.id == null) return;
        const parsedQty = Number(quantity);
        if (!Number.isFinite(parsedQty)) return;
        const amount = Math.min(MAX_QUANTITY, Math.max(1, Math.floor(parsedQty)));

        set((state) => {
          const existing = state.cart.find((item) => item.product.id === product.id);
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + amount) }
                  : item
              ),
            };
          }
          return {
            cart: [...state.cart, { product, quantity: amount }],
          };
        });
        get().addToast(`Added "${product.name}" (x${amount}) to cart.`, 'success');
      },

      updateQuantity: (productId, delta) => {
        if (get().isCheckingOut) return;
        const parsedDelta = Number(delta);
        if (!Number.isFinite(parsedDelta)) return;
        const numericDelta = Math.trunc(parsedDelta);
        if (numericDelta === 0) return;

        const targetItem = get().cart.find((item) => item.product.id === productId);
        if (!targetItem) return;

        const nextQuantity = Math.min(MAX_QUANTITY, targetItem.quantity + numericDelta);
        if (nextQuantity <= 0) {
          get().requestRemoveItem(targetItem.product);
          return;
        }

        set((state) => ({
          cart: state.cart.map((item) =>
            item.product.id === productId
              ? { ...item, quantity: nextQuantity }
              : item
          ),
        }));
      },

      setItemQuantity: (productId, quantity) => {
        if (get().isCheckingOut) return;
        if (quantity === '' || quantity === null || quantity === undefined) return;
        const numericQty = Number(quantity);
        if (!Number.isFinite(numericQty)) return;
        const parsed = Math.floor(numericQty);

        const targetItem = get().cart.find((item) => item.product.id === productId);
        if (!targetItem) return;

        if (parsed <= 0) {
          get().requestRemoveItem(targetItem.product);
          return;
        }

        const clamped = Math.min(MAX_QUANTITY, parsed);
        set((state) => ({
          cart: state.cart.map((item) =>
            item.product.id === productId ? { ...item, quantity: clamped } : item
          ),
        }));
      },

      removeFromCart: (productId) => {
        if (get().isCheckingOut) return;
        const target = get().cart.find((item) => item.product.id === productId);
        set((state) => ({
          cart: state.cart.filter((item) => item.product.id !== productId),
        }));
        if (target) {
          get().addToast(`Removed "${target.product.name}" from cart.`, 'info');
        }
      },

      // Confirmation dialog actions
      requestRemoveItem: (product) => {
        if (get().isCheckingOut) return;
        set({
          confirmDialog: {
            type: 'remove',
            productId: product.id,
            title: 'Remove Item',
            message: `Are you sure you want to remove "${product.name}" from your shopping cart?`,
            confirmLabel: 'Remove',
            variant: 'danger',
          },
        });
      },

      requestCheckout: () => {
        if (get().isCheckingOut) return;
        const { cart } = get();
        if (cart.length === 0) {
          get().addToast('Your cart is empty. Add items before checking out.', 'warning');
          return;
        }
        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        );
        set({
          confirmDialog: {
            type: 'checkout',
            title: 'Confirm Checkout',
            message: `Complete your order for ${totalQuantity} item${totalQuantity > 1 ? 's' : ''} totaling $${totalPrice.toLocaleString()}?`,
            confirmLabel: 'Place Order',
            variant: 'primary',
          },
        });
      },

      closeConfirmDialog: () => {
        if (get().isCheckingOut) return;
        set({ confirmDialog: null });
      },

      confirmDialogAction: async () => {
        if (get().isCheckingOut) return;
        const dialog = get().confirmDialog;
        if (!dialog) return;

        if (dialog.type === 'remove') {
          get().removeFromCart(dialog.productId);
          set({ confirmDialog: null });
          return;
        }

        if (dialog.type === 'checkout') {
          const { cart } = get();
          const totalPrice = cart.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0
          );

          set({ isCheckingOut: true });
          try {
            const result = await submitCheckoutApi(cart, totalPrice);
            set({
              cart: [],
              isCheckingOut: false,
              confirmDialog: null,
              isCartOpen: false,
            });
            get().addToast(
              `Order ${result.orderId} confirmed! Thank you for your purchase.`,
              'success'
            );
          } catch (error) {
            set({ isCheckingOut: false });
            get().addToast(error?.message || 'Checkout failed. Please try again.', 'error');
          }
        }
      },
    }),
    {
      name: 'boutique-store-cart',
      partialize: (state) => ({ cart: state.cart }),
    }
  )
);
