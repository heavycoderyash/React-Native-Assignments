import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email or password is incorrect.',
  user_already_exists: 'This email already has an account. Sign in instead.',
  email_exists: 'This email already has an account. Sign in instead.',
  email_not_confirmed: 'Confirm your email address first, then sign in.',
  email_address_invalid: 'This email address cannot be used.',
  weak_password: 'This password is too weak. Choose a longer or less common one.',
  signup_disabled: 'New accounts are not available right now.',
  over_request_rate_limit: 'Too many attempts. Wait a few minutes and try again.',
  over_email_send_rate_limit: 'Too many attempts. Wait a few minutes and try again.',
};

// Turns any auth failure into a short message that is safe to show.
export function getAuthErrorMessage(error: unknown): string {
  // The SDK uses this type when the server could not be reached or is temporarily down.
  if (isAuthRetryableFetchError(error)) {
    return 'The server could not be reached. Check your connection and try again.';
  }
  const code = isAuthError(error) ? error.code : undefined;
  return (code && MESSAGES[code]) || 'Something went wrong. Please try again.';
}
