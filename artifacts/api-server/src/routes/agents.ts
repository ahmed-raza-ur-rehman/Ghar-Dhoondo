import { Router } from "express";
import { db, usersTable, agentsTable, propertiesTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router = Router();

router.get("/agents", async (req, res) => {
  const { city, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  try {
    const rows = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        phone: usersTable.phone,
        avatar: usersTable.avatar,
        city: usersTable.city,
        createdAt: usersTable.createdAt,
        agencyName: agentsTable.agencyName,
        isVerifiedAgent: agentsTable.isVerifiedAgent,
        yearsExperience: agentsTable.yearsExperience,
        avgRating: agentsTable.avgRating,
        totalReviews: agentsTable.totalReviews,
        totalListings: agentsTable.totalListings,
        bio: agentsTable.bio,
      })
      .from(usersTable)
      .innerJoin(agentsTable, eq(agentsTable.userId, usersTable.id))
      .where(city ? eq(usersTable.city, city) : sql`true`)
      .orderBy(desc(agentsTable.totalListings))
      .limit(limitNum)
      .offset(offset);

    const countRows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(usersTable)
      .innerJoin(agentsTable, eq(agentsTable.userId, usersTable.id))
      .where(city ? eq(usersTable.city, city) : sql`true`);

    const total = countRows[0]?.count ?? 0;

    res.json({
      agents: rows,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    req.log.error({ err }, "List agents failed");
    res.status(500).json({ message: "Failed to fetch agents" });
  }
});

router.get("/agents/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const rows = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        phone: usersTable.phone,
        avatar: usersTable.avatar,
        city: usersTable.city,
        createdAt: usersTable.createdAt,
        agencyName: agentsTable.agencyName,
        isVerifiedAgent: agentsTable.isVerifiedAgent,
        yearsExperience: agentsTable.yearsExperience,
        avgRating: agentsTable.avgRating,
        totalReviews: agentsTable.totalReviews,
        totalListings: agentsTable.totalListings,
        bio: agentsTable.bio,
        licenseNumber: agentsTable.licenseNumber,
        commissionRate: agentsTable.commissionRate,
      })
      .from(usersTable)
      .innerJoin(agentsTable, eq(agentsTable.userId, usersTable.id))
      .where(eq(usersTable.id, id))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ message: "Agent not found" });
      return;
    }

    const agentProps = await db
      .select({
        id: propertiesTable.id,
        title: propertiesTable.title,
        price: propertiesTable.price,
        priceDisplay: propertiesTable.priceDisplay,
        type: propertiesTable.type,
        city: propertiesTable.city,
        area: propertiesTable.area,
        bedrooms: propertiesTable.bedrooms,
        mainImageUrl: propertiesTable.mainImageUrl,
        createdAt: propertiesTable.createdAt,
      })
      .from(propertiesTable)
      .where(eq(propertiesTable.agentId, id))
      .orderBy(desc(propertiesTable.createdAt))
      .limit(10);

    res.json({ ...rows[0], listings: agentProps });
  } catch (err) {
    req.log.error({ err }, "Get agent failed");
    res.status(500).json({ message: "Failed to fetch agent" });
  }
});

export default router;
