// Temporary (until A10): only the category screen still reads this file.
// The ids must match the category ids in Supabase.
import { Category } from '@/types/category';

export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image:
      'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400&q=70&auto=format&fit=crop',
  },
  {
    id: '2',
    name: 'Snacks & Munchies',
    image:
      'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400&q=70&auto=format&fit=crop',
  },
  {
    id: '3',
    name: 'Study Gear',
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=70&auto=format&fit=crop',
  },
  {
    id: '4',
    name: 'Bottles & Flasks',
    image:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&auto=format&fit=crop',
  },
  {
    id: '5',
    name: 'Hostel Room Essentials',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&q=70&auto=format&fit=crop',
  },
  {
    // A real category that has no products yet: shows the FlatList empty state.
    id: '6',
    name: 'Lab & Workshop Gear',
    image:
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&q=70&auto=format&fit=crop',
  },
];
