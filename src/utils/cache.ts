const MAX_ENTRIES = 10;

// A Map keeps insertion order, so re-inserting an entry when it is used
// leaves the least recently used one first.
export function readCache<T>(cache: Map<string, T>, key: string): T | undefined {
  const value = cache.get(key);
  if (value !== undefined) {
    cache.delete(key);
    cache.set(key, value);
  }
  return value;
}

export function writeCache<T>(cache: Map<string, T>, key: string, value: T) {
  cache.set(key, value);
  if (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
}
