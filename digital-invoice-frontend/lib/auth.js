import { jwtVerify } from "jose";
import { cookies } from "next/headers";

// Koi fallback secret nahi. Agar JWT_SECRET set nahi to koi token valid nahi
// hoga (taake kisi ka forged token accept na ho).
const secret = process.env.JWT_SECRET;
const encodedKey = secret && secret.length >= 32 ? new TextEncoder().encode(secret) : null;

export const COOKIE_NAME = "token";

// Tokens are issued by the backend (see digital-invoice-backend/utils/jwt.js).
// The frontend only ever verifies them — it never signs one — so both
// apps must share the same JWT_SECRET.
export async function verifyToken(token) {
  if (!encodedKey) return null;
  try {
    const { payload } = await jwtVerify(token, encodedKey, { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

// For use inside Server Components (relies on next/headers cookies()).
export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}
