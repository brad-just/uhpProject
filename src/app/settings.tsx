import Constants from 'expo-constants';

import { useAuth } from '@/auth/AuthProvider';
import { Body, Button, Card, Heading, Screen } from '@/components/ui';
import { API_URL, DEMO_MODE } from '@/config';

export default function Settings() {
  const { user, status, signOut } = useAuth();
  return (
    <Screen>
      <Card>
        <Heading>Account</Heading>
        {user ? (
          <>
            <Body>{user.name}</Body>
            <Body muted>{user.email}</Body>
          </>
        ) : (
          <Body muted>Browsing as a guest.</Body>
        )}
        <Button
          title={status === 'guest' ? 'Back to sign in' : 'Sign out'}
          variant="secondary"
          onPress={() => void signOut()}
        />
      </Card>
      <Card>
        <Heading>About</Heading>
        <Body muted>Version {Constants.expoConfig?.version}</Body>
        <Body muted>{DEMO_MODE ? 'Demo mode (no server)' : `Server: ${API_URL}`}</Body>
      </Card>
    </Screen>
  );
}
