-- Controlled constraint tests (Assignment 6)
-- Run after schema.sql. Each bad statement is caught, so nothing invalid is stored,
-- and the one valid test category/product pair is removed at the end.
-- Every row of the final result should say PASS.

drop table if exists test_results;
create temp table test_results (test text, result text);

do $$
declare
  test_category_id bigint;
begin
  insert into public.category (name, image)
  values ('__test category', 'https://example.com/test.png')
  returning id into test_category_id;
  insert into test_results
  values ('new category receives a generated id',
          case when test_category_id is not null then 'PASS' else 'FAIL' end);

  insert into public.products (name, image, quantity, price, category_id)
  values ('__test product', 'https://example.com/test.png', '1 unit', 0, test_category_id);
  insert into test_results values ('valid product is accepted', 'PASS');

  begin
    insert into public.category (name, image)
    values ('__test category', 'https://example.com/test.png');
    insert into test_results values ('duplicate category name is rejected', 'FAIL');
  exception when unique_violation then
    insert into test_results values ('duplicate category name is rejected', 'PASS');
  end;

  begin
    insert into public.category (name, image) values ('__test no image', null);
    insert into test_results values ('null category image is rejected', 'FAIL');
  exception when not_null_violation then
    insert into test_results values ('null category image is rejected', 'PASS');
  end;

  begin
    insert into public.products (name, image, quantity, price, category_id)
    values (null, 'https://example.com/test.png', '1 unit', 10, test_category_id);
    insert into test_results values ('null product name is rejected', 'FAIL');
  exception when not_null_violation then
    insert into test_results values ('null product name is rejected', 'PASS');
  end;

  begin
    insert into public.products (name, image, quantity, price, category_id)
    values ('__test negative', 'https://example.com/test.png', '1 unit', -1, test_category_id);
    insert into test_results values ('negative price is rejected', 'FAIL');
  exception when check_violation then
    insert into test_results values ('negative price is rejected', 'PASS');
  end;

  begin
    insert into public.products (name, image, quantity, price, category_id)
    values ('__test orphan', 'https://example.com/test.png', '1 unit', 10, -1);
    insert into test_results values ('unknown category_id is rejected', 'FAIL');
  exception when foreign_key_violation then
    insert into test_results values ('unknown category_id is rejected', 'PASS');
  end;

  begin
    delete from public.category where id = test_category_id;
    insert into test_results values ('deleting a referenced category is rejected', 'FAIL');
  exception when foreign_key_violation or restrict_violation then
    insert into test_results values ('deleting a referenced category is rejected', 'PASS');
  end;

  -- Clean up only the rows this script created.
  delete from public.products where category_id = test_category_id;
  delete from public.category where id = test_category_id;

  -- Tests use up generated ids. If the tables are still empty, start again from 1.
  if not exists (select 1 from public.category) then
    alter table public.category alter column id restart with 1;
  end if;
  if not exists (select 1 from public.products) then
    alter table public.products alter column id restart with 1;
  end if;
end $$;

insert into test_results
select 'RLS is enabled on ' || relname,
       case when relrowsecurity then 'PASS' else 'FAIL' end
from pg_class
where oid in ('public.category'::regclass, 'public.products'::regclass);

select * from test_results;
