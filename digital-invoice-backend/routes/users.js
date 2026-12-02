import { Router } from "express";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { logAudit } from "../utils/audit.js";

const router = Router();
router.use(protect);

const safe = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  active: u.active !== false,
  createdAt: u.createdAt,
});

const MIN_PASSWORD = 8;

async function activeAdminCount(excludeId) {
  const filter = { role: "admin", active: { $ne: false } };
  if (excludeId) filter._id = { $ne: excludeId };
  return User.countDocuments(filter);
}

// POST /api/users/me/password -> koi bhi logged-in user apna password badal sakta hai
router.post("/me/password", async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD) {
      return res.status(400).json({ success: false, error: `Naya password kam az kam ${MIN_PASSWORD} characters ka ho.` });
    }
    const user = await User.findById(req.user.id);
    if (!user || !(await user.comparePassword(String(currentPassword || "")))) {
      return res.status(400).json({ success: false, error: "Current password galat hai." });
    }
    user.password = newPassword; // pre-save hook hash karega
    await user.save();
    await logAudit(req, "update", "User", user._id, `${user.email}: password changed`);
    res.json({ success: true });
  } catch {
    res.status(400).json({ success: false, error: "Invalid request" });
  }
});

// Baaqi sab routes sirf admin ke liye
router.use(adminOnly);

// GET /api/users
router.get("/", async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: users.map(safe) });
  } catch {
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// PATCH /api/users/:id  -> { name?, role?, active? }
router.patch("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: "User not found" });

    const { name, role, active } = req.body || {};
    const isSelf = String(user._id) === req.user.id;
    const demoting = role !== undefined && role !== "admin" && user.role === "admin";
    const disabling = active === false && user.active !== false;

    if (isSelf && (demoting || disabling)) {
      return res.status(400).json({ success: false, error: "Apna role ya status khud change nahi kar sakte." });
    }
    if ((demoting || disabling) && user.role === "admin" && user.active !== false) {
      if ((await activeAdminCount(user._id)) === 0) {
        return res.status(400).json({ success: false, error: "Kam az kam ek active admin zaroori hai." });
      }
    }

    const changes = [];
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ success: false, error: "Name khali nahi ho sakta." });
      user.name = String(name).trim();
      changes.push("name");
    }
    if (role !== undefined) {
      if (!["admin", "staff"].includes(role)) return res.status(400).json({ success: false, error: "Role admin ya staff hona chahiye." });
      user.role = role;
      changes.push(`role=${role}`);
    }
    if (active !== undefined) {
      user.active = Boolean(active);
      changes.push(`active=${user.active}`);
    }

    await user.save();
    await logAudit(req, "update", "User", user._id, `${user.email}: ${changes.join(", ")}`);
    res.json({ success: true, data: safe(user) });
  } catch {
    res.status(400).json({ success: false, error: "Invalid request" });
  }
});

// POST /api/users/:id/reset-password -> admin kisi bhi user ka password reset kare
router.post("/:id/reset-password", async (req, res) => {
  try {
    const { newPassword } = req.body || {};
    if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD) {
      return res.status(400).json({ success: false, error: `Password kam az kam ${MIN_PASSWORD} characters ka ho.` });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: "User not found" });
    user.password = newPassword;
    await user.save();
    await logAudit(req, "update", "User", user._id, `${user.email}: password reset by admin`);
    res.json({ success: true });
  } catch {
    res.status(400).json({ success: false, error: "Invalid request" });
  }
});

// DELETE /api/users/:id
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: "User not found" });
    if (String(user._id) === req.user.id) {
      return res.status(400).json({ success: false, error: "Apna account khud delete nahi kar sakte." });
    }
    if (user.role === "admin" && user.active !== false && (await activeAdminCount(user._id)) === 0) {
      return res.status(400).json({ success: false, error: "Kam az kam ek active admin zaroori hai." });
    }
    await user.deleteOne();
    await logAudit(req, "delete", "User", user._id, user.email);
    res.json({ success: true, data: { id: req.params.id } });
  } catch {
    res.status(400).json({ success: false, error: "Invalid request" });
  }
});

export default router;
