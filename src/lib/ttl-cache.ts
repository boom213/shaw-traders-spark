/**
 * Tiny in-memory cache for one public, read-only value. Lives inside a single
 * server instance, so it only saves database trips for repeat visitors; it is
 * never shared with staff screens. Only settled values are shared: Workers
 * cannot settle another request's promise after its owner ends. Failed loads
 * are not kept, and `keep` can refuse to store a suspicious result.
 */
export function createTtlCache<T>(ttlMs: number, now: () => number = Date.now) {
  let value: { data: T; expires: number } | null = null;
  return {
    async get(load: () => Promise<T>, keep: (data: T) => boolean = () => true): Promise<T> {
      if (value && value.expires > now()) return value.data;
      const data = await load();
      value = keep(data) ? { data, expires: now() + ttlMs } : null;
      return data;
    },
    clear() {
      value = null;
    },
  };
}
