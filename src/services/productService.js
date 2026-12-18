const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Wireless Bluetooth Earbuds',
    category: 'Audio',
    price: 99,
    description: 'Active noise cancellation with 24-hour charging case.',
    icon: 'earbuds',
  },
  {
    id: 2,
    name: 'Smart Watch Pro',
    category: 'Wearables',
    price: 299,
    description: 'AMOLED display with heart rate, GPS, and sleep tracking.',
    icon: 'watch',
  },
  {
    id: 3,
    name: 'Portable Power Bank',
    category: 'Accessories',
    price: 45,
    description: '20,000mAh fast-charging USB-C battery pack.',
    icon: 'powerbank',
  },
  {
    id: 4,
    name: 'Ergonomic Wireless Mouse',
    category: 'Peripherals',
    price: 29,
    description: 'Silent clicks with adjustable DPI and dual-mode wireless.',
    icon: 'mouse',
  },
  {
    id: 5,
    name: 'Mechanical Keyboard',
    category: 'Peripherals',
    price: 129,
    description: 'Hot-swappable tactile switches with compact 75% layout.',
    icon: 'keyboard',
  },
  {
    id: 6,
    name: '4K Studio Webcam',
    category: 'Video',
    price: 75,
    description: 'Auto-focus lens with built-in dual stereo microphones.',
    icon: 'webcam',
  },
  {
    id: 7,
    name: 'High-Speed USB Flash Drive',
    category: 'Storage',
    price: 19,
    description: '128GB USB 3.2 Gen 2 metal drive for rapid file transfers.',
    icon: 'usb',
  },
  {
    id: 8,
    name: 'Desktop Stereo Speaker',
    category: 'Audio',
    price: 55,
    description: 'Compact wooden acoustic drivers with rich bass response.',
    icon: 'speaker',
  },
];

/**
 * Simulates fetching products from an API with network delay.
 * @returns {Promise<Array>}
 */
export async function fetchProductsApi() {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return MOCK_PRODUCTS;
}

/**
 * Simulates submitting a checkout order.
 * @param {Array} items
 * @param {number} totalAmount
 * @returns {Promise<{ orderId: string, totalAmount: number }>}
 */
export async function submitCheckoutApi(items, totalAmount) {
  if (!items || items.length === 0) {
    throw new Error('Your shopping cart is empty.');
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
    totalAmount,
  };
}
