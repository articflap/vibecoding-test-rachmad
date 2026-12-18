import { useShopStore } from '../../store/useShopStore';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { CartItem } from '../CartItem/CartItem';
import './CartSidebar.css';

export function CartSidebar() {
  const cart = useShopStore((state) => state.cart);
  const isCartOpen = useShopStore((state) => state.isCartOpen);
  const isCheckingOut = useShopStore((state) => state.isCheckingOut);
  const hasConfirmDialog = useShopStore((state) => Boolean(state.confirmDialog));
  const closeCart = useShopStore((state) => state.closeCart);
  const requestCheckout = useShopStore((state) => state.requestCheckout);

  useEscapeKey(isCartOpen && !hasConfirmDialog, closeCart);

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <>
      {isCartOpen && (
        <div
          className="cart-backdrop"
          onClick={closeCart}
          aria-hidden="true"
        />
      )}

      <aside
        className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}
        aria-label="Shopping cart"
        aria-hidden={!isCartOpen}
      >
        <div className="cart-sidebar-header">
          <div>
            <h2 className="cart-sidebar-title">Shopping Cart</h2>
            <p className="cart-sidebar-count">
              {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'} total
            </p>
          </div>
          <button
            type="button"
            className="cart-close-btn"
            onClick={closeCart}
            aria-label="Close shopping cart"
          >
            ×
          </button>
        </div>

        <div className="cart-sidebar-body">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <p>Your shopping cart is empty.</p>
              <span>Add some products to get started.</span>
            </div>
          ) : (
            cart.map((item) => (
              <CartItem key={item.product.id} item={item} />
            ))
          )}
        </div>

        <div className="cart-sidebar-footer">
          <div className="cart-summary-row">
            <span>Total Quantity</span>
            <strong>{totalQuantity}</strong>
          </div>
          <div className="cart-summary-row total">
            <span>Total Price</span>
            <strong data-testid="cart-total-price">${totalPrice.toLocaleString()}</strong>
          </div>
          <button
            type="button"
            className="checkout-btn"
            onClick={requestCheckout}
            disabled={cart.length === 0 || isCheckingOut}
          >
            {isCheckingOut ? 'Processing...' : 'Checkout'}
          </button>
        </div>
      </aside>
    </>
  );
}
