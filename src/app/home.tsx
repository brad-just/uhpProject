import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { Body, Heading, Screen } from '@/components/ui';
import { DEMO_MODE } from '@/config';
import { radius, spacing, useColors } from '@/theme';

const TILES: { title: string; href: Href }[] = [
  { title: 'Upcoming Honors Events', href: '/events' },
  { title: 'Participation Status', href: '/status' },
  { title: 'Event Requirements', href: '/requirements' },
  { title: 'Honors Participation FAQ', href: '/faq' },
  { title: 'Settings', href: '/settings' },
];

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const c = useColors();
  return (
    <Screen>
      <Heading>{user ? `Hi, ${user.name.split(' ')[0]}` : 'Welcome'}</Heading>
      {DEMO_MODE ? (
        <Body muted>Demo mode: data is local and resets when the app restarts.</Body>
      ) : null}
      <View style={styles.grid}>
        {TILES.map((t) => (
          <Pressable
            key={t.title}
            accessibilityRole="button"
            onPress={() => router.push(t.href)}
            style={({ pressed }) => [
              styles.tile,
              { backgroundColor: c.primary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={[styles.tileText, { color: c.onPrimary }]}>{t.title}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 120,
    borderRadius: radius,
    padding: spacing.md,
    justifyContent: 'center',
  },
  tileText: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
});
