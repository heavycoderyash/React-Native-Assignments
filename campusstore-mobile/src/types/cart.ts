import type { Product } from '@/types/product';

// One basket row. `count` is how many units the student selected.
// `product.quantity` is different: it is the pack size, e.g. "500 ml".
export type CartItem = {
  product: Product;
  count: number;
};
