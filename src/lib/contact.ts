type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function clientIp(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 80);
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return (first || "unknown").slice(0, 80);
}

export function allowContact(ip: string) {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    if (buckets.size > 5000) buckets.clear();
  }

  const current = buckets.get(ip);
  if (!current || current.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true as const, retryAfter: 0 };
  }

  if (current.count >= LIMIT) {
    return {
      ok: false as const,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { ok: true as const, retryAfter: 0 };
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function stripControls(value: string) {
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim();
}

export function readContact(payload: {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown;
}) {
  const website = typeof payload.website === "string" ? payload.website.trim() : "";
  if (website) return { honeypot: true as const };

  const name = typeof payload.name === "string" ? stripControls(payload.name) : "";
  const email = typeof payload.email === "string" ? stripControls(payload.email) : "";
  const message =
    typeof payload.message === "string"
      ? payload.message.replace(/\u0000/g, "").trim()
      : "";

  if (name.length < 2 || name.length > 120) {
    return { error: "Please enter your name." };
  }

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "Please enter a valid email." };
  }

  if (message.length < 8 || message.length > 4000) {
    return { error: "Please write a slightly longer message." };
  }

  return { honeypot: false as const, name, email, message };
}
