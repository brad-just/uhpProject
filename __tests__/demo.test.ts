import { createDemoApi, DEMO_EMAIL, DEMO_PASSWORD } from '@/api/demo';
import { ApiError } from '@/api/types';

const NOW = new Date('2026-11-15T19:00:00Z');
const AT_MIXER = { latitude: 37.3496, longitude: -121.939 };
const FAR_AWAY = { latitude: 40.0, longitude: -100.0 };

async function signedIn() {
  const api = createDemoApi(() => NOW);
  await api.login(DEMO_EMAIL, DEMO_PASSWORD);
  return api;
}

const status = (e: unknown) => (e instanceof ApiError ? e.status : undefined);

describe('demo backend', () => {
  it('rejects bad credentials', async () => {
    const api = createDemoApi(() => NOW);
    await expect(api.login(DEMO_EMAIL, 'wrong')).rejects.toMatchObject({ status: 401 });
  });

  it('requires a session for member endpoints but lists events publicly', async () => {
    const api = createDemoApi(() => NOW);
    expect((await api.events()).length).toBeGreaterThan(0);
    await expect(api.participation()).rejects.toMatchObject({ status: 401 });
  });

  it('refuses sign-in from outside the geofence (403)', async () => {
    const api = await signedIn();
    const err = await api.signIn(1, FAR_AWAY).catch((e: unknown) => e);
    expect(status(err)).toBe(403);
  });

  it('refuses sign-in while the event is not open (409)', async () => {
    const api = await signedIn();
    const err = await api.signIn(2, AT_MIXER).catch((e: unknown) => e);
    expect(status(err)).toBe(409);
  });

  it('records attendance and completes the requirement', async () => {
    const api = await signedIn();
    await api.signIn(1, AT_MIXER);
    const { requirements } = await api.participation();
    expect(requirements.find((r) => r.requirement === 'UHP')).toMatchObject({
      complete: true,
      eventTitle: 'Honors Welcome Mixer',
    });
    expect(requirements.find((r) => r.requirement === 'SJ')?.complete).toBe(false);
  });

  it('RSVPs idempotently', async () => {
    const api = await signedIn();
    await api.rsvp(2);
    await api.rsvp(2);
    expect((await api.participation()).rsvps).toEqual([2]);
  });
});
