-- CampusStore SQL exercises (Assignment 7)
-- Run one query at a time in the SQL Editor (select it, then Run).

-- 1. List all categories and all products.
select id, name, image, created_at from public.category order by id;

select id, name, quantity, price, category_id from public.products order by id;

-- 2. Products belonging to one selected category (looked up by name, not a guessed id).
select id, name, quantity, price
from public.products
where category_id = (select id from public.category where name = 'Stationery')
order by id;

-- 3. Case-insensitive partial name search: 'NOTE' matches Notebook and Sticky Notes.
select id, name, price
from public.products
where name ilike '%NOTE%'
order by name;

-- 4a. Products priced below ₹100.
select id, name, price
from public.products
where price < 100
order by price, name;

-- 4b. All products, cheapest first.
select id, name, price
from public.products
order by price asc, name;

-- 5. Products joined to their category names.
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- 6. Products per category. LEFT JOIN keeps categories without products, and
--    count(p.id) ignores the NULL row, so an empty category correctly shows 0.
select c.id, c.name, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- 7. Targeted update: replace one temporary placeholder with a real photo.
--    The WHERE clause matches exactly one product; RETURNING shows what changed.
update public.products
set image = 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=300&h=300&q=70&auto=format&fit=crop'
where name = 'Colour Pencils Set'
  and category_id = (select id from public.category where name = 'Stationery')
returning id, name, image;

--    Verify: only Colour Pencils Set changed, so Sticky Notes, Peanuts (and the
--    hand-added product, if it uses one) are the only placeholders left.
select id, name, image from public.products where name = 'Colour Pencils Set';
select id, name from public.products where image like 'https://placehold.co/%' order by id;
