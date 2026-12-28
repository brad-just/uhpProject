/**
 * Set EXPO_PUBLIC_API_URL (e.g. https://uhp.example.edu) to talk to a real backend.
 * Without it the app runs against the built-in demo backend.
 */
const raw = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

export const API_URL: string | null = raw ? raw : null;
export const DEMO_MODE = API_URL === null;
