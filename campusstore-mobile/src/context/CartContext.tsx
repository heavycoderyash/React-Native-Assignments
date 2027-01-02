import { createContext, ReactNode, useContext, useState } from 'react';

import {
  addItem,
  countOf,
  decrementItem,
  getTotals,
  removeItem,
} from '@/context/cart-operations';
import { CartItem } from '@/types/cart';
import { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  totalItems: number; // units, not rows
  totalAmount: number; // rupees
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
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

  const decrementQuantity = (productId: string) => {
    setCartItems((current) => decrementItem(current, productId));
  };

  const removeFromCart = (productId: string) => {
    setCartItems((current) => removeItem(current, productId));
  };

  const clearCart = () => setCartItems([]);

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  // Derived from cartItems, so there is no second state to keep in sync.
  const { totalItems, totalAmount } = getTotals(cartItems);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        totalAmount,
        addToCart,
        decrementQuantity,
        removeFromCart,
        clearCart,
        getProductCount,
      }}>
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
