import 'dotenv/config';
import pThrottle from 'p-throttle';

export const BASE_URL   = process.env.BASE_URL   ?? '';
export const AUTH_HEADER = process.env.AUTH_HEADER ?? '';
export const TIMEOUT_MS = 60_000;
export const ITERATIONS = 50;
export const THROTTLE   = {
  limit:    Number(process.env.THROTTLE_LIMIT    ?? 5),
  interval: Number(process.env.THROTTLE_INTERVAL ?? 1000),
};

export type Result = { status: 'ok', data: any } | { status: '404' } | { status: 'fail'; error: string };

export const post = pThrottle(THROTTLE)(async (url: string, body: unknown): Promise<Result> => {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: AUTH_HEADER
        ? { 'Content-Type': 'application/json', Authorization: AUTH_HEADER }
        : { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404) return { status: '404' };
    if (!res.ok)            return { status: 'fail', error: `HTTP ${res.status}` };
    const data = await res.json();
    return { status: 'ok', data };
  } catch (err: any) {
    return { status: 'fail', error: err.code ?? err.name ?? '?' };
  }
});
