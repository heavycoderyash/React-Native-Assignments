export type Category = {
  id: string;
  name: string;
  image: string;
};

// A category as the database returns it: the generated id is a number.
export type CategoryRow = {
  id: number;
  name: string;
  image: string;
};

// Route params are always strings, so ids are converted once, when data arrives.
export function toCategory(row: CategoryRow): Category {
  return { id: String(row.id), name: row.name, image: row.image };
}
