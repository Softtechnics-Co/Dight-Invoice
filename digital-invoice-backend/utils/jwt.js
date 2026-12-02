import jwt from "jsonwebtoken";

// JWT_SECRET ke bagair app start hi nahi hogi (fail-fast). Kamzor/short
// secret bhi reject karte hain taake brute-force asaan na ho.
const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) {
  throw new Error("JWT_SECRET .env mein missing hai ya 32 characters se chhota hai.");
}

const ALGORITHM = "HS256";

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { algorithm: ALGORITHM, expiresIn: "7d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET, { algorithms: [ALGORITHM] });
  } catch {
    return null;
  }
}
