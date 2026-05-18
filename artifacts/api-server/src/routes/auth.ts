import { Router } from "express";
import bcrypt from "bcrypt";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { generateToken } from "../middlewares/auth";

const router = Router();

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

router.post("/auth/signup", async (req, res) => {
  const { name, email, password, phone } = req.body as {
    name: string;
    email: string;
    password: string;
    phone?: string;
  };

  if (!name || !email || !password) {
    res.status(400).json({ message: "Name, email and password are required" });
    return;
  }

  try {
    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const id = generateId();

    await db.insert(usersTable).values({
      id,
      name,
      email,
      passwordHash,
      phone: phone ?? null,
      role: "buyer",
    });

    const token = generateToken(id, "buyer");
    res.cookie("auth_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      user: { id, name, email, phone, role: "buyer" },
    });
  } catch (err) {
    req.log.error({ err }, "Register failed");
    res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  try {
    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (users.length === 0) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const user = users[0];
    const valid = await bcrypt.compare(password, user.passwordHash);

    if (!valid) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    await db
      .update(usersTable)
      .set({ lastLoginAt: new Date() })
      .where(eq(usersTable.id, user.id));

    const token = generateToken(user.id, user.role);
    res.cookie("auth_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        city: user.city,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Login failed");
    res.status(500).json({ message: "Login failed" });
  }
});

router.get("/auth/me", async (req, res) => {
  try {
    const authHeader = req.headers["authorization"];
    const bearerToken = authHeader?.split(" ")[1];
    const cookieToken = typeof req.cookies?.auth_token === "string" ? req.cookies.auth_token : undefined;
    const token = bearerToken || cookieToken;

    if (!token) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET ?? "ghardhoondo-dev-secret") as {
      userId: string;
      role: string;
    };

    const rows = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
    const user = rows[0];

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      city: user.city,
    });
  } catch (err) {
    req.log.error({ err }, "Me lookup failed");
    res.status(401).json({ message: "Invalid or expired token" });
  }
});

export default router;
