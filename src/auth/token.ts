import { createApi } from '@/api';
import type { UhpApi } from '@/api/types';

/**
 * Holds the in-memory bearer token and the single API instance for the app. Kept outside React so
 * the HTTP client can read the latest token without being recreated on every render.
 */
let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export const setToken = (value: string | null) => {
  token = value;
};

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

export const api: UhpApi = createApi(
  () => token,
  () => onUnauthorized?.(),
);
