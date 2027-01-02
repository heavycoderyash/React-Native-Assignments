import { useState } from 'react';
import { Stack } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import {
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

const EMPTY_FORM: AuthFormValues = { fullName: '', email: '', password: '', confirmPassword: '' };

export default function SignupScreen() {
  const headerHeight = useHeaderHeight();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [values, setValues] = useState<AuthFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [message, setMessage] = useState<string | null>(null);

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

  const handleSubmit = () => {
    setMessage(null);
    const formErrors = validateAuthForm(mode, values);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    // Local check only: nobody is signed in. Supabase Auth is connected in A17.
    setMessage('The form is valid. Accounts are not connected yet.');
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
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
            />
          )}

          {message && (
            <View style={styles.messageCard} accessibilityRole="alert">
              <Text style={styles.messageText}>{message}</Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}
            onPress={handleSubmit}
            accessibilityRole="button">
            <Text style={styles.submitText}>{title}</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.switchButton, pressed && styles.pressed]}
            onPress={toggleMode}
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
  submitButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    marginTop: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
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
