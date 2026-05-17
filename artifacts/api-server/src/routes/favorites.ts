import { Router } from "express";
import { db, favoritesTable, propertiesTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticateToken, type AuthRequest } from "../middlewares/auth";

const router = Router();

router.get("/favorites", authenticateToken, async (req: AuthRequest, res) => {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!db) {
    res.json([]);
    return;
  }

  try {
    const rows = await db
      .select({ property: propertiesTable, agent: usersTable })
      .from(favoritesTable)
      .innerJoin(propertiesTable, eq(favoritesTable.propertyId, propertiesTable.id))
      .leftJoin(usersTable, eq(propertiesTable.agentId, usersTable.id))
      .where(eq(favoritesTable.userId, req.userId));

    res.json(
      rows.map(({ property, agent }) => ({
        ...property,
        agentName: agent?.name,
        agentPhone: agent?.phone,
        agentAvatar: agent?.avatar,
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Get favorites failed");
    res.status(500).json({ message: "Failed to fetch favorites" });
  }
});

router.post("/favorites", authenticateToken, async (req: AuthRequest, res) => {
  const { propertyId } = req.body as { propertyId: string };

  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!propertyId) {
    res.status(400).json({ message: "propertyId is required" });
    return;
  }

  if (!db) {
    res.status(503).json({ message: "Database not configured" });
    return;
  }

  try {
    await db
      .insert(favoritesTable)
      .values({ userId: req.userId, propertyId })
      .onConflictDoNothing();

    res.status(201).json({ message: "Added to favorites" });
  } catch (err) {
    req.log.error({ err }, "Add favorite failed");
    res.status(500).json({ message: "Failed to add favorite" });
  }
});

router.delete(
  "/favorites/:propertyId",
  authenticateToken,
  async (req: AuthRequest, res) => {
    const { propertyId } = req.params;

    if (!req.userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!db) {
      res.status(503).json({ message: "Database not configured" });
      return;
    }

    try {
      await db
        .delete(favoritesTable)
        .where(
          and(
            eq(favoritesTable.userId, req.userId),
            eq(favoritesTable.propertyId, propertyId),
          ),
        );

      res.json({ message: "Removed from favorites" });
    } catch (err) {
      req.log.error({ err }, "Remove favorite failed");
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  },
);

export default router;
