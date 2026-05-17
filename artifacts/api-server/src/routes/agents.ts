import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router = Router();

const MOCK_AGENTS = [
  {
    id: "agent-1",
    name: "Ahmed Khan",
    email: "ahmed@ghardhoondo.pk",
    phone: "+92-300-1234567",
    avatar: null,
    city: "Lahore",
    agency: "Khan Properties",
    totalListings: 24,
    rating: 4.8,
    reviewCount: 47,
    createdAt: new Date(Date.now() - 86400000 * 365).toISOString(),
  },
  {
    id: "agent-2",
    name: "Sara Malik",
    email: "sara@ghardhoondo.pk",
    phone: "+92-321-9876543",
    avatar: null,
    city: "Karachi",
    agency: "Malik Real Estate",
    totalListings: 18,
    rating: 4.6,
    reviewCount: 31,
    createdAt: new Date(Date.now() - 86400000 * 200).toISOString(),
  },
  {
    id: "agent-3",
    name: "Bilal Chaudhry",
    email: "bilal@ghardhoondo.pk",
    phone: "+92-333-5556677",
    avatar: null,
    city: "Islamabad",
    agency: "Capital Properties",
    totalListings: 35,
    rating: 4.9,
    reviewCount: 62,
    createdAt: new Date(Date.now() - 86400000 * 500).toISOString(),
  },
  {
    id: "agent-4",
    name: "Zara Hussain",
    email: "zara@ghardhoondo.pk",
    phone: "+92-311-2223344",
    avatar: null,
    city: "Islamabad",
    agency: "Blue Area Realty",
    totalListings: 12,
    rating: 4.5,
    reviewCount: 19,
    createdAt: new Date(Date.now() - 86400000 * 150).toISOString(),
  },
];

router.get("/agents", async (req, res) => {
  const { city, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  if (!db) {
    let filtered = MOCK_AGENTS;
    if (city) filtered = filtered.filter((a) => a.city.toLowerCase() === city.toLowerCase());
    res.json({
      agents: filtered.slice(offset, offset + limitNum),
      total: filtered.length,
      page: pageNum,
      totalPages: Math.ceil(filtered.length / limitNum),
    });
    return;
  }

  try {
    const rows = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        phone: usersTable.phone,
        avatar: usersTable.avatar,
        city: usersTable.city,
        agency: usersTable.agency,
        createdAt: usersTable.createdAt,
        totalListings: sql<number>`0`,
        rating: sql<number>`0`,
        reviewCount: sql<number>`0`,
      })
      .from(usersTable)
      .where(eq(usersTable.role, "agent"))
      .orderBy(desc(usersTable.createdAt))
      .limit(limitNum)
      .offset(offset);

    res.json({ agents: rows, total: rows.length, page: pageNum, totalPages: 1 });
  } catch (err) {
    req.log.error({ err }, "List agents failed");
    res.json({
      agents: MOCK_AGENTS.slice(offset, offset + limitNum),
      total: MOCK_AGENTS.length,
      page: pageNum,
      totalPages: Math.ceil(MOCK_AGENTS.length / limitNum),
    });
  }
});

router.get("/agents/:id", async (req, res) => {
  const { id } = req.params;

  if (!db) {
    const agent = MOCK_AGENTS.find((a) => a.id === id);
    if (!agent) {
      res.status(404).json({ message: "Agent not found" });
      return;
    }
    res.json(agent);
    return;
  }

  try {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ message: "Agent not found" });
      return;
    }

    const u = rows[0];
    res.json({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      avatar: u.avatar,
      city: u.city,
      agency: u.agency,
      totalListings: 0,
      rating: 0,
      reviewCount: 0,
      createdAt: u.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Get agent failed");
    res.status(500).json({ message: "Failed to fetch agent" });
  }
});

export default router;
