import { z } from 'zod';

import type { Coords } from '@/lib/geo';

import {
  ApiError,
  eventsSchema,
  loginResponseSchema,
  participationSchema,
  type Participation,
  type UhpApi,
} from './types';

interface ClientOptions {
  baseUrl: string;
  getToken: () => string | null;
  /** Called when the server rejects the token, so the app can sign the user out. */
  onUnauthorized?: () => void;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export function createHttpApi(opts: ClientOptions): UhpApi {
  const { baseUrl, getToken, onUnauthorized, timeoutMs = 10_000 } = opts;
  const doFetch = opts.fetchImpl ?? fetch;

  async function send(method: 'GET' | 'POST', path: string, body?: unknown): Promise<Response> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res: Response;
    try {
      res = await doFetch(`${baseUrl}/api/v1${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      const timedOut = err instanceof Error && err.name === 'AbortError';
      throw new ApiError(
        timedOut ? 'The server took too long to respond.' : 'Could not reach the server.',
        null,
      );
    } finally {
      clearTimeout(timer);
    }

    if (!res.ok) {
      if (res.status === 401 && token) onUnauthorized?.();
      const detail = await res
        .json()
        .then((j: unknown) => z.object({ error: z.string() }).safeParse(j).data?.error ?? null)
        .catch(() => null);
      throw new ApiError(detail ?? `Request failed (${res.status}).`, res.status);
    }
    return res;
  }

  async function request<S extends z.ZodType>(
    method: 'GET' | 'POST',
    path: string,
    schema: S,
    body?: unknown,
  ): Promise<z.output<S>> {
    const res = await send(method, path, body);
    const parsed = schema.safeParse(await res.json().catch(() => undefined));
    if (!parsed.success) throw new ApiError('Unexpected response from the server.', res.status);
    return parsed.data;
  }

  async function command(path: string, body?: unknown): Promise<void> {
    await send('POST', path, body);
  }

  return {
    login: (email, password) =>
      request('POST', '/auth/login', loginResponseSchema, { email, password }),
    logout: () => command('/auth/logout'),
    events: () => request('GET', '/events', eventsSchema),
    participation: (): Promise<Participation> =>
      request('GET', '/me/participation', participationSchema),
    rsvp: (id) => command(`/events/${id}/rsvp`),
    signIn: (id, coords: Coords) => command(`/events/${id}/sign-in`, coords),
  };
}
