import { Redis } from '@upstash/redis';

/**
 * Upstash Redis (Vercel Marketplace). Without credentials (local dev) an in-memory store is used so
 * every route still works; data then lives only as long as the process.
 */
type Store = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  incr(key: string, ttlSeconds: number): Promise<number>;
};

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

function upstash(r: Redis): Store {
  return {
    get: (k) => r.get(k),
    async set(k, v, ttl) {
      if (ttl) await r.set(k, v, { ex: ttl });
      else await r.set(k, v);
    },
    async del(k) {
      await r.del(k);
    },
    async incr(k, ttl) {
      const n = await r.incr(k);
      if (n === 1) await r.expire(k, ttl);
      return n;
    },
  };
}

function memory(): Store {
  // Shared on globalThis: route handlers and pages are separate bundles with their own module instances.
  const g = globalThis as { __finageKv?: Map<string, { v: unknown; exp: number }> };
  const m = (g.__finageKv ??= new Map());
  const live = (k: string) => {
    const e = m.get(k);
    if (e && e.exp && e.exp < Date.now()) m.delete(k);
    return m.get(k);
  };
  return {
    async get<T>(k: string) {
      return (live(k)?.v as T) ?? null;
    },
    async set(k, v, ttl) {
      m.set(k, { v, exp: ttl ? Date.now() + ttl * 1000 : 0 });
    },
    async del(k) {
      m.delete(k);
    },
    async incr(k, ttl) {
      const n = ((live(k)?.v as number) ?? 0) + 1;
      m.set(k, { v: n, exp: live(k)?.exp || Date.now() + ttl * 1000 });
      return n;
    },
  };
}

export const hasRedis = Boolean(url && token);
export const kv: Store = hasRedis ? upstash(new Redis({ url: url!, token: token! })) : memory();
