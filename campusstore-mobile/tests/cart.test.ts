/// <reference types="node" />
// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addItem, countOf, decrementItem, getTotals, removeItem } from '../src/context/cart-operations.ts';
import type { CartItem } from '../src/types/cart.ts';
import type { Product } from '../src/types/product.ts';
import { formatRupees } from '../utils/format.ts';

const product = (id: string, name: string, price: number): Product => ({
  id,
  name,
  price,
  image: 'https://example.com/image.png',
  category_id: '1',
  quantity: '1 unit',
});

const notebook = product('1', 'Notebook', 50);
const pen = product('2', 'Pen', 30);

// Builds a basket by adding each product in order.
const basket = (...products: Product[]) => products.reduce(addItem, [] as CartItem[]);

test('adding the same product twice gives one row with count 2', () => {
  const items = basket(notebook, notebook);
  assert.equal(items.length, 1);
  assert.equal(countOf(items, '1'), 2);
});

test('same name with a different id gives two independent rows', () => {
  const items = basket(notebook, product('9', 'Notebook', 50), notebook);
  assert.equal(items.length, 2);
  assert.equal(countOf(items, '1'), 2);
  assert.equal(countOf(items, '9'), 1);
});

test('adding does not mutate the previous basket', () => {
  const before = basket(notebook, pen);
  const snapshot = structuredClone(before);
  const after = addItem(before, notebook);
  assert.deepEqual(before, snapshot);
  assert.notEqual(after, before);
  assert.equal(after[1], before[1]); // the untouched row is reused
});

test('a product that was never added has count 0', () => {
  assert.equal(countOf([], '1'), 0);
});

test('ADD, plus, minus, minus goes 1, 2, 1, then the row is gone', () => {
  let items = basket(notebook);
  assert.equal(countOf(items, '1'), 1);
  items = addItem(items, notebook);
  assert.equal(countOf(items, '1'), 2);
  items = decrementItem(items, '1');
  assert.equal(countOf(items, '1'), 1);
  items = decrementItem(items, '1');
  assert.deepEqual(items, []);
});

test('decreasing an unknown id leaves every row unchanged', () => {
  const items = basket(notebook, notebook, pen);
  assert.deepEqual(decrementItem(items, 'does-not-exist'), items);
});

test('two ₹50 notebooks and a ₹30 pen are 3 items and ₹130.00', () => {
  const items = basket(notebook, notebook, pen);
  const totals = getTotals(items);
  assert.equal(totals.totalItems, 3);
  assert.equal(formatRupees(totals.totalAmount), '₹130.00');

  const afterDecrease = getTotals(decrementItem(items, '1'));
  assert.equal(afterDecrease.totalItems, 2);
  assert.equal(formatRupees(afterDecrease.totalAmount), '₹80.00');
});

test('an empty basket has zero totals', () => {
  assert.deepEqual(getTotals([]), { totalItems: 0, totalAmount: 0 });
});

test('₹80 × 2 and ₹25 × 3 are 5 units in 2 rows, ₹235.00; removing one leaves ₹75.00', () => {
  const lamp = product('3', 'Lamp', 80);
  const snack = product('4', 'Snack', 25);
  const items = basket(lamp, lamp, snack, snack, snack);
  assert.equal(items.length, 2);
  assert.deepEqual(getTotals(items), { totalItems: 5, totalAmount: 235 });

  const remaining = removeItem(items, '3');
  assert.deepEqual(remaining, [items[1]]);
  assert.equal(getTotals(remaining).totalAmount, 75);
});

test('adding again uses the latest price, so the cart matches the product card', () => {
  const items = addItem(basket(notebook), { ...notebook, price: 60 });
  assert.equal(items.length, 1);
  assert.equal(getTotals(items).totalAmount, 120);
});
