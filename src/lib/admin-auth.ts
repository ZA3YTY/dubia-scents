import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ds_admin";

// Set ADMIN_PASSWORD in the environment for production. The fallback only exists so the
// dashboard is reachable in a fresh preview; change it before going live.
export function adminPassword() {
  return process.env.ADMIN_PASSWORD || "dubaiscents2026";
}

export function adminToken() {
  return createHash("sha256").update(`dubai-scents::${adminPassword()}`).digest("hex");
}

export function verifyPassword(input: string) {
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(adminPassword()).digest();
  return timingSafeEqual(a, b);
}

export async function isAdmin() {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === adminToken();
}
