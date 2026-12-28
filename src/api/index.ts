import { API_URL } from '@/config';

import { createHttpApi } from './client';
import { createDemoApi } from './demo';
import type { UhpApi } from './types';

export function createApi(getToken: () => string | null, onUnauthorized: () => void): UhpApi {
  return API_URL ? createHttpApi({ baseUrl: API_URL, getToken, onUnauthorized }) : createDemoApi();
}
