import { LRUCache } from 'lru-cache';
import ipaddr from 'ipaddr.js';

// IPv4 keys on the full address. IPv6 keys on the /64 prefix to prevent rotation.
export const normalizeClientKey = (ip: string): string => {
  if (!ipaddr.isValid(ip)) return ip;

  const addr = ipaddr.parse(ip);
  if (addr.kind() === 'ipv4') return addr.toString();

  const v6 = addr as ipaddr.IPv6;
  if (v6.isIPv4MappedAddress()) return v6.toIPv4Address().toString();

  const network = new ipaddr.IPv6([...v6.parts.slice(0, 4), 0, 0, 0, 0]);
  return `${network.toString()}/64`;
};

type Bucket = { windowStart: number; current: number; previous: number };

// Sliding-window counter.
export class SlidingWindowRateLimiter {
  private readonly cache: LRUCache<string, Bucket>;

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    maxKeys: number,
  ) {
    this.cache = new LRUCache({ max: maxKeys, ttl: windowMs * 2 });
  }

  allow(key: string, now: number): boolean {
    let bucket = this.cache.get(key);

    if (!bucket) {
      bucket = { windowStart: now, current: 0, previous: 0 };
    } else {
      const elapsedWindows = Math.floor((now - bucket.windowStart) / this.windowMs);
      if (elapsedWindows === 1) {
        bucket = { windowStart: bucket.windowStart + this.windowMs, previous: bucket.current, current: 0 };
      } else if (elapsedWindows >= 2) {
        bucket = { windowStart: now, previous: 0, current: 0 };
      }
    }

    bucket.current += 1;

    const elapsedFraction = (now - bucket.windowStart) / this.windowMs;
    const estimated = bucket.previous * (1 - elapsedFraction) + bucket.current;

    this.cache.set(key, bucket);

    return estimated <= this.limit;
  }
}
