import { useEffect, useRef, useState } from 'react';
import { getJson } from '../api';
import { readCache, writeCache } from '../utils/cache';

const DEBOUNCE_MS = 400;

type FetchState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

type Result<T> = { url: string; state: FetchState<T> };

// Pass a null url when there is nothing to fetch.
// parse and cache must keep the same identity between renders, so define them outside components.
export function useFetch<T>(
  url: string | null,
  parse: (body: unknown) => T,
  cache: Map<string, T>,
): { state: FetchState<T>; retry: () => void } {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const skipDebounce = useRef(true);

  useEffect(() => {
    if (url === null) {
      skipDebounce.current = false;
      return;
    }

    const cached = readCache(cache, url);
    if (cached !== undefined) {
      skipDebounce.current = false;
      setResult({ url, state: { status: 'success', data: cached } });
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    async function load(url: string) {
      skipDebounce.current = false;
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

    const timer = setTimeout(load, skipDebounce.current ? 0 : DEBOUNCE_MS, url);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, parse, cache, attempt]);

  function retry() {
    skipDebounce.current = true;
    setResult(null);
    setAttempt((current) => current + 1);
  }

  if (url === null) return { state: { status: 'idle' }, retry };
  // A result for any other URL is out of date, so report loading until the new one arrives.
  if (result?.url !== url) return { state: { status: 'loading' }, retry };
  return { state: result.state, retry };
}
