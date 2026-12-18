/**
 * Optional end-to-end check of the real HTTP client against a running web app. Not part of
 * `npm test` or CI, so the two repositories stay independent. See docs/e2e.md.
 */
import { createHttpApi } from '@/api/client';

const baseUrl = process.env.E2E_API_URL;
const run = baseUrl ? describe : describe.skip;

run('mobile client against a running web app (demo data)', () => {
  let token: string | null = null;
  const api = createHttpApi({ baseUrl: baseUrl ?? '', getToken: () => token });

  it('rejects bad credentials', async () => {
    await expect(api.login('student@example.edu', 'wrong-password')).rejects.toMatchObject({
      status: 401,
    });
  });

  it('logs in, lists events, RSVPs and signs in with the server-side geofence', async () => {
    const session = await api.login('student@example.edu', 'demo-password');
    token = session.token;

    const events = await api.events();
    const open = events.find((e) => e.title === 'Honors Welcome Mixer');
    const later = events.find((e) => e.title === 'Community Garden Volunteer Day');
    expect(open && later).toBeTruthy();

    await api.rsvp(later!.id);
    expect((await api.participation()).rsvps).toContain(later!.id);

    // Too far, then at the event.
    await expect(api.signIn(open!.id, { latitude: 0, longitude: 0 })).rejects.toMatchObject({
      status: 403,
    });
    await api.signIn(open!.id, { latitude: 37.3496, longitude: -121.939 });

    const uhp = (await api.participation()).requirements.find((r) => r.requirement === 'UHP');
    expect(uhp).toMatchObject({ complete: true, eventTitle: 'Honors Welcome Mixer' });
  });

  it('signs the user out after the token is rejected', async () => {
    const onUnauthorized = jest.fn();
    const bad = createHttpApi({
      baseUrl: baseUrl ?? '',
      getToken: () => 'garbage',
      onUnauthorized,
    });
    await expect(bad.participation()).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalled();
  });
});
