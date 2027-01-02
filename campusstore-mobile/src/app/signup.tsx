import { useEffect, useRef, useState } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FormField from '@/components/FormField';
import { AuthFormErrors, AuthFormValues, AuthMode, validateAuthForm } from '@/utils/auth-form';
import { getAuthErrorMessage } from '@/utils/auth-errors';
import { supabase, supabaseConfigError } from '@/utils/supabase';

type Message = { kind: 'info' | 'error'; text: string };

// Shown when logout worked on this device but the server could not confirm it.
const LOGOUT_NOTICE =
  'You are logged out on this device, but the server could not be reached to finish closing the session.';

const EMPTY_FORM: AuthFormValues = { fullName: '', email: '', password: '', confirmPassword: '' };

export default function SignupScreen() {
  const router = useRouter();
  const { notice } = useLocalSearchParams<{ notice?: string }>();
  const headerHeight = useHeaderHeight();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [values, setValues] = useState<AuthFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [message, setMessage] = useState<Message | null>(
    supabaseConfigError
      ? { kind: 'error', text: supabaseConfigError }
      : notice === 'server-not-told'
        ? { kind: 'info', text: LOGOUT_NOTICE }
        : null,
  );
  const [submitting, setSubmitting] = useState(false);

  // Refs change immediately, while state waits for the next render. That makes them
  // safe for blocking a second tap and for checking whether the screen is still open.
  const isSubmitting = useRef(false);
  const isMounted = useRef(false);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const isSignup = mode === 'signup';
  const title = isSignup ? 'Create Account' : 'Sign In';

  const updateField = (field: keyof AuthFormValues, text: string) => {
    setValues((current) => ({ ...current, [field]: text }));
    // The old message no longer describes what is typed.
    setErrors((current) => ({ ...current, [field]: undefined }));
    setMessage(null);
  };

  // Keeps the name and email, but never carries a password into the other form.
  const toggleMode = () => {
    setMode(isSignup ? 'signin' : 'signup');
    setValues((current) => ({ ...current, password: '', confirmPassword: '' }));
    setErrors({});
    setMessage(null);
  };

  const handleSubmit = async () => {
    if (isSubmitting.current) return;
    setMessage(null);
    const formErrors = validateAuthForm(mode, values);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    if (!supabase) {
      setMessage({ kind: 'error', text: supabaseConfigError ?? 'Supabase is not configured.' });
      return;
    }

    isSubmitting.current = true;
    setSubmitting(true);
    const email = values.email.trim();

    try {
      const { data, error } = isSignup
        ? await supabase.auth.signUp({
            email,
            password: values.password,
            options: { data: { full_name: values.fullName.trim() } },
          })
        : await supabase.auth.signInWithPassword({ email, password: values.password });

      // The student went back while waiting: do not navigate away from where they are now.
      if (!isMounted.current) return;

      if (error) {
        setMessage({ kind: 'error', text: getAuthErrorMessage(error) });
        return;
      }

      setValues((current) => ({ ...current, password: '', confirmPassword: '' }));

      // A user without a session is not signed in, so only a session opens the profile.
      if (data.session) {
        router.replace('/profile');
      } else {
        setMessage({
          kind: 'info',
          text: 'You are not signed in yet. Check your email to confirm the account, then sign in. If you registered before, sign in instead.',
        });
      }
    } catch (error) {
      if (isMounted.current) {
        setMessage({ kind: 'error', text: getAuthErrorMessage(error) });
      }
    } finally {
      isSubmitting.current = false;
      if (isMounted.current) setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title }} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>{isSignup ? 'Join CampusStore' : 'Welcome back'}</Text>
          <Text style={styles.intro}>
            {isSignup
              ? 'Create an account to keep your campus profile in one place.'
              : 'Sign in with the email you registered with.'}
          </Text>

          {isSignup && (
            <FormField
              label="Full name"
              value={values.fullName}
              onChangeText={(text) => updateField('fullName', text)}
              error={errors.fullName}
              editable={!submitting}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
            />
          )}
          <FormField
            label="Email"
            value={values.email}
            onChangeText={(text) => updateField('email', text)}
            error={errors.email}
            editable={!submitting}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />
          <FormField
            label="Password"
            value={values.password}
            onChangeText={(text) => updateField('password', text)}
            error={errors.password}
            editable={!submitting}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            textContentType={isSignup ? 'newPassword' : 'password'}
          />
          {isSignup && (
            <FormField
              label="Confirm password"
              value={values.confirmPassword}
              onChangeText={(text) => updateField('confirmPassword', text)}
              error={errors.confirmPassword}
              editable={!submitting}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
            />
          )}

          {message && (
            <View
              style={[styles.messageCard, message.kind === 'error' && styles.errorCard]}
              accessibilityRole="alert">
              <Text style={[styles.messageText, message.kind === 'error' && styles.errorText]}>
                {message.text}
              </Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              (pressed || submitting) && styles.pressed,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityState={{ disabled: submitting, busy: submitting }}>
            {submitting && <ActivityIndicator color="#FFFFFF" style={styles.spinner} />}
            <Text style={styles.submitText}>{submitting ? 'Please wait...' : title}</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.switchButton, pressed && styles.pressed]}
            onPress={toggleMode}
            disabled={submitting}
            accessibilityRole="button">
            <Text style={styles.switchText}>
              {isSignup ? 'Already have an account? Sign in' : 'New to CampusStore? Create an account'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const COLORS = {
  primary: '#1E3A8A',
  background: '#F4F6FB',
  textDark: '#0F172A',
  textMuted: '#475569',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  intro: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textMuted,
  },
  messageCard: {
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.primary,
  },
  errorCard: {
    backgroundColor: '#FEE2E2',
  },
  errorText: {
    color: '#B91C1C',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    marginTop: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  spinner: {
    marginRight: 10,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  switchButton: {
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 12,
  },
  switchText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
