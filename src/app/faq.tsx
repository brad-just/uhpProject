import { Body, Card, Heading, Screen } from '@/components/ui';

export default function Faq() {
  return (
    <Screen>
      <Card>
        <Heading>How do I sign in to Honors events?</Heading>
        <Body>
          Open “Upcoming Honors Events” from the home screen and pick the event you want to attend.
        </Body>
        <Body>
          <Body>If the event is happening now: </Body>
          you will see a sign-in button. Make sure location services are on and that you are at the
          event. You can’t sign in unless you are there.
        </Body>
        <Body>
          If the event has not started yet: you will see an RSVP button to let us know you plan to
          attend. You still need to sign in on the day of the event to receive credit.
        </Body>
      </Card>
    </Screen>
  );
}
