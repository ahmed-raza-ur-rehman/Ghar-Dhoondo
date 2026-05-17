import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticateToken, type AuthRequest } from "../middlewares/auth";

const router = Router();

router.get("/user/profile", authenticateToken, async (req: AuthRequest, res) => {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!db) {
    res.status(503).json({ message: "Database not configured" });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, req.userId))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const u = rows[0];
    res.json({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      avatar: u.avatar,
      role: u.role,
      city: u.city,
      createdAt: u.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Get profile failed");
    res.status(500).json({ message: "Failed to fetch profile" });
  }
});

router.put("/user/profile", authenticateToken, async (req: AuthRequest, res) => {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!db) {
    res.status(503).json({ message: "Database not configured" });
    return;
  }

  const { name, phone, city, avatar } = req.body as {
    name?: string;
    phone?: string;
    city?: string;
    avatar?: string;
  };

  try {
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (city !== undefined) updates.city = city;
    if (avatar !== undefined) updates.avatar = avatar;

    await db.update(usersTable).set(updates).where(eq(usersTable.id, req.userId));

    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, req.userId))
      .limit(1);

    const u = rows[0];
    res.json({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      avatar: u.avatar,
      role: u.role,
      city: u.city,
      createdAt: u.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Update profile failed");
    res.status(500).json({ message: "Failed to update profile" });
  }
});

export default router;
