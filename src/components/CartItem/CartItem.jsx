import { useState, useEffect } from 'react';
import { useShopStore } from '../../store/useShopStore';
import { ProductIcon } from '../ProductIcon/ProductIcon';
import './CartItem.css';

export function CartItem({ item }) {
  const { product, quantity } = item;
  const updateQuantity = useShopStore((state) => state.updateQuantity);
  const setItemQuantity = useShopStore((state) => state.setItemQuantity);
  const requestRemoveItem = useShopStore((state) => state.requestRemoveItem);

  const [inputValue, setInputValue] = useState(String(quantity));
  const [step, setStep] = useState(1);

  useEffect(() => {
    setInputValue(String(quantity));
  }, [quantity]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (/^\d*$/.test(val)) {
      setInputValue(val);
    }
  };

  const commitInputQuantity = () => {
    const parsed = parseInt(inputValue, 10);
    if (Number.isNaN(parsed)) {
      setInputValue(String(quantity));
      return;
    }
    if (parsed <= 0) {
      setInputValue(String(quantity));
      requestRemoveItem(product);
      return;
    }
    const clamped = Math.min(9999, parsed);
    setInputValue(String(clamped));
    if (clamped !== quantity) {
      setItemQuantity(product.id, clamped);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  const subtotal = product.price * quantity;

  return (
    <div className="cart-item">
      <div className="cart-item-thumb">
        <ProductIcon name={product.icon} size={32} />
      </div>

      <div className="cart-item-info">
        <div className="cart-item-top">
          <h3 className="cart-item-name">{product.name}</h3>
          <button
            type="button"
            className="cart-item-remove"
            onClick={() => requestRemoveItem(product)}
            aria-label={`Remove ${product.name} from cart`}
            title="Remove item"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>

        <div className="cart-item-pricing">
          <span className="cart-item-unit">${product.price.toLocaleString()} each</span>
          <span className="cart-item-subtotal">${subtotal.toLocaleString()}</span>
        </div>

        <div className="cart-item-controls">
          <div className="qty-stepper" aria-label={`Quantity controls for ${product.name}`}>
            <button
              type="button"
              className="qty-btn"
              onClick={() => updateQuantity(product.id, -step)}
              aria-label={`Decrease quantity by ${step}`}
            >
              -{step > 1 ? step : ''}
            </button>
            <input
              type="text"
              inputMode="numeric"
              className="qty-input"
              value={inputValue}
              onChange={handleInputChange}
              onBlur={commitInputQuantity}
              onKeyDown={handleKeyDown}
              aria-label={`Quantity for ${product.name}`}
            />
            <button
              type="button"
              className="qty-btn"
              onClick={() => updateQuantity(product.id, step)}
              aria-label={`Increase quantity by ${step}`}
            >
              +{step > 1 ? step : ''}
            </button>
          </div>

          <div className="qty-multipliers" role="group" aria-label="Step multiplier">
            {[1, 5, 10].map((mult) => (
              <button
                key={mult}
                type="button"
                className={`mult-btn ${step === mult ? 'active' : ''}`}
                onClick={() => setStep(mult)}
                title={`Update by multiples of ${mult}`}
              >
                ×{mult}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
