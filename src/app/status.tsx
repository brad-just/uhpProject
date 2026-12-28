import { useRouter } from 'expo-router';
import { Text } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { Body, Button, Card, ErrorState, Heading, Loading, Screen } from '@/components/ui';
import { useParticipation } from '@/hooks';
import { isFullyComplete, REQUIREMENT_LABEL, type RequirementStatus } from '@/lib/participation';
import { useColors } from '@/theme';

function RequirementCard({ status }: { status: RequirementStatus }) {
  const router = useRouter();
  const c = useColors();
  const label = REQUIREMENT_LABEL[status.requirement];
  return (
    <Card>
      <Text style={{ color: c.text, fontSize: 18 }}>
        {label}:{' '}
        <Text style={{ fontWeight: '700', color: status.complete ? c.success : c.danger }}>
          {status.complete ? 'COMPLETE' : 'INCOMPLETE'}
        </Text>
      </Text>
      {status.complete ? (
        <>
          <Body muted>Event attended: {status.eventTitle}</Body>
          <Body muted>Date: {status.date?.toLocaleDateString()}</Body>
        </>
      ) : (
        <>
          <Body muted>Complete this by the end of the academic year.</Body>
          <Button
            title="View upcoming events"
            variant="secondary"
            onPress={() => router.push('/events')}
          />
        </>
      )}
    </Card>
  );
}

export default function Status() {
  const { status } = useAuth();
  const participation = useParticipation();

  if (status === 'guest') {
    return (
      <Screen>
        <Heading>Members only</Heading>
        <Body>Sign in with your honors account to see your participation status.</Body>
      </Screen>
    );
  }
  if (participation.isPending) return <Loading />;
  if (participation.isError) {
    return (
      <ErrorState
        message={participation.error.message}
        onRetry={() => void participation.refetch()}
      />
    );
  }

  const { requirements } = participation.data;
  return (
    <Screen>
      <Heading>
        {isFullyComplete(requirements) ? 'All requirements complete' : 'Requirements in progress'}
      </Heading>
      {requirements.map((r) => (
        <RequirementCard key={r.requirement} status={r} />
      ))}
    </Screen>
  );
}
