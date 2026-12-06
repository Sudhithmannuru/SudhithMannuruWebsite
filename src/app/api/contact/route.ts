import { siteConfig } from "@/data/site";
import { allowContact, clientIp, isSameOrigin, readContact } from "@/lib/contact";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAX_BODY = 12_000;

function json(body: Record<string, unknown>, status = 200, extra?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extra,
    },
  });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_BODY) {
    return json({ error: "Message is too large." }, 413);
  }

  if (!isSameOrigin(request)) {
    return json({ error: "Request was blocked." }, 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ error: "Invalid request." }, 415);
  }

  const limit = allowContact(clientIp(request));
  if (!limit.ok) {
    return json(
      { error: "Too many messages. Please wait a few minutes and try again." },
      429,
      { "Retry-After": String(limit.retryAfter) },
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return json({ error: "Message is too large." }, 413);
  }

  let payload: {
    name?: unknown;
    email?: unknown;
    message?: unknown;
    website?: unknown;
  };
  try {
    payload = JSON.parse(raw) as typeof payload;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const contact = readContact(payload);
  if ("error" in contact) {
    return json({ error: contact.error }, 400);
  }
  if (contact.honeypot) {
    return json({ ok: true });
  }

  const body = new FormData();
  body.append("name", contact.name);
  body.append("email", contact.email);
  body.append("message", contact.message);
  body.append("_subject", `Portfolio message from ${contact.name}`);
  body.append("_template", "table");
  body.append("_captcha", "false");
  body.append("_replyto", contact.email);

  let response: Response;
  try {
    response = await fetch(`https://formsubmit.co/ajax/${siteConfig.email}`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return json(
      { error: "The message could not be sent. Try emailing me directly." },
      502,
    );
  }

  const result = (await response.json().catch(() => null)) as
    | { success?: string | boolean; message?: string }
    | null;

  const text = `${result?.message ?? ""}`.toLowerCase();
  if (text.includes("activation") || text.includes("activate")) {
    return json({ ok: true, activation: true });
  }

  if (!response.ok || result?.success === "false" || result?.success === false) {
    return json(
      { error: "The message could not be sent. Try emailing me directly." },
      502,
    );
  }

  return json({ ok: true });
}
