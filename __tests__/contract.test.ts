/**
 * Contract tests. The web app is *mocked*: `fetch` returns the pinned fixtures in contract/v1
 * (identical to the copy in the web app repo, which tests its real responses against them).
 * Neither repository needs the other to run.
 */
import fs from 'node:fs';
import path from 'node:path';

import { createHttpApi } from '@/api/client';
import { createDemoApi, DEMO_EMAIL, DEMO_PASSWORD } from '@/api/demo';
import { eventsSchema, loginResponseSchema, participationSchema } from '@/api/types';

const load = (name: string): unknown =>
  JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'contract', 'v1', `${name}.json`), 'utf8'));

const reply = (body: unknown, status = 200) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });

function apiReturning(response: Response) {
  const fetchImpl = jest.fn(async () => response);
  const api = createHttpApi({
    baseUrl: 'https://uhp.test',
    getToken: () => 'tok',
    fetchImpl: fetchImpl as unknown as typeof fetch,
  });
  return { api, fetchImpl };
}

describe('contract v1 fixtures, through the real HTTP client', () => {
  it('login', async () => {
    const { api } = apiReturning(reply(load('login')));
    const res = await api.login('student@example.edu', 'demo-password');
    expect(res.token).toBe('example-token');
    expect(res.user.email).toBe('student@example.edu');
  });

  it('events, including a variant with no geofence', async () => {
    const { api } = apiReturning(reply(load('events')));
    const events = await api.events();
    expect(events.map((e) => e.latitude === null)).toEqual([false, true]);
    expect(events[0]?.startsAt).toEqual(new Date('2026-11-15T19:00:00Z'));
  });

  it('participation, including complete and incomplete requirements', async () => {
    const { api } = apiReturning(reply(load('participation')));
    const p = await api.participation();
    expect(p.requirements.map((r) => r.complete)).toEqual([true, false]);
    expect(p.requirements[1]).toMatchObject({ eventTitle: null, date: null });
    expect(p.rsvps).toEqual([2]);
  });

  it('error bodies become user-facing messages', async () => {
    const { api } = apiReturning(reply(load('error'), 403));
    await expect(api.signIn(1, { latitude: 0, longitude: 0 })).rejects.toMatchObject({
      message: 'You are too far from the event to sign in.',
      status: 403,
    });
  });

  it('accepts empty success bodies (204 logout, 200 rsvp)', async () => {
    await expect(apiReturning(reply(undefined, 204)).api.logout()).resolves.toBeUndefined();
    await expect(apiReturning(reply({ ok: true })).api.rsvp(1)).resolves.toBeUndefined();
  });
});

describe('the demo backend honours the same contract', () => {
  // Round-trip the demo's output through JSON (as a server would) and the wire schemas.
  const wire = (value: unknown) => JSON.parse(JSON.stringify(value));

  it('serves events and participation in the wire format', async () => {
    const api = createDemoApi();
    await api.login(DEMO_EMAIL, DEMO_PASSWORD);
    expect(eventsSchema.safeParse(wire(await api.events())).success).toBe(true);
    expect(participationSchema.safeParse(wire(await api.participation())).success).toBe(true);
    expect((await api.login(DEMO_EMAIL, DEMO_PASSWORD)).user).toBeDefined();
    expect(
      loginResponseSchema.safeParse(wire(await api.login(DEMO_EMAIL, DEMO_PASSWORD))).success,
    ).toBe(true);
  });

  it('fixtures and schemas agree on every field (no unknown or missing keys)', () => {
    const keys = (v: unknown) => Object.keys(v as object).sort();
    const [first] = load('events') as object[];
    expect(keys(first)).toEqual(keys(eventsSchema.element.shape));
    const participation = load('participation') as { requirements: object[] };
    expect(keys(participation)).toEqual(['requirements', 'rsvps']);
    expect(keys(participation.requirements[0])).toEqual(
      keys(participationSchema.shape.requirements.element.shape),
    );
  });
});
