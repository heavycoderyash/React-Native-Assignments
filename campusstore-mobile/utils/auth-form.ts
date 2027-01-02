export type AuthMode = 'signup' | 'signin';

export type AuthFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthFormErrors = Partial<Record<keyof AuthFormValues, string>>;

export const MIN_PASSWORD_LENGTH = 8;

// A quick typo check: something@something.something, without spaces.
// Only the authentication server can tell whether the address is real.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns one message per invalid field. An empty object means the form can be submitted.
// Name and email ignore surrounding spaces. Passwords are checked exactly as typed.
export function validateAuthForm(mode: AuthMode, values: AuthFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = 'Enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email, such as name@college.edu.';
  }

  if (!values.password) {
    errors.password = 'Enter your password.';
  }

  // Sign-in stops here: the server decides whether an existing password is right.
  if (mode === 'signin') return errors;

  if (!values.fullName.trim()) {
    errors.fullName = 'Enter your full name.';
  }
  if (values.password && values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Enter your password again.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'The passwords do not match.';
  }

  return errors;
}
