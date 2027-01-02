import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Pure functions: each returns a new array and never changes the one it receives.
// Products are matched by id, because two products can share a display name.

export function addItem(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (!existing) {
    return [...items, { product, count: 1 }];
  }
  return items.map((item) =>
    item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
  );
}

export function countOf(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}
