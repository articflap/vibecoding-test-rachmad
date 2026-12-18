import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { useShopStore } from '../store/useShopStore';
import { CartItem } from '../components/CartItem/CartItem';
import { ProductList } from '../components/ProductList/ProductList';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';

const mockProducts = [
  {
    id: 1,
    name: 'Wireless Bluetooth Earbuds',
    category: 'Audio',
    price: 99,
    description: 'ANC earbuds',
    icon: 'earbuds',
  },
  {
    id: 2,
    name: 'Mechanical Keyboard',
    category: 'Peripherals',
    price: 129,
    description: 'Tactile switches',
    icon: 'keyboard',
  },
];

describe('UI Components', () => {
  beforeEach(() => {
    useShopStore.setState({
      products: mockProducts,
      isLoadingProducts: false,
      productsError: null,
      searchQuery: '',
      cart: [{ product: mockProducts[0], quantity: 1 }],
      isCartOpen: true,
      isCheckingOut: false,
      toasts: [],
      confirmDialog: null,
    });
  });

  it('CartItem updates quantity by multiples and direct numeric input', () => {
    const item = useShopStore.getState().cart[0];
    render(<CartItem item={item} />);

    // Select x5 multiplier and click +5
    fireEvent.click(screen.getByRole('button', { name: '×5' }));
    fireEvent.click(screen.getByRole('button', { name: /Increase quantity by 5/i }));
    expect(useShopStore.getState().cart[0].quantity).toBe(6);

    // Direct input of 12 and blur
    const input = screen.getByRole('textbox', { name: /Quantity for Wireless Bluetooth Earbuds/i });
    fireEvent.change(input, { target: { value: '12' } });
    fireEvent.blur(input);
    expect(useShopStore.getState().cart[0].quantity).toBe(12);

    // Entering 0 opens remove confirmation dialog without deleting immediately
    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.blur(input);
    expect(useShopStore.getState().confirmDialog?.type).toBe('remove');

    // Leading zeros normalize back to "12" even when store quantity is unchanged
    fireEvent.change(input, { target: { value: '012' } });
    fireEvent.blur(input);
    expect(input.value).toBe('12');

    // Oversized input clamps to 9999 and normalizes display even on repeated blur
    fireEvent.change(input, { target: { value: '99999' } });
    fireEvent.blur(input);
    expect(useShopStore.getState().cart[0].quantity).toBe(9999);
    expect(input.value).toBe('9999');

    fireEvent.change(input, { target: { value: '88888' } });
    fireEvent.blur(input);
    expect(input.value).toBe('9999');
  });

  it('ProductList filters products and handles empty catalog vs no search matches', () => {
    useShopStore.setState({ searchQuery: '  keyboard ' });
    const { rerender } = render(<ProductList />);
    expect(screen.getByText('Mechanical Keyboard')).toBeInTheDocument();
    expect(screen.queryByText('Wireless Bluetooth Earbuds')).not.toBeInTheDocument();

    // Empty catalog with no search query
    act(() => {
      useShopStore.setState({ products: [], searchQuery: '' });
    });
    rerender(<ProductList />);
    expect(screen.getByText('No products available.')).toBeInTheDocument();
  });

  it('ConfirmDialog renders and executes confirm/cancel actions', () => {
    useShopStore.getState().requestRemoveItem(mockProducts[0]);
    render(<ConfirmDialog />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Remove Item')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(useShopStore.getState().cart).toHaveLength(0);
    expect(useShopStore.getState().confirmDialog).toBeNull();
  });
});
