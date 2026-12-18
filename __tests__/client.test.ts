import { createHttpApi } from '@/api/client';
import { ApiError } from '@/api/types';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function setup(response: Response | Error, token: string | null = 'tok') {
  const fetchImpl = jest.fn<Promise<Response>, Parameters<typeof fetch>>(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  const onUnauthorized = jest.fn();
  const api = createHttpApi({
    baseUrl: 'https://uhp.test',
    getToken: () => token,
    onUnauthorized,
    fetchImpl: fetchImpl as unknown as typeof fetch,
  });
  return { api, fetchImpl, onUnauthorized };
}

describe('http client', () => {
  it('parses events and converts timestamps to Dates', async () => {
    const { api, fetchImpl } = setup(
      json([
        {
          id: 1,
          title: 'Mixer',
          requirement: 'UHP',
          startsAt: '2026-11-15T19:00:00Z',
          endsAt: '2026-11-15T21:00:00Z',
          latitude: null,
          longitude: null,
          radiusM: 150,
        },
      ]),
    );
    const [event] = await api.events();
    expect(event?.startsAt).toBeInstanceOf(Date);
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe('https://uhp.test/api/v1/events');
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer tok');
  });

  it('sends coordinates as JSON when signing in', async () => {
    const { api, fetchImpl } = setup(json({ ok: true }));
    await api.signIn(7, { latitude: 1, longitude: 2 });
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe('https://uhp.test/api/v1/events/7/sign-in');
    expect(init?.body).toBe(JSON.stringify({ latitude: 1, longitude: 2 }));
  });

  it('surfaces the server error message', async () => {
    const { api } = setup(json({ error: 'You are too far from the event to sign in.' }, 403));
    await expect(api.signIn(1, { latitude: 0, longitude: 0 })).rejects.toMatchObject({
      message: 'You are too far from the event to sign in.',
      status: 403,
    });
  });

  it('signs the user out when the token is rejected', async () => {
    const { api, onUnauthorized } = setup(json({ error: 'Not signed in' }, 401));
    await expect(api.participation()).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not treat a failed login as an expired session', async () => {
    const { api, onUnauthorized } = setup(json({ error: 'Invalid email or password.' }, 401), null);
    await expect(api.login('a@b.c', 'x')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('rejects malformed responses instead of passing them on', async () => {
    const { api } = setup(json([{ id: 'nope' }]));
    await expect(api.events()).rejects.toMatchObject({
      message: 'Unexpected response from the server.',
    });
  });

  it('reports network failures plainly', async () => {
    const { api } = setup(new TypeError('Network request failed'));
    await expect(api.events()).rejects.toMatchObject({
      message: 'Could not reach the server.',
      status: null,
    });
  });
});
