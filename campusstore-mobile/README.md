# CampusStore (campusstore-mobile)

CampusStore is a mobile campus-essentials browsing app built with Expo, Expo Router and TypeScript.
Students can explore stationery, snacks, study gear, bottles and hostel room essentials.
All categories and products come live from Supabase, so the shop can update the catalogue without an
app release. Anyone can browse and fill a cart without an account. Students can also sign up, sign in and
see their profile. There is no checkout, order or payment.

## Setup

1. Create your own Supabase project.
2. In its SQL Editor, run these files from `database/` in order: `schema.sql` (once), `schema_tests.sql`,
   `seed.sql`, `permissions.sql`. Use `queries.sql` for the exercises.
3. In the project's Data API settings, make sure the API is on and `category` and `products` are exposed.
4. In the Supabase Auth settings, keep the Email provider on. For a classroom development project only, turn
   off "Confirm email" so that signup gives a session immediately.
5. Create `.env` and fill in the project URL and **publishable** key:

```bash
npm install
cp .env.example .env
npx expo start --clear
```

| Variable | Value |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_KEY` | the publishable key, never a secret/service-role key |

Scan the QR code with Expo Go, or press `a` / `i` for an Android emulator / iOS simulator.

## Architecture

```text
RootLayout
 └─ CartProvider ─────────── basket (React state)
     ├─ AuthLifecycle ────── token refresh; empties the basket when a session ends or the user changes
     └─ Stack
         ├─ Home, category/[id] ──▶ Data API ─▶ grants ─▶ RLS ─▶ PostgreSQL
         ├─ cart ─────────────────▶ basket only, no network
         └─ signup, profile ──────▶ Supabase Auth ─▶ session saved by the SDK
```

Everything that talks to Supabase uses the one client in `utils/supabase.ts` with the publishable key.

**Schema:** one `category` has many `products` (`products.category_id → category.id`, delete restricted).

**Security**

- Guests use the `anon` role and signed-in students use `authenticated`. Both have `SELECT` only on the two
  catalogue tables, and RLS policies allow reading them. Inserts, updates and deletes are denied.
- Route guards and `user_metadata` are for the interface. They never decide what data a user may access.
- `.env`, passwords, tokens and secret keys are never committed.

## Authentication flow

```text
          Account button
               ▼
  ┌──────▶ /profile ── no session ──▶ /signup ── valid form ──▶ Supabase Auth
  │            │                         ▲                          │
  │      session confirmed               │              ┌───────────┼───────────────┐
  │      by the server                   │           session    no session        error
  │            ▼                         │              │           │               │
  │      profile details ── Log Out ─────┘              │     "confirm your    message, stay
  │                      (basket emptied)               │      email" message   on the form
  └─────────────────────────────────────────────────────┘
```

## Cart

```text
RootLayout
 └─ CartProvider            one basket: useState<CartItem[]>
     └─ Stack
         ├─ Home ───────── FloatingCartBar
         ├─ category/[id] ─ ProductCard (ADD / − count +), FloatingCartBar
         └─ cart ───────── CartRow list, total, Clear Cart
```

**State shape:** `cartItems: { product: Product; count: number }[]`. This is the only cart state.

- At most one row per `product.id`, and every `count` is 1 or more.
- `product.quantity` is the **pack size** text from the database ("Pack of 5"). `count` is the **number of
  packs selected**. Three of "Pack of 5" has `count: 3`; `quantity` stays "Pack of 5".

| Action | What it does |
|---|---|
| `addToCart(product)` | New row with count 1, or count + 1 on the existing row with the latest product details |
| `decrementQuantity(id)` | Count − 1; the row is removed at zero; unknown ID changes nothing |
| `removeFromCart(id)` | Removes the whole row; unknown ID changes nothing |
| `clearCart()` | Empties the basket |
| `getProductCount(id)` | Count for that product, or 0 |

**Derived, never stored:** `totalItems` = sum of counts, `totalAmount` = sum of price × count.

**Why it resets:** the basket lives in React state, which is memory only. Navigation keeps it because the
provider stays mounted; closing or reloading the app destroys it. It is also emptied on logout and when a different student signs in. Nothing is written to the phone or to
Supabase.

**Limitation:** a row keeps the product details from its last add. If a price changes in Supabase, the cart
shows the new one after the product is added again from its reloaded category.

## Screenshots

| Home(1) | Home(2) | Category (FlatList) | Empty category | Category not found |
|---|---|---|---|---|
| ![Home](screenshots/1a.jpeg) | ![Home](screenshots/1b.jpeg) | ![Category](screenshots/2.jpeg) | ![Empty](screenshots/3.jpeg) | ![Not found](screenshots/4.jpeg) |

These screenshots are from the A5 local catalogue.

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
 ├─ (tabs)  ─ native tabs (src/app/(tabs)/_layout.tsx)
 │    ├─ Home    (index.tsx)   search + category grid
 │    │     └─ tap category ─▶ router.navigate({ pathname: '/category/[id]', params: { id } })
 │    └─ Explore (explore.tsx)
 ├─ cart  (src/app/cart.tsx)  opened from FloatingCartBar
 │     ├─ has rows → cart list, total, Clear Cart
 │     └─ empty    → "Your cart is empty" + Start Shopping (Home)
 ├─ profile  (src/app/profile.tsx)  opened from the Account button
 │     ├─ confirmed session → details, Continue Shopping, Log Out
 │     ├─ no session        → replaced by signup
 │     └─ offline / expired → Retry / Sign In
 ├─ signup  (src/app/signup.tsx)  signup and sign-in modes; replaced by profile on success
 └─ category/[id]  (src/app/category/[id].tsx)
       ├─ waiting for Supabase    → loading indicator
       ├─ request or setup error  → "Couldn't load this category" + Back to Home
       ├─ valid id, has products  → 2-column FlatList of ProductCards
       ├─ valid id, no products   → ListEmptyComponent ("No products here yet")
       └─ unknown id              → "Category not found" view + Back to Home
       (header back button returns to Home)
```

## Folder tree

```text
database/
  schema.sql             tables, constraints, RLS on
  schema_tests.sql       controlled constraint tests
  seed.sql               6 categories, 18 products
  queries.sql            SQL exercises
  permissions.sql        grants and RLS policies
postman/
  CampusStore.postman_collection.json
utils/
  supabase.ts            shared client + configuration check
  format.ts              rupee formatting
  auth-form.ts           signup and sign-in validation rules
  auth-errors.ts         friendly messages for auth failures
  profile.ts             profile details, initials, join date
tests/                   unit tests for the cart, form, errors and profile (npm test)
src/
  app/
    _layout.tsx          root Stack
    (tabs)/
      _layout.tsx        native tabs (Home, Explore)
      index.tsx          Home: header, search preview, live category grid
      explore.tsx        Explore tab
    category/
      [id].tsx           live category screen (FlatList)
    cart.tsx             cart screen
    signup.tsx           signup and sign-in form
    profile.tsx          protected profile and logout
  components/
    CategoryCard.tsx     reusable category card (onPress callback)
    ProductCard.tsx      reusable product card (ADD or quantity)
    QuantityControl.tsx  minus, count, plus
    FloatingCartBar.tsx  item count, total, View Cart
    CartRow.tsx          one row of the cart screen
    FormField.tsx        labelled input with its error
    AuthLifecycle.tsx    token refresh and basket cleanup
  context/
    CartContext.tsx      CartProvider + useCart
    cart-operations.ts   pure basket rules and totals
  types/
    cart.ts              CartItem type
    category.ts          Category type + toCategory
    product.ts           Product type + toProduct
.env.example             blank placeholders
```

## TypeScript models

```ts
// src/types/category.ts
export type Category = {
  id: string;
  name: string;
  image: string;
};

// src/types/product.ts
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // → Category.id
  quantity: string;    // pack size, e.g. "Pack of 5"
  price: number;       // ₹ added in the UI
};
```

## Test scenarios

| # | Scenario | Steps | Expected result |
|---|---|---|---|
| 1 | App launch | Open the app | Home shows header, search, category grid; no crash |
| 2 | Controlled search | Type `notebook` | Clear button + "Searching for: notebook" appear |
| 3 | Clear search | Tap **Clear** | Input empties; Clear and preview disappear |
| 4 | Whitespace only | Type spaces | Clear appears, preview does not (query is trimmed) |
| 5 | Category routing | Tap each of the 6 cards | Correct header title and products for each |
| 6 | Filtering | Open Stationery, then Snacks | Each shows only its own products |
| 7 | Two-column grid | Open any stocked category | 2 cards per row, title + item count in header |
| 8 | ADD | Tap ADD on a product | The product joins the shared cart |
| 9 | Valid empty category | Open **Lab & Workshop Gear** | "No products here yet" (empty state) |
| 10 | Invalid category | Open `/category/999` | "Category not found" view (different from #9) |
| 11 | Back navigation | Press header back / Back to Home | Returns to Home with tabs visible |
| 12 | Tabs | Switch Home ↔ Explore | Both tabs work |
| 13 | Image fallback | Turn off network, open a category | Cards show a letter instead of a broken image |
| 14 | Live update | Change a product's name, price or image in Supabase, reopen its category | New values appear |
| 15 | New product | Insert a product in Table Editor, reopen its category | It appears and the count goes up |
| 16 | Odd count | Open Stationery (5 products) | Last card keeps its width; header says 5, not 6 |
| 17 | Request failure | Turn off the network, open a category | "Couldn't load this category", not the empty message |
| 18 | Missing setup | Blank a value in `.env`, restart Expo | Readable setup message, no crash |
| 19 | Non-numeric ID | Open `/category/abc` | "Category not found" |
| 20 | Guest write | Postman request 5 | 401/403 with code `42501`; price unchanged |

To open an invalid ID in Expo Go: `exp://<your-ip>:8081/--/category/999`.

## Milestones

### Assignment 1 — Static Home shell (tag: `assignment-1`)

- `src/app/index.tsx` (now `src/app/(tabs)/index.tsx`) is the CampusStore Home screen.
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

### Assignment 5 — Complete browsing experience (tag: `assignment-5`)

- The category screen's `ScrollView` + `map` is replaced by a **FlatList**:
  `data={categoryProducts}`, `renderItem={({ item }) => <ProductCard product={item} onAdd={handleAdd} />}`,
  `keyExtractor={(item) => item.id}`, `numColumns={2}`.
- `columnWrapperStyle` (`justifyContent: 'space-between'`) keeps two equal cards per row.
- `ListHeaderComponent` shows the category banner, title and item count.
- `ListEmptyComponent` explains that a **valid** category has no products yet. The new
  "Lab & Workshop Gear" category (id `6`) has no products, so it demonstrates this state.
- An unknown ID still shows the separate red "Category not found" view, so empty and invalid look
  different.
- ADD still only shows the product-specific alert; there is no cart.
- README now documents the navigation flow, folder tree, TypeScript models, test scenarios and
  screenshots.

### Assignment 6 — CampusStore database (tag: `assignment-6`)

- `database/schema.sql` creates `public.category` and `public.products` in Supabase (PostgreSQL).
- **One-to-many:** one category has many products, and each product belongs to exactly one category
  through `products.category_id → category.id`.

```text
category                          products
--------                          --------
id  (PK, generated) ───────1:N──▶ category_id (FK, required)
name (unique)                     id (PK, generated)
image                             name, image, quantity (text)
created_at                        price numeric(10,2), >= 0
                                  created_at
```

- The foreign key uses `on delete restrict`, so a category that still has products cannot be deleted
  and no product can be orphaned.
- `price` is numeric so it can be compared, sorted and checked. `quantity` is text because it
  describes a pack ("Pack of 5", "750 ml"); it is not a stock count.
- RLS is enabled on both tables with no policies yet, so API clients cannot access any rows.
- `database/schema_tests.sql` checks the generated ID, null, duplicate, negative price, invalid
  category and delete rules, then removes its own test rows. Every row should say `PASS`.
- The app is unchanged and still uses its local arrays.

### Assignment 7 — Seed data and SQL queries (tag: `assignment-7`)

- `database/seed.sql` inserts 6 categories and 18 products in one batch. Category IDs are resolved by
  joining on the category name, so no ID is assumed.
- Running the seed twice adds nothing: `on conflict ... do nothing` skips existing rows.
- Images from `placehold.co` say "(temporary)" and stand in until a real photo is available.
- **Manual insertion:** one more product is added by hand in Table Editor → `products` → Insert row.
  It is deliberately not in `seed.sql`:

| Column | Value |
|---|---|
| name | `Foldable Laundry Bag` |
| quantity | `1 unit` |
| price | `249` |
| category_id | the ID of Hostel Room Essentials |
| image | `https://placehold.co/300x300/DBEAFE/1E3A8A/png?text=Laundry+Bag%5Cn(temporary)` |

- `database/queries.sql` contains the exercises. Expected results with all 19 products:

| Query | Result |
|---|---|
| All categories / all products | 6 / 19 rows |
| Products in Stationery | 5 rows |
| Name contains `NOTE` (any case) | Spiral Ruled Notebook, Sticky Notes Cube |
| Price below ₹100 | 9 rows, ₹20 to ₹99 |
| Sorted by price | starts at Packaged Drinking Water ₹20, ends at Headphones ₹1299 |
| Products joined to category names | 19 rows |
| Targeted image update | 1 row: Colour Pencils Set |

| Category | Products |
|---|---:|
| Stationery | 5 (odd) |
| Snacks & Munchies | 4 |
| Study Gear | 3 (odd) |
| Bottles & Flasks | 3 (odd) |
| Hostel Room Essentials | 4 |
| Lab & Workshop Gear | 0 (empty on purpose) |

### Assignment 8 — Read-only Data API (tag: `assignment-8`)

Access to a row passes through three separate checks:

| Layer | Question it answers | CampusStore setting |
|---|---|---|
| Table exposure | Can the Data API see this table at all? | `public` schema, `category` and `products` only |
| Grant (privilege) | Which operations may this role attempt? | `anon` and `authenticated`: `SELECT` only |
| RLS policy | Which rows may that operation touch? | `SELECT` policy with `using (true)`: the catalogue is public |

- `database/permissions.sql` removes every privilege from both client roles, grants back `SELECT`, creates
  one `SELECT` policy per table, then prints the actual policies and privileges to verify them.
- **Keys:** the publishable key only identifies the project and maps to the `anon` role, so it can ship
  in the app; grants and RLS decide what it can do. The secret/service-role key bypasses RLS and the
  database password gives direct database access. Anything inside a mobile bundle can be extracted, so
  neither may ever be in the client.
- A query that works in the SQL Editor does not prove API access, because the editor runs as a
  privileged role. That is why the API is tested separately with the guest key.

**Postman:** import `postman/CampusStore.postman_collection.json`, set the *current value* of `base_url`
(`https://<project-ref>.supabase.co`) and `publishable_key`, then run the requests in order.

| # | Request | Expected |
|---|---|---|
| 1 | GET all categories | 200, 6 rows |
| 2 | GET all products | 200, 19 rows |
| 3 | GET products where `category_id=eq.<Stationery id>` | 200, 5 rows, all from that category |
| 4 | GET products where `price=lt.100`, `order=price.asc` | 200, 9 rows, cheapest first |
| 5 | PATCH a product with its own price (no-op) | 401/403, code `42501` |
| 6 | GET the same product | 200, price unchanged |

Requests 7–10 (added in A20) repeat the checks as a signed-in student. Set `test_email` and `test_password`
to a disposable account as *current values*, and redact the tokens in request 7 before sharing a screenshot.

| # | Request | Expected |
|---|---|---|
| 7 | Sign in | 200 |
| 8 | GET products while signed in | 200, all products |
| 9 | PATCH a product while signed in (no-op) | 401/403, code `42501` |
| 10 | Sign out | 204 |

### Assignment 9 — Live categories (tag: `assignment-9`)

- `utils/supabase.ts` creates one shared client from `EXPO_PUBLIC_SUPABASE_URL` and
  `EXPO_PUBLIC_SUPABASE_KEY`. If either is missing or invalid, it exports a readable
  `supabaseConfigError` and Home displays it instead of crashing.
- `.env` is ignored by Git; `.env.example` holds the blank placeholders. Expo reads `.env` at startup, so
  restart it after a change.
- `Category` moved to `src/types/category.ts`. `toCategory` converts the numeric database ID to a string,
  because route params are always strings.
- Home fetches `id, name, image` in a `useEffect` with an empty dependency array (once per mount). The
  cleanup sets `isActive = false`, so a late response cannot update an unmounted screen.
- Home has separate loading, error and empty states and never falls back to local arrays.
- **Limitation at this milestone:** the category screen still uses the A5 local arrays. Their IDs (1–6)
  match a fresh seed; if your database IDs differ, align `src/data/` with them. A10 removes this.

| Scenario | How to check | Expected |
|---|---|---|
| Live data | Rename a category in Table Editor, reload the app | Home shows the new name |
| Missing configuration | Blank a value in `.env`, restart Expo | Readable setup message |
| Failed request | Turn off the network, reload | "Couldn't load categories" |
| Empty catalogue | Temporarily use `.eq('id', -1)` in the Home query | "No categories yet" |

### Assignment 10 — Live product catalogue (tag: `assignment-10`)

- `src/app/category/[id].tsx` asks Supabase for only the rows it needs: `.eq('id', id).maybeSingle()` for the
  category and `.eq('category_id', id)` for its products. `Promise.all` runs both at the same time.
- The effect depends on `[id]`, so a new route ID fetches again. Old data is cleared first, and the cleanup
  flag discards a slow response that belongs to the previous ID.
- `loading`, `error`, `notFound` and `ready` are separate states. An empty category is `ready` with zero products.
- `toProduct` converts IDs to strings and `price` to a number. `categoryId` is now `category_id` everywhere.
- **Odd counts:** when the product count is odd, one invisible layout cell is added to the grid data so the
  last card keeps its width. It is not a product and the header count ignores it.
- `src/data/` is deleted. There are no local fallbacks.
- ADD still shows only the product-specific alert.
- `tsc --noEmit` passes, including a fix for an older type error in the web tab bar.

**Known limitations:** images load from Unsplash and placehold.co, so they need internet access and can
break if the host removes them; cards then show the first letter of the name. Screens fetch when they
open, so a change made in Supabase appears after reopening the screen, not instantly.

### Assignment 11 — Shared cart foundation (tag: `assignment-11`)

- `src/types/cart.ts` defines `CartItem = { product, count }`. `count` is the number of units selected;
  `product.quantity` is the pack size ("500 ml") and never changes.
- `src/context/CartContext.tsx` holds the basket. `CartProvider` wraps the root Stack once, so the basket
  belongs to the whole app. A provider inside the category screen would reset on every visit.
- `useCart()` is the only way screens reach the basket; it throws a clear error outside the provider.
- `src/context/cart-operations.ts` holds the basket rules as pure functions. They match by `product.id` and
  return new arrays. The provider calls them through functional `setCartItems` updates.
- ADD on a product card now really adds the product. The category header shows a temporary cart test line.
- `npm test` runs the basket rules with Node's built-in test runner (Node 22.18 or newer).

### Assignment 12 — Quantity selector (tag: `assignment-12`)

- A product card shows **ADD** when its cart count is zero, otherwise `−  count  +` (`QuantityControl`).
- The count comes straight from `getProductCount(product.id)`. The card keeps no count of its own, so it
  cannot disagree with the basket.
- `decrementQuantity` reduces a row by one and filters it out at zero. An unknown ID changes nothing.
- Every basket change is a functional update, so five fast taps on plus after ADD give 6.
- Buttons are 40 px high with labels such as "Increase Pocket Calculator". The price sits above them, so
  the card also fits on a 320 px wide phone.

### Assignment 13 — Floating cart summary (tag: `assignment-13`)

- `totalItems` (sum of counts) and `totalAmount` (sum of price × count) are derived with `reduce` from
  `cartItems` on every render. They are never stored, so they cannot fall out of step with the rows.
- Two units of one product are 2 items but 1 row.
- `FloatingCartBar` appears on Home and category screens, hides when the basket is empty, and opens `/cart`.
- The bar sits after the scrolling list instead of on top of it, so the last product stays reachable. On
  iOS, Home adds the tab bar's inset below it; Android already ends the screen above the tab bar.
- `utils/format.ts` formats every price with two decimals.

### Assignment 14 — Cart screen (tag: `assignment-14`)

- `/cart` is a FlatList of `CartRow`s keyed by product ID: image, name, pack size, unit price, count and
  line total. Plus and minus reuse the same context actions as the product cards.
- `removeFromCart(productId)` drops one whole row and `clearCart()` empties the basket. Clear Cart asks for
  confirmation in the footer first; Cancel changes nothing.
- The footer shows the same derived `totalItems` and `totalAmount` as the floating bar.
- When the last product goes, the footer disappears and "Your cart is empty" appears with Start Shopping,
  which returns to Home. There is no checkout button.

### Assignment 15 — Hardened shopping flow (tag: `assignment-15`)

Two reproducible bugs were found and fixed:

| Bug | How to reproduce (A14) | Cause and fix |
|---|---|---|
| Cart total disagreed with the product card | Add Masala Chips at ₹40, change its price to ₹45 in Supabase, reopen the category, tap plus. Card: ₹45. Cart: 2 items, ₹80 | The row kept the first product copy. `addItem` now stores the latest one: ₹90. Covered by a unit test |
| Double tap opened a category twice | Tap a category twice quickly, then Back. The same category is still open | Home used `router.push`. It now uses `router.navigate`, which ignores a route that is already open |

**Regression matrix.** The browser column was run in Chrome with a local test API holding the seed data.
Repeat each case on a phone with your Supabase project for the demo.

| # | Case | Expected | Browser | Phone |
|---|---|---|---|---|
| 1 | Add from two categories, three products | Cards, bar, cart rows and cart total agree | Pass | |
| 2 | Five fast taps on plus after ADD | Count is 6 | Pass | |
| 3 | Minus at count 1 | Card returns to ADD, row and bar disappear | Pass | |
| 4 | Remove one row | Other rows and their total are unchanged | Pass | |
| 5 | Clear Cart, then Cancel | No change | Pass | |
| 6 | Clear Cart, then confirm | Empty cart, no bar, cards show ADD | Pass | |
| 7 | Add again after clearing | Starts from 1 | Pass | |
| 8 | Back from cart | Basket preserved | Pass | |
| 9 | Double tap a category or View Cart | One screen opens | Pass | |
| 10 | Price changed in Supabase, then add again | Card and cart use the new price | Pass | |
| 11 | Empty category with items in the cart | "No products here yet" and the bar | Pass | |
| 12 | Unknown category | "Category not found" | Pass | |
| 13 | Failed request | "Couldn't load this category", no mock products | Pass | |
| 14 | Odd and even product counts | Equal card widths, last card reachable above the bar | Pass | |
| 15 | Reload the app | Cart is empty; catalogue unchanged | Pass | |
| 16 | `npm test` and `npx tsc --noEmit` | No failures | Pass | n/a |

**Accessibility:** every cart button has a role and a label that names its product, count changes are
announced, and quantity buttons are 40 px. Lists are keyed by product ID.

### Assignment 16 — Signup and sign-in form (tag: `assignment-16`)

- `src/app/signup.tsx` is one screen with two modes. Signup asks for full name, email, password and
  confirmation; sign-in asks only for email and password. The Account button on Home opens it.
- All inputs are controlled. Passwords are masked, and the email field uses the email keyboard without
  auto-capitalization.
- `utils/auth-form.ts` holds the validation rules as a pure function with unit tests:

| Field | Signup | Sign-in |
|---|---|---|
| Full name | required after trimming | not shown |
| Email | required after trimming, `name@site.tld` shape | same |
| Password | at least 8 characters, never trimmed | required |
| Confirm password | must match exactly | not shown |

- Switching modes clears both passwords and all errors. Each error appears under its own field and is
  announced to screen readers.
- `KeyboardAvoidingView` and a `ScrollView` keep the submit button reachable while the keyboard is open.
- A valid form only shows a local message here. Validation is not authentication.

### Assignment 17 — Supabase Auth (tag: `assignment-17`)

- Signup calls `supabase.auth.signUp` with the name in `options.data.full_name`; sign-in calls
  `signInWithPassword`. Passwords go only to Supabase Auth, never to our tables, logs or storage.
- **User is not session.** `data.user` says an account exists. `data.session` holds the tokens that prove
  somebody signed in. Only a session opens `/profile`; otherwise the form explains that the email must be
  confirmed first.
- While a request is pending, the inputs are locked, the button shows progress, and a ref blocks repeated taps
  straight away. If the student goes back before the reply, they are not pulled to another screen.
- `utils/auth-errors.ts` turns error codes into short messages and never shows raw server text.
- Passwords are cleared after a successful reply.
- **Classroom setup:** in a separate development project, turn off "Confirm email" for the Email provider
  in the Supabase Auth settings to get a session immediately. Keep it on in any real project.

### Assignment 18 — Protected profile (tag: `assignment-18`)

- The Account button opens `/profile`, which checks the account every time it comes into focus:

```text
getSession ─ no session ──────────▶ replace with /signup
    │
    session
    ▼
getUser (server check) ─ ok ──────▶ show name, email, initials, join date
    ├─ server not reachable ──────▶ "Couldn't load your profile" + Retry
    └─ session rejected ──────────▶ "Please sign in again" + Sign In
```

- `getSession` only reads what is saved on the device; `getUser` asks the server whether it is still valid.
- Nothing private is rendered while checking. Only the `ready` state holds profile details, so an earlier
  user's data cannot remain after a failure.
- Details come from the confirmed user, never from the signup form. A missing name or date has a fallback.
- `user_metadata` is for display only, because users can edit it. The route guard is a convenience for the
  student; grants and RLS are what protect data.

### Assignment 19 — Session persistence and logout (tag: `assignment-19`)

- On phones, the Supabase client saves the session in AsyncStorage (`persistSession`) and renews it
  (`autoRefreshToken`). On web the SDK uses its own browser storage. We never store tokens, passwords or an
  `isLoggedIn` flag ourselves.
- `AuthLifecycle` in the root layout refreshes tokens only while the app is in the foreground, and removes
  its listeners on cleanup.
- **Log Out** calls `signOut({ scope: 'local' })`, which ends the session on this device only. The button is
  disabled while it runs, and the route is replaced, so Back cannot return to the profile.
- The SDK can report an error after it has already removed the session here, for example when offline. The
  app therefore checks which session is left:

| After `signOut` | What the student sees |
|---|---|
| No session, no error | Signup screen |
| No session, server not reached | Signup screen: "You are logged out on this device, but..." |
| Session still there, or storage failed | Stays on the profile with an error |

- `AuthLifecycle` empties the basket on `SIGNED_OUT`, so it also happens when the server ends a session.
  Guests can keep browsing.

| | Session | Cart |
|---|---|---|
| Kept in | AsyncStorage, by the SDK | React state |
| After closing the app | Still signed in, once checked with the server | Empty |
| After logout | Removed | Emptied |

- **Not production security:** AsyncStorage is not encrypted. A real release would need encrypted
  storage and a security review.

### Assignment 20 — Integrated milestone (tag: `assignment-20`)

**Bug found and fixed:** a student could inherit another student's basket.

- Reproduce in A19: sign in as A with items in the cart, open the `/signup` deep link while the app is still
  running, and sign in as B. B sees A's basket.
- Cause: the basket was emptied only on `SIGNED_OUT`, and switching accounts directly never sends that event.
- Fix: `AuthLifecycle` remembers the last user ID and empties the basket when it changes. A guest's basket is
  still kept when they sign in.

**Test matrix.** "Automated" results were observed in Chrome against a local test API with the seed data, and
SQL results on a local PostgreSQL. They do not replace the phone column, which must be filled in with your own
Supabase project.

| # | Case | Expected | Automated | Phone |
|---|---|---|---|---|
| 1 | Guest browses, adds and edits a basket | Works without an account; totals agree everywhere | Pass | |
| 2 | Guest opens Account | Signup screen, no profile details | Pass | |
| 3 | Sign up with an immediate session | Profile shows that account; basket kept | Pass | |
| 4 | Signup without a session | Message to confirm the email, no profile | Pass | |
| 5 | Wrong password / existing email | Clear message, stays on the form | Pass | |
| 6 | Repeated taps while pending | One request is sent | Pass | |
| 7 | Go back while signing in | Student stays where they went | Pass | |
| 8 | Auth request offline | "Server could not be reached", no navigation | Pass | |
| 9 | Profile offline, then Retry | Error first, profile after Retry | Pass | |
| 10 | Session rejected by the server | "Please sign in again", no details | Pass | |
| 11 | Close and reopen while signed in | Still signed in; cart empty | Pass (browser reload) | |
| 12 | Log out, then Back and deep link | No profile details, basket empty | Pass | |
| 13 | Log out when the server fails | Logged out here, with an honest notice | Pass | |
| 14 | Logout fails on the device | Error shown, still on the profile | Pass | |
| 15 | A logs out, B signs in | Only B's details | Pass | |
| 16 | B signs in without A logging out | Only B's details, basket empty | Pass | |
| 17 | Missing `.env` values | Readable message on Home, category, signup and profile | Pass | |
| 18 | Catalogue offline / unknown category | Two different messages | Pass | |
| 19 | `anon` and `authenticated` read and write | Reads work; writes fail with `42501` | Pass (SQL) | |
| 20 | `npm test`, `npx tsc --noEmit` | No failures | Pass | n/a |

Only a phone can check: AsyncStorage persistence, token refresh after returning to the app, the keyboard on
the form, and the cart bar above the tab bar.

**Known limitations**

- The basket is not saved, and there is no checkout, order history or payment.
- No password reset, email verification screen or profile editing.
- AsyncStorage is not encrypted, so this is a classroom setup and not production session security.
- Product images depend on external hosts.

**Final demo (60–90 seconds):** browse as a guest → add from two categories → edit the cart → Account → sign
up → profile → Continue Shopping (basket still there) → Account → Log Out → basket empty, catalogue still works.
