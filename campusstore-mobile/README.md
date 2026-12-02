# CampusStore (campusstore-mobile)

CampusStore is a mobile campus-essentials browsing app built with Expo, Expo Router and TypeScript.
Students can explore stationery, snacks, study gear, bottles and hostel room essentials.
It is a browsing interface only — no checkout, cart or backend.

## Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` / `i` for an Android emulator / iOS simulator.

## Milestones

### Assignment 1 — Static Home shell (tag: `assignment-1`)

- `src/app/index.tsx` is the CampusStore Home screen.
- `SafeAreaView` (from `react-native-safe-area-context`) keeps content clear of the notch/status bar.
- Header shows the app name, tagline "Ready for your next class" and campus location, laid out
  with horizontal rows (`flexDirection: 'row'`).
- Search area uses an uncontrolled `TextInput` with an informative placeholder.
- A `ScrollView` holds the "Shop by Category" title and introductory text (plus an info card and stat row).
- All styles live in `StyleSheet.create`; all text is wrapped in `<Text>`.

### Assignment 2 — Interactive Home + data-driven categories (tag: `assignment-2`)

- Search is now a **controlled** `TextInput`: `searchQuery` lives in `useState` and is bound with
  `value` / `onChangeText`.
- A **Clear** button appears only when the input is non-empty and resets the query.
- When `searchQuery.trim()` is non-empty, a "Searching for: ..." preview is shown (no filtering yet).
- `src/data/categories.ts` exports the `Category` type `{ id, name, image }` and a typed
  `Category[]` with 5 campus categories (Stationery, Snacks & Munchies, Study Gear,
  Bottles & Flasks, Hostel Room Essentials).
- `src/components/CategoryCard.tsx` is a reusable card that receives `category: Category` and an
  `onPress(category)` callback; it renders the image, the name and an accessible `Pressable`. If the
  image fails to load, it shows the category's first letter instead.
- Home renders the grid with `categories.map(...)` using `key={category.id}`, in 2 columns via
  `flexWrap: 'wrap'`.
- Tapping a card shows an `Alert` with that category's name (navigation comes in A3).

### Assignment 3 — Category navigation (tag: `assignment-3`)

- `src/app/_layout.tsx` is the root **Stack**. The tab screens moved into the `(tabs)` group, and
  `src/app/(tabs)/_layout.tsx` reuses the existing native tab navigator (Home + Explore).
- `src/app/category/[id].tsx` is a single **dynamic route** for every category; there are no
  separate screen files per category.
- Home uses `useRouter()` and, on a card tap, calls
  `router.push({ pathname: '/category/[id]', params: { id: category.id } })` (replacing the A2 alert).
- The category screen reads `id` with a typed `useLocalSearchParams<{ id: string }>()` and looks it up
  with `categories.find(item => item.id === id)`.
- It shows the category image, name, ID and a "Products coming next" placeholder. The header title
  is set with `<Stack.Screen options={{ title: category?.name ?? 'Category' }} />`.
- An unknown ID (e.g. `/category/999`) shows "Category not found" with a Back to Home button, without
  crashing. The Stack's back button returns to Home.

Navigation flow:

```text
Root Stack
 ├─ (tabs)            ← native tabs: Home (index) | Explore
 │    └─ Home ── tap category card ──▶ router.push('/category/[id]')
 └─ category/[id]     ← pushed on the Stack, back returns to Home
```

### Assignment 4 — Product data and reusable cards (tag: `assignment-4`)

- `src/data/products.ts` exports the `Product` type
  `{ id, categoryId, name, price, quantity, image }` and a typed `Product[]` with **15 campus
  products**, 3 in each of the 5 categories. Every `categoryId` matches a real `Category.id`.
- `price` is stored as a **number** (e.g. `85`); the `₹` symbol is added only in the UI.
- `src/components/ProductCard.tsx` is a reusable card that receives `product: Product` and
  `onAdd: (product: Product) => void`. It shows the image (with a letter fallback), the name (max
  2 lines), the pack size, the `₹` price and an **ADD** `Pressable`.
- The category screen uses `products.filter(product => product.categoryId === id)` and renders the
  result with `ScrollView` + `map` (`key={product.id}`) in a 2-column grid, plus an item count.
- **ADD** shows a product-specific `Alert` saying the cart is coming soon. There is no cart state,
  counter or storage.
- Unknown category IDs still show "Category not found".

TypeScript models:

```ts
type Category = { id: string; name: string; image: string };
type Product = {
  id: string;
  categoryId: string; // → Category.id
  name: string;
  price: number;
  quantity: string;
  image: string;
};
```
