/**
 * Thin fetch wrapper that prepends the configured Pi URL and standardises
 * JSON parsing + error reporting. Every endpoint module in src/api/ uses this.
 */

import { usePiStore } from '../store/piStore';

export class ApiError extends Error {
  constructor(public status: number, public detail: unknown, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

function joinUrl(base: string, path: string): string {
  const trimmed = base.replace(/\/+$/, '');
  const tail = path.startsWith('/') ? path : `/${path}`;
  return `${trimmed}${tail}`;
}

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: Record<string, unknown> | undefined;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const piUrl = usePiStore.getState().piUrl;
  const url = joinUrl(piUrl, path);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 15000);
  // Chain caller-supplied signal if any.
  opts.signal?.addEventListener('abort', () => controller.abort());
  try {
    const res = await fetch(url, {
      method: opts.method ?? 'GET',
      headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal: controller.signal,
    });
    const text = await res.text();
    const data = text.length > 0 ? safeParse(text) : null;
    if (!res.ok) {
      throw new ApiError(res.status, data, `${res.status} ${path}`);
    }
    return data as T;
  } finally {
    clearTimeout(timeout);
  }
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function buildStreamUrl(path: string): string {
  return joinUrl(usePiStore.getState().piUrl, path);
}
