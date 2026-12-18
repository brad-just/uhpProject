import type { ErrorBoundaryProps } from 'expo-router';

import { Body, Button, Heading, Screen } from './ui';

/** Shown if a screen crashes. Replaces the old app's "email the admin" error page. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <Screen>
      <Heading>Sorry, something went wrong.</Heading>
      <Body muted>{error.message}</Body>
      <Button title="Try again" onPress={() => void retry()} />
    </Screen>
  );
}
