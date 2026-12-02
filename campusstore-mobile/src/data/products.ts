export type Product = {
  id: string;
  categoryId: string; // refers to Category.id in categories.ts
  name: string;
  price: number; // in rupees; the ₹ symbol is added in the UI
  quantity: string; // pack size shown to the student
  image: string;
};

const img = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?w=300&h=300&q=70&auto=format&fit=crop`;

export const products: Product[] = [
  // 1 — Stationery
  {
    id: 'p1',
    categoryId: '1',
    name: 'Spiral Ruled Notebook A5 (200 pages)',
    price: 85,
    quantity: 'Pack of 2',
    image: img('1531346878377-a5be20888e57'),
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'Smooth Blue Ball Pens',
    price: 60,
    quantity: 'Pack of 5',
    image: img('1585336261022-680e295ce3fe'),
  },
  {
    id: 'p3',
    categoryId: '1',
    name: 'Exam Clipboard with Writing Pad',
    price: 120,
    quantity: '1 unit',
    image: img('1586282391129-76a6df230234'),
  },

  // 2 — Snacks & Munchies
  {
    id: 'p4',
    categoryId: '2',
    name: 'Baked Masala Chips',
    price: 40,
    quantity: '90 g',
    image: img('1566478989037-eec170784d0b'),
  },
  {
    id: 'p5',
    categoryId: '2',
    name: 'Choco Chip Cookies',
    price: 55,
    quantity: '150 g',
    image: img('1499636136210-6f4ee915583e'),
  },
  {
    id: 'p6',
    categoryId: '2',
    name: 'Late-Night Instant Noodles',
    price: 70,
    quantity: 'Pack of 4',
    image: img('1612929633738-8fe44f7ec841'),
  },

  // 3 — Study Gear
  {
    id: 'p7',
    categoryId: '3',
    name: 'Pocket Calculator',
    price: 349,
    quantity: '1 unit',
    image: img('1587145820266-a5951ee6f620'),
  },
  {
    id: 'p8',
    categoryId: '3',
    name: 'Over-Ear Study Headphones',
    price: 1299,
    quantity: '1 unit',
    image: img('1505740420928-5e560c06d30e'),
  },
  {
    id: 'p9',
    categoryId: '3',
    name: 'Laptop Backpack 25 L',
    price: 999,
    quantity: '1 unit',
    image: img('1553062407-98eeb64c6a62'),
  },

  // 4 — Bottles & Flasks
  {
    id: 'p10',
    categoryId: '4',
    name: 'Insulated Steel Bottle',
    price: 549,
    quantity: '750 ml',
    image: img('1602143407151-7111542de6e8'),
  },
  {
    id: 'p11',
    categoryId: '4',
    name: 'Packaged Drinking Water',
    price: 20,
    quantity: '1 L',
    image: img('1523362628745-0c100150b504'),
  },
  {
    id: 'p12',
    categoryId: '4',
    name: 'Ceramic Hostel Coffee Mug',
    price: 199,
    quantity: '350 ml',
    image: img('1514228742587-6b1558fcca3d'),
  },

  // 5 — Hostel Room Essentials
  {
    id: 'p13',
    categoryId: '5',
    name: 'Soft Fibre Pillow',
    price: 299,
    quantity: '1 unit',
    image: img('1584100936595-c0654b55a2e2'),
  },
  {
    id: 'p14',
    categoryId: '5',
    name: 'Single Bedsheet Set with Pillow Cover',
    price: 449,
    quantity: '1 set',
    image: img('1522771739844-6a9f6d5f14af'),
  },
  {
    id: 'p15',
    categoryId: '5',
    name: 'Adjustable Reading Lamp',
    price: 799,
    quantity: '1 unit',
    image: img('1507473885765-e6ed057f782c'),
  },
];
