import { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import { ApiError } from '@/api/types';
import { useAuth } from '@/auth/AuthProvider';
import { Body, Button, Card, Screen } from '@/components/ui';
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/api/demo';
import { DEMO_MODE } from '@/config';
import { radius, spacing, useColors } from '@/theme';

export default function Login() {
  const { signIn } = useAuth();
  const c = useColors();
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
      setBusy(false);
    }
  };

  const input = [
    styles.input,
    { backgroundColor: c.surface, borderColor: c.border, color: c.text },
  ];

  return (
    <Screen>
      <TextInput
        accessibilityLabel="Email"
        placeholder="SCU email"
        placeholderTextColor={c.muted}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        style={input}
      />
      <TextInput
        ref={passwordRef}
        accessibilityLabel="Password"
        placeholder="Password"
        placeholderTextColor={c.muted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        style={input}
      />
      {error ? (
        <Text accessibilityRole="alert" style={{ color: c.danger }}>
          {error}
        </Text>
      ) : null}
      <Button title="Sign in" onPress={submit} loading={busy} />
      {DEMO_MODE ? (
        <Card>
          <Body muted>Demo account</Body>
          <Body>{DEMO_EMAIL}</Body>
          <Body>{DEMO_PASSWORD}</Body>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radius,
    paddingHorizontal: spacing.md,
    fontSize: 16,
  },
});
