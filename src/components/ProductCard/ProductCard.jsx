import { useShopStore } from '../../store/useShopStore';
import { ProductIcon } from '../ProductIcon/ProductIcon';
import './ProductCard.css';

export function ProductCard({ product }) {
  const addToCart = useShopStore((state) => state.addToCart);

  return (
    <article className="product-card">
      <div className="product-media">
        <span className="product-category">{product.category}</span>
        <div className="product-icon-wrap">
          <ProductIcon name={product.icon} size={56} />
        </div>
      </div>

      <div className="product-body">
        <h2 className="product-title">{product.name}</h2>
        <p className="product-desc">{product.description}</p>
        <div className="product-footer">
          <span className="product-price">${product.price.toLocaleString()}</span>
          <button
            type="button"
            className="add-cart-btn"
            onClick={() => addToCart(product, 1)}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
