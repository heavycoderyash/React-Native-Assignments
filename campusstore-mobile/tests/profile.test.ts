/// <reference types="node" />
// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatJoinDate, getInitials, toProfileDetails } from '../utils/profile.ts';

test('initials use the first and last word', () => {
  assert.equal(getInitials('Asha Devi Rao'), 'AR');
  assert.equal(getInitials('  asha '), 'A');
  assert.equal(getInitials(''), '?');
});

test('a missing or invalid date has a safe fallback', () => {
  assert.equal(formatJoinDate(undefined), 'Not available');
  assert.equal(formatJoinDate('not a date'), 'Not available');
  assert.match(formatJoinDate('2027-01-02T08:00:00Z'), /January 2027/);
});

test('missing or unusable metadata falls back to a general name', () => {
  const user = { email: 'asha@example.com', created_at: '2027-01-02T08:00:00Z' };
  for (const user_metadata of [{}, { full_name: '  ' }, { full_name: 42 }]) {
    const details = toProfileDetails({ ...user, user_metadata });
    assert.equal(details.name, 'CampusStore student');
    assert.equal(details.initials, 'A');
  }
  assert.equal(toProfileDetails({ ...user, user_metadata: { full_name: 'Asha Rao' } }).name, 'Asha Rao');
});
