/// <reference types="node" />
// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';

import { getAuthErrorMessage } from '../utils/auth-errors.ts';

test('wrong password and offline give different messages', () => {
  const wrong = getAuthErrorMessage(new AuthApiError('raw text', 400, 'invalid_credentials'));
  const offline = getAuthErrorMessage(new AuthRetryableFetchError('raw text', 0));
  assert.match(wrong, /incorrect/);
  assert.match(offline, /could not be reached/);
});

test('unknown failures use a general message without raw server text', () => {
  const general = 'Something went wrong. Please try again.';
  assert.equal(getAuthErrorMessage(new AuthApiError('raw text', 500, 'something_new')), general);
  assert.equal(getAuthErrorMessage(new Error('raw text')), general);
});
