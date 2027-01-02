/// <reference types="node" />
// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { validateAuthForm } from '../utils/auth-form.ts';

const valid = {
  fullName: 'Test Student',
  email: 'student@example.com',
  password: 'campus-pass',
  confirmPassword: 'campus-pass',
};

test('valid signup and sign-in forms have no errors', () => {
  assert.deepEqual(validateAuthForm('signup', valid), {});
  assert.deepEqual(validateAuthForm('signin', { ...valid, fullName: '', confirmPassword: '' }), {});
});

test('a blank signup reports every field; a blank sign-in reports only its own two', () => {
  const blank = { fullName: '  ', email: ' ', password: '', confirmPassword: '' };
  assert.deepEqual(Object.keys(validateAuthForm('signup', blank)).sort(), [
    'confirmPassword',
    'email',
    'fullName',
    'password',
  ]);
  assert.deepEqual(Object.keys(validateAuthForm('signin', blank)).sort(), ['email', 'password']);
});

test('malformed emails are rejected, surrounding spaces are not', () => {
  for (const email of ['student', 'student@', '@example.com', 'a b@example.com', 'a@b', 'a@@b.co']) {
    assert.ok(validateAuthForm('signin', { ...valid, email }).email, email);
  }
  assert.equal(validateAuthForm('signin', { ...valid, email: '  student@example.com ' }).email, undefined);
});

test('signup passwords need 8 characters; sign-in has no length rule', () => {
  const short = { ...valid, password: '1234567', confirmPassword: '1234567' };
  assert.ok(validateAuthForm('signup', short).password);
  assert.equal(validateAuthForm('signin', short).password, undefined);
  const exact = { ...valid, password: '12345678', confirmPassword: '12345678' };
  assert.deepEqual(validateAuthForm('signup', exact), {});
});

test('passwords are compared exactly, including spaces', () => {
  const errors = validateAuthForm('signup', { ...valid, confirmPassword: 'campus-pass ' });
  assert.ok(errors.confirmPassword);
});
