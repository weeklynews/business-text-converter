import { createHash, timingSafeEqual } from "node:crypto";

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time comparison of UTF-8 strings via SHA-256 digests. */
export function verifyPassword(input: string, expected: string): boolean {
  const a = digest(input);
  const b = digest(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
