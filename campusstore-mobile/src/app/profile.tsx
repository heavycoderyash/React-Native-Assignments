import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProfileDetails, toProfileDetails } from '@/utils/profile';
import { supabase, supabaseConfigError } from '@/utils/supabase';

// Each state is separate, and only 'ready' carries private details.
type ProfileState =
  | { status: 'loading' }
  | { status: 'notConfigured' }
  | { status: 'offline' }
  | { status: 'expired' }
  | { status: 'ready'; details: ProfileDetails };

export default function ProfileScreen() {
  const router = useRouter();
  const [state, setState] = useState<ProfileState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const isLoggingOut = useRef(false);

  // Runs every time the screen comes into focus, and again when Retry changes `attempt`.
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const checkUser = async (): Promise<ProfileState | 'guest'> => {
        if (!supabase) return { status: 'notConfigured' };

        // Step 1: is there a session on this device?
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) return failureState(sessionError);
        if (!data.session) return 'guest';

        // Step 2: ask the server who it belongs to. The saved session alone is not proof.
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) return failureState(userError);
        return { status: 'ready', details: toProfileDetails(userData.user) };
      };

      const loadProfile = async () => {
        // Remove any earlier details before checking again.
        setState({ status: 'loading' });
        setLogoutError(null);
        const result = await checkUser().catch((error: unknown) => failureState(error));
        if (!isActive) return;

        if (result === 'guest') {
          router.replace('/signup');
        } else {
          setState(result);
        }
      };

      loadProfile();

      return () => {
        isActive = false;
      };
      // attempt is not read above; listing it makes Retry run the check again.
    }, [attempt, router]),
  );

  // Ends the session on this device only. AuthLifecycle empties the basket when it ends.
  const logOut = async () => {
    if (!supabase || isLoggingOut.current) return;
    isLoggingOut.current = true;
    setLoggingOut(true);
    setLogoutError(null);

    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });

      // signOut can report an error after it has already removed the session here (for
      // example offline), so check what is really left instead of trusting the error alone.
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setLogoutError('You are still signed in. Please try logging out again.');
        return;
      }

      setState({ status: 'loading' }); // remove the private details before leaving
      if (error) {
        router.replace({ pathname: '/signup', params: { notice: 'server-not-told' } });
      } else {
        router.replace('/signup');
      }
    } catch {
      setLogoutError('Logging out failed. Please try again.');
    } finally {
      isLoggingOut.current = false;
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      {state.status === 'loading' ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.messageText}>Checking your account...</Text>
        </View>
      ) : state.status === 'notConfigured' ? (
        <ProfileMessage
          title="Accounts are not set up"
          text={supabaseConfigError ?? 'Supabase is not configured.'}
          actionLabel="Back to Home"
          onAction={() => router.dismissTo('/')}
        />
      ) : state.status === 'offline' ? (
        <ProfileMessage
          title="Couldn't load your profile"
          text="The server could not be reached. Check your connection and try again."
          actionLabel="Retry"
          onAction={() => setAttempt((current) => current + 1)}
        />
      ) : state.status === 'expired' ? (
        <ProfileMessage
          title="Please sign in again"
          text="Your session has ended or is no longer valid."
          actionLabel="Sign In"
          onAction={logOut}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.avatar} accessible={false}>
            <Text style={styles.avatarText}>{state.details.initials}</Text>
          </View>
          <Text style={styles.name}>{state.details.name}</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{state.details.email}</Text>
            <Text style={[styles.label, styles.nextLabel]}>Member since</Text>
            <Text style={styles.value}>{state.details.memberSince}</Text>
          </View>

          <ActionButton label="Continue Shopping" onPress={() => router.dismissTo('/')} />

          {logoutError && (
            <Text style={styles.logoutError} accessibilityRole="alert">
              {logoutError}
            </Text>
          )}
          <Pressable
            style={({ pressed }) => [
              styles.logoutButton,
              (pressed || loggingOut) && styles.pressed,
            ]}
            onPress={logOut}
            disabled={loggingOut}
            accessibilityRole="button"
            accessibilityState={{ disabled: loggingOut, busy: loggingOut }}>
            <Text style={styles.logoutText}>{loggingOut ? 'Logging out...' : 'Log Out'}</Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

// Offline means "try again"; any other failure means the session cannot be trusted.
function failureState(error: unknown): ProfileState {
  return { status: isAuthRetryableFetchError(error) ? 'offline' : 'expired' };
}

type ProfileMessageProps = {
  title: string;
  text: string;
  actionLabel: string;
  onAction: () => void;
};

function ProfileMessage({ title, text, actionLabel, onAction }: ProfileMessageProps) {
  return (
    <View style={styles.centered} accessibilityRole="alert">
      <Text style={styles.messageTitle}>{title}</Text>
      <Text style={styles.messageText}>{text}</Text>
      <ActionButton label={actionLabel} onPress={onAction} />
    </View>
  );
}

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button">
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const COLORS = {
  primary: '#1E3A8A',
  background: '#F4F6FB',
  surface: '#FFFFFF',
  textDark: '#0F172A',
  textMuted: '#475569',
  border: '#D6DCE8',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  messageTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    color: COLORS.textDark,
  },
  messageText: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: COLORS.textMuted,
  },
  content: {
    alignItems: 'center',
    padding: 24,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  name: {
    marginTop: 14,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    color: COLORS.textDark,
  },
  card: {
    alignSelf: 'stretch',
    marginTop: 24,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  nextLabel: {
    marginTop: 14,
  },
  value: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 24,
    paddingHorizontal: 28,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  logoutError: {
    marginTop: 16,
    fontSize: 14,
    textAlign: 'center',
    color: '#B91C1C',
  },
  logoutButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 12,
    paddingHorizontal: 28,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B91C1C',
  },
  pressed: {
    opacity: 0.8,
  },
});
