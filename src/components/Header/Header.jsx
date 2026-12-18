import { useShopStore } from '../../store/useShopStore';
import { SearchBar } from '../SearchBar/SearchBar';
import './Header.css';

export function Header() {
  const cart = useShopStore((state) => state.cart);
  const toggleCart = useShopStore((state) => state.toggleCart);

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-brand">
          <h1 className="header-title">Boutique Store</h1>
          <span className="header-subtitle">Curated Tech Essentials</span>
        </div>

        <div className="header-actions">
          <SearchBar />
          <button
            type="button"
            className="cart-trigger"
            onClick={toggleCart}
            aria-label={`Open shopping cart, ${totalQuantity} items`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span className="cart-trigger-label">Cart</span>
            <span className="cart-badge" data-testid="cart-badge">
              {totalQuantity}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
