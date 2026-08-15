export function makeRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string): boolean => {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    return true;
  };
}

export const userChatLimiter = makeRateLimiter(10, 60_000);
export const adminChatLimiter = makeRateLimiter(30, 60_000);

export function getClientIp(request: Headers): string {
  const fwd = request.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.get("x-real-ip") || request.get("cf-connecting-ip") || "unknown";
}