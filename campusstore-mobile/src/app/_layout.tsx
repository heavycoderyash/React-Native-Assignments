import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AuthLifecycle from '@/components/AuthLifecycle';
import { CartProvider } from '@/context/CartContext';

SplashScreen.preventAutoHideAsync();

// Root navigator: a Stack. The tab screens live inside the (tabs) group,
// and detail screens such as category/[id] are pushed on top of the tabs.
export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <CartProvider>
        <AuthLifecycle />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#1E3A8A' },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: { fontWeight: '700' },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
          <Stack.Screen name="cart" options={{ title: 'Your Cart' }} />
          <Stack.Screen name="signup" options={{ title: 'Account' }} />
          <Stack.Screen name="profile" options={{ title: 'Your Profile' }} />
        </Stack>
      </CartProvider>
      <AnimatedSplashOverlay />
    </ThemeProvider>
  );
}
