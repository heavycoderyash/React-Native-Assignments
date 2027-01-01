-- CampusStore seed data (Assignment 7)
-- Run after schema.sql. Safe to run again: existing rows are skipped, not duplicated.

insert into public.category (name, image)
values
  ('Stationery',             'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400&q=70&auto=format&fit=crop'),
  ('Snacks & Munchies',      'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400&q=70&auto=format&fit=crop'),
  ('Study Gear',             'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=70&auto=format&fit=crop'),
  ('Bottles & Flasks',       'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=70&auto=format&fit=crop'),
  ('Hostel Room Essentials', 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&q=70&auto=format&fit=crop'),
  -- Intentionally has no products: demonstrates the empty-category state.
  ('Lab & Workshop Gear',    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&q=70&auto=format&fit=crop')
on conflict (name) do nothing;

-- Products name their category; the join finds the real generated id,
-- so nothing here assumes that ids are 1, 2, 3...
-- placehold.co images are TEMPORARY raster placeholders until a real photo is available.
insert into public.products (name, image, quantity, price, category_id)
select p.name, p.image, p.quantity, p.price, c.id
from (
  values
    -- Stationery (5: an odd count, used to test the two-column grid)
    ('Stationery', 'Spiral Ruled Notebook A5 (200 pages)', 'Pack of 2', 85.00,
     'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Stationery', 'Smooth Blue Ball Pens', 'Pack of 5', 60.00,
     'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Stationery', 'Exam Clipboard with Writing Pad', '1 unit', 120.00,
     'https://images.unsplash.com/photo-1586282391129-76a6df230234?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Stationery', 'Colour Pencils Set', 'Pack of 12', 99.00,
     'https://placehold.co/300x300/DBEAFE/1E3A8A/png?text=Colour+Pencils%5Cn(temporary)'),
    ('Stationery', 'Sticky Notes Cube', '400 sheets', 45.00,
     'https://placehold.co/300x300/DBEAFE/1E3A8A/png?text=Sticky+Notes%5Cn(temporary)'),

    -- Snacks & Munchies (4)
    ('Snacks & Munchies', 'Baked Masala Chips', '90 g', 40.00,
     'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Snacks & Munchies', 'Choco Chip Cookies', '150 g', 55.00,
     'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Snacks & Munchies', 'Late-Night Instant Noodles', 'Pack of 4', 70.00,
     'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Snacks & Munchies', 'Roasted Salted Peanuts', '200 g', 35.00,
     'https://placehold.co/300x300/DBEAFE/1E3A8A/png?text=Peanuts%5Cn(temporary)'),

    -- Study Gear (3)
    ('Study Gear', 'Pocket Calculator', '1 unit', 349.00,
     'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Study Gear', 'Over-Ear Study Headphones', '1 unit', 1299.00,
     'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Study Gear', 'Laptop Backpack 25 L', '1 unit', 999.00,
     'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&q=70&auto=format&fit=crop'),

    -- Bottles & Flasks (3)
    ('Bottles & Flasks', 'Insulated Steel Bottle', '750 ml', 549.00,
     'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Bottles & Flasks', 'Packaged Drinking Water', '1 L', 20.00,
     'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Bottles & Flasks', 'Ceramic Hostel Coffee Mug', '350 ml', 199.00,
     'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=300&h=300&q=70&auto=format&fit=crop'),

    -- Hostel Room Essentials (3, plus one added by hand in Table Editor; see README)
    ('Hostel Room Essentials', 'Soft Fibre Pillow', '1 unit', 299.00,
     'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Hostel Room Essentials', 'Single Bedsheet Set with Pillow Cover', '1 set', 449.00,
     'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=300&h=300&q=70&auto=format&fit=crop'),
    ('Hostel Room Essentials', 'Adjustable Reading Lamp', '1 unit', 799.00,
     'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300&h=300&q=70&auto=format&fit=crop')
) as p (category_name, name, quantity, price, image)
join public.category c on c.name = p.category_name
on conflict (category_id, name) do nothing;

-- Check: 6 categories and 18 products (19 after the Table Editor insertion).
select
  (select count(*) from public.category) as categories,
  (select count(*) from public.products) as products;
