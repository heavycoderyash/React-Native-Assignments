export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // refers to Category.id
  quantity: string; // pack size shown to the student, e.g. "Pack of 5"
  price: number; // in rupees; the ₹ symbol is added in the UI
};

// A product as the database returns it. Numeric columns can arrive as a number or a string.
export type ProductRow = {
  id: number;
  name: string;
  image: string;
  category_id: number;
  quantity: string;
  price: number | string;
};

export function toProduct(row: ProductRow): Product {
  return {
    id: String(row.id),
    name: row.name,
    image: row.image,
    category_id: String(row.category_id),
    quantity: row.quantity,
    price: Number(row.price),
  };
}
