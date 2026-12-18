import { useMemo } from 'react';
import { useShopStore } from '../../store/useShopStore';
import { useDebounce } from '../../hooks/useDebounce';
import { ProductCard } from '../ProductCard/ProductCard';
import './ProductList.css';

export function ProductList() {
  const products = useShopStore((state) => state.products);
  const isLoadingProducts = useShopStore((state) => state.isLoadingProducts);
  const productsError = useShopStore((state) => state.productsError);
  const searchQuery = useShopStore((state) => state.searchQuery);
  const loadProducts = useShopStore((state) => state.loadProducts);
  const setSearchQuery = useShopStore((state) => state.setSearchQuery);

  const debouncedQuery = useDebounce(searchQuery, 200);
  const activeQuery = searchQuery === '' ? '' : debouncedQuery;

  const filteredProducts = useMemo(() => {
    const normalized = activeQuery.trim().toLowerCase();
    if (!normalized) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(normalized) ||
        product.category.toLowerCase().includes(normalized) ||
        product.description.toLowerCase().includes(normalized)
    );
  }, [products, activeQuery]);

  if (isLoadingProducts) {
    return (
      <section className="products-status" aria-live="polite">
        <div className="spinner" />
        <p>Loading products...</p>
      </section>
    );
  }

  if (productsError) {
    return (
      <section className="products-status products-error" role="alert">
        <p>{productsError}</p>
        <button type="button" className="retry-btn" onClick={loadProducts}>
          Try Again
        </button>
      </section>
    );
  }

  if (filteredProducts.length === 0) {
    const trimmedQuery = activeQuery.trim();
    return (
      <section className="products-status">
        <p>
          {trimmedQuery
            ? `No products matched “${trimmedQuery}”.`
            : 'No products available.'}
        </p>
        {searchQuery && (
          <button
            type="button"
            className="retry-btn"
            onClick={() => setSearchQuery('')}
          >
            Clear Search
          </button>
        )}
      </section>
    );
  }

  return (
    <section aria-label="Product catalog">
      <div className="catalog-meta">
        <span>
          Showing {filteredProducts.length} of {products.length} products
        </span>
      </div>
      <div className="products-grid">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
