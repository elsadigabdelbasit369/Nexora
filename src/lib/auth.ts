import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** الترويسة المطلوبة: Authorization: Bearer <REVIEW_ADMIN_SECRET> */
export function isControllerAuthorized(
  request: Request,
  secret: string
): boolean {
  // بلا سر قوي (16 حرفاً على الأقل) لا يُسمح لأحد
  if (secret.length < 16) return false;
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) return false;
  return timingSafeEqual(digest(header.slice(7)), digest(secret));
}