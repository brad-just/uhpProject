import { Body, Card, Heading, Screen } from '@/components/ui';

export default function Requirements() {
  return (
    <Screen>
      <Body>To fulfill your event requirements, you must complete 1 UHP event and 1 SJ event.</Body>
      <Card>
        <Heading>UHP Event</Heading>
        <Body muted>Fulfilled by:</Body>
        <Body>• Events sponsored by UHP</Body>
        <Body>• Becoming a UHP mentor</Body>
        <Body>• Fall Fellowship Workshop</Body>
        <Body>• Honors peer advising workshops</Body>
        <Body>• Senior Thesis Poster Session</Body>
        <Body>• Any event advertised as a UHP Event in the weekly Honors Program newsletter</Body>
      </Card>
      <Card>
        <Heading>Social Justice Event</Heading>
        <Body>
          Designed to encourage Honors students to expand their perspectives beyond the classroom by
          participating in an on-campus event focused on a social justice issue.
        </Body>
        <Body muted>Fulfilled by attending programming by:</Body>
        <Body>• SCCAP</Body>
        <Body>• The MCC</Body>
        <Body>• Markkula Center for Applied Ethics</Body>
        <Body>• Other organizations or academic departments on campus</Body>
      </Card>
    </Screen>
  );
}
