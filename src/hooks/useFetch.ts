import { useEffect, useState } from 'react';
import { getJson } from '../api';
import { readCache, writeCache } from '../utils/cache';

const DEBOUNCE_MS = 400;

type FetchState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

type Result<T> = { url: string; state: FetchState<T> };

// parse and cache must keep the same identity between renders, so define them outside components.
export function useFetch<T>(
  url: string,
  parse: (body: unknown) => T,
  cache: Map<string, T>,
): { state: FetchState<T>; retry: () => void } {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const cached = readCache(cache, url);
    if (cached !== undefined) {
      setResult({ url, state: { status: 'success', data: cached } });
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const data = parse(await getJson(url, signal));
        if (signal.aborted) return;
        writeCache(cache, url, data);
        setResult({ url, state: { status: 'success', data } });
      } catch (error) {
        if (signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        setResult({ url, state: { status: 'error', message } });
      }
    }

    const timer = setTimeout(load, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, parse, cache, attempt]);

  function retry() {
    setResult(null);
    setAttempt((current) => current + 1);
  }

  // A result for any other URL is out of date, so report loading until the new one arrives.
  const state: FetchState<T> = result?.url === url ? result.state : { status: 'loading' };
  return { state, retry };
}
