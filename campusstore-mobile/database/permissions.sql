-- CampusStore read-only API access (Assignment 8)
-- Run after schema.sql. Safe to run again.

-- 1. Inspect what exists before changing anything.
select tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products');

-- 2. Grants: which OPERATIONS a role may attempt on the table.
--    Remove everything first, because some projects grant more by default.
revoke all on table public.category, public.products from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on table public.category, public.products to anon, authenticated;

-- 3. RLS policies: which ROWS those operations may touch.
--    The whole catalogue is public, so every row is readable. There are no
--    INSERT, UPDATE or DELETE policies, so writes have no policy either.
alter table public.category enable row level security;
alter table public.products enable row level security;

drop policy if exists "Public can read categories" on public.category;
create policy "Public can read categories"
  on public.category for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  to anon, authenticated
  using (true);

-- 4. Verify policies: exactly two rows, both SELECT.
select tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename;

-- 5. Verify privileges: can_select is true, everything else is false.
select r.role_name,
       t.table_name,
       has_table_privilege(r.role_name, t.table_name, 'SELECT') as can_select,
       has_table_privilege(r.role_name, t.table_name, 'INSERT') as can_insert,
       has_table_privilege(r.role_name, t.table_name, 'UPDATE') as can_update,
       has_table_privilege(r.role_name, t.table_name, 'DELETE') as can_delete,
       c.relrowsecurity as rls_enabled
from (values ('anon'), ('authenticated')) as r (role_name)
cross join (values ('public.category'), ('public.products')) as t (table_name)
join pg_class c on c.oid = t.table_name::regclass
order by r.role_name, t.table_name;
