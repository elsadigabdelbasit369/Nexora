import { NextResponse } from "next/server";

export function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** يعيد null إذا لم يكن الجسم كائن JSON صالحاً */
export async function readJsonObject(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

export function serverError(context: string, error: unknown, fallback: string) {
  console.error(context, error);
  if (error instanceof Error && error.message.includes("DATABASE_URL")) {
    return jsonError("DATABASE_URL غير مضبوط", 503);
  }
  return jsonError(fallback, 500);
}

/**
 * تحديد معدل بسيط في الذاكرة: حماية أولية فقط.
 * لا يُشارك بين الخوادم ويُصفّر عند إعادة التشغيل.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(
  request: Request,
  bucket: string,
  limit: number,
  windowMs: number
): boolean {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `${bucket}:${ip}`;
  const now = Date.now();

  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }

  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}