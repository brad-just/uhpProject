import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Body, Button } from '@/components/ui';
import { DEMO_MODE } from '@/config';
import { useAuth } from '@/auth/AuthProvider';
import { spacing, useColors } from '@/theme';

export default function Start() {
  const router = useRouter();
  const { continueAsGuest } = useAuth();
  const c = useColors();
  return (
    <View style={[styles.container, { backgroundColor: c.surface }]}>
      <Image
        source={require('../../assets/images/SCU_honors_logo_red.jpg')}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="SCU Honors Program logo"
      />
      <View style={styles.actions}>
        <Button title="Sign in" onPress={() => router.push('/login')} />
        <Button title="Not a member? Browse events" variant="link" onPress={continueAsGuest} />
        {DEMO_MODE ? <Body muted>Demo mode: no server needed.</Body> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between', padding: spacing.lg },
  logo: { flex: 1, width: '100%' },
  actions: { gap: spacing.md, paddingBottom: spacing.xl },
});
