import { verifyToken } from "../utils/jwt.js";
import User from "../models/User.js";

// Token ke saath DB se user bhi check hota hai: disabled user ka purana token bhi kaam nahi karta,
// aur role change foran lagta hai (7 din ka wait nahi).
export async function protect(req, res, next) {
  const token = req.cookies?.token;
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    return res.status(401).json({ success: false, error: "Not authenticated" });
  }

  try {
    const user = await User.findById(payload.id).select("name email role active").lean();
    if (!user || user.active === false) {
      return res.status(401).json({ success: false, error: "Not authenticated" });
    }
    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ success: false, error: "Admins only" });
  }
  next();
}
