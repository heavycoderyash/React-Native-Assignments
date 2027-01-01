-- CampusStore schema (Assignment 6)
-- Run ONCE in the Supabase SQL Editor of your own development project.
-- A second run stops with "relation already exists" instead of creating duplicates.
--
-- Relationship: one category has many products; each product has exactly one category.

create table public.category (
  id         bigint generated always as identity primary key,
  name       text not null unique check (trim(name) <> ''),
  image      text not null,
  created_at timestamptz not null default now()
);

create table public.products (
  id          bigint generated always as identity primary key,
  name        text not null check (trim(name) <> ''),
  image       text not null,
  quantity    text not null,                             -- pack size, e.g. 'Pack of 5', '750 ml'
  price       numeric(10, 2) not null check (price >= 0), -- rupees; the app adds the ₹ symbol
  -- restrict: a category cannot be deleted while products still reference it
  category_id bigint not null references public.category (id) on delete restrict,
  created_at  timestamptz not null default now(),
  -- the same product cannot be listed twice in one category (also blocks duplicate seeds)
  unique (category_id, name)
);

-- RLS on, with no policies yet: API clients can neither read nor write any row.
-- Read access is added in permissions.sql (Assignment 8).
alter table public.category enable row level security;
alter table public.products enable row level security;
