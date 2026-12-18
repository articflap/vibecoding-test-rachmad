import { useEffect } from 'react';
import { useShopStore } from './store/useShopStore';
import { Header } from './components/Header/Header';
import { ProductList } from './components/ProductList/ProductList';
import { CartSidebar } from './components/CartSidebar/CartSidebar';
import { ConfirmDialog } from './components/ConfirmDialog/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer/ToastContainer';

export function App() {
  const loadProducts = useShopStore((state) => state.loadProducts);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <>
      <Header />
      <main className="app-container">
        <ProductList />
      </main>
      <CartSidebar />
      <ConfirmDialog />
      <ToastContainer />
    </>
  );
}

export default App;
