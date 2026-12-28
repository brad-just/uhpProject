import { z } from 'zod';

import { REQUIREMENTS, type RequirementStatus } from '@/lib/participation';
import type { Coords } from '@/lib/geo';

/** Wire formats (see docs/api.md). Timestamps are ISO-8601 UTC strings. */

const isoDate = z.iso.datetime({ offset: true }).transform((s) => new Date(s));

export const eventSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  description: z.string().default(''),
  requirement: z.enum(REQUIREMENTS),
  location: z.string().default(''),
  startsAt: isoDate,
  endsAt: isoDate,
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  radiusM: z.number().positive(),
});
export type UhpEvent = z.infer<typeof eventSchema>;

export const userSchema = z.object({
  id: z.number().int(),
  email: z.string(),
  name: z.string(),
});
export type User = z.infer<typeof userSchema>;

export const loginResponseSchema = z.object({ token: z.string().min(1), user: userSchema });
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const participationSchema = z.object({
  requirements: z.array(
    z.object({
      requirement: z.enum(REQUIREMENTS),
      complete: z.boolean(),
      eventTitle: z.string().nullable(),
      date: isoDate.nullable(),
    }),
  ),
  rsvps: z.array(z.number().int()),
});
export type Participation = {
  requirements: RequirementStatus[];
  rsvps: number[];
};

export const eventsSchema = z.array(eventSchema);

/** Everything the app needs from a backend. Implemented by the HTTP client and the demo backend. */
export interface UhpApi {
  login(email: string, password: string): Promise<LoginResponse>;
  logout(): Promise<void>;
  events(): Promise<UhpEvent[]>;
  participation(): Promise<Participation>;
  rsvp(eventId: number): Promise<void>;
  signIn(eventId: number, coords: Coords): Promise<void>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
