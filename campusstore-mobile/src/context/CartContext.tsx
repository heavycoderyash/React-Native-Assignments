import { createContext, ReactNode, useContext, useState } from 'react';

import { addItem, countOf } from '@/context/cart-operations';
import { CartItem } from '@/types/cart';
import { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

// Mounted once, above the root Stack, so every screen shares the same basket.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional updates always start from the latest basket, so fast taps are not lost.
  const addToCart = (product: Product) => {
    setCartItems((current) => addItem(current, product));
  };

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, getProductCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error('useCart must be used inside <CartProvider>.');
  }
  return cart;
}
