import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { useCart } from '@/context/CartContext';
import { supabase } from '@/utils/supabase';

// Mounted once in the root layout. Renders nothing; it connects Supabase Auth to the app.
export default function AuthLifecycle() {
  const { clearCart } = useCart();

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

  // Empty the basket however the session ends: logout, or the server rejecting it.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') clearCart();
    });
    return () => data.subscription.unsubscribe();
  }, [clearCart]);

  return null;
}
