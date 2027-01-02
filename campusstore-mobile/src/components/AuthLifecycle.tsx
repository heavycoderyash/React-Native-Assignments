import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { useCart } from '@/context/CartContext';
import { supabase } from '@/utils/supabase';

// Mounted once in the root layout. Renders nothing; it connects Supabase Auth to the app.
export default function AuthLifecycle() {
  const { clearCart } = useCart();
  const lastUserId = useRef<string | null>(null);

  // Refresh tokens only while the app is open. Browsers handle this themselves.
  useEffect(() => {
    if (!supabase || Platform.OS === 'web') return;
    const { auth } = supabase;

    const updateRefresh = (isForeground: boolean) => {
      if (isForeground) {
        auth.startAutoRefresh();
      } else {
        auth.stopAutoRefresh();
      }
    };

    updateRefresh(AppState.currentState === 'active');
    const subscription = AppState.addEventListener('change', (nextState) => {
      updateRefresh(nextState === 'active');
    });

    return () => {
      subscription.remove();
      auth.stopAutoRefresh();
    };
  }, []);

  // Empty the basket when a session ends (logout, or the server rejecting it), and when a
  // different student signs in without logging out first. A guest keeps the basket on sign-in.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const userId = session?.user.id ?? null;
      const switchedUser =
        userId !== null && lastUserId.current !== null && userId !== lastUserId.current;

      if (event === 'SIGNED_OUT' || switchedUser) clearCart();
      lastUserId.current = userId;
    });
    return () => data.subscription.unsubscribe();
  }, [clearCart]);

  return null;
}
