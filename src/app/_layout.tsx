import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { AuthProvider, useAuth } from '@/auth/AuthProvider';
import { useColors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

function Routes() {
  const { status } = useAuth();
  const c = useColors();

  useEffect(() => {
    if (status !== 'loading') void SplashScreen.hideAsync();
  }, [status]);

  if (status === 'loading') return null;
  const inApp = status === 'signedIn' || status === 'guest';

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: c.primary },
        headerTintColor: c.onPrimary,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: c.background },
      }}
    >
      <Stack.Protected guard={!inApp}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Sign in' }} />
      </Stack.Protected>
      <Stack.Protected guard={inApp}>
        <Stack.Screen name="home" options={{ title: 'Honors', headerBackVisible: false }} />
        <Stack.Screen name="events/index" options={{ title: 'Upcoming events' }} />
        <Stack.Screen name="events/[id]" options={{ title: 'Event' }} />
        <Stack.Screen name="status" options={{ title: 'Participation' }} />
        <Stack.Screen name="requirements" options={{ title: 'Event requirements' }} />
        <Stack.Screen name="faq" options={{ title: 'Participation FAQ' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="light" />
        <Routes />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export { ErrorBoundary } from '@/components/ErrorBoundary';
