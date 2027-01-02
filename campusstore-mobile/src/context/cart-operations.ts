import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure functions: each returns a new array and never changes the one it receives.
// Products are matched by id, because two products can share a display name.

export function addItem(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (!existing) {
    return [...items, { product, count: 1 }];
  }
  // Keep the newest product details: its price may have changed since the first add.
  return items.map((item) =>
    item.product.id === product.id ? { product, count: item.count + 1 } : item,
  );
}

export function countOf(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}

// Reduces by one. A row that reaches zero is removed, and an unknown id changes nothing.
export function decrementItem(items: CartItem[], productId: string): CartItem[] {
  return items
    .map((item) => (item.product.id === productId ? { ...item, count: item.count - 1 } : item))
    .filter((item) => item.count > 0);
}

// Totals are calculated from the rows every time, so they can never be out of date.
export function getTotals(items: CartItem[]) {
  return {
    totalItems: items.reduce((sum, item) => sum + item.count, 0),
    totalAmount: items.reduce((sum, item) => sum + item.product.price * item.count, 0),
  };
}

// Removes the whole row, whatever its count.
export function removeItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}
