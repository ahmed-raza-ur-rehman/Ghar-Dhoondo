import { Router } from "express";
import { db, propertiesTable, usersTable } from "@workspace/db";
import { eq, desc, and, gte, lte, sql, ilike } from "drizzle-orm";
import { authenticateToken, type AuthRequest } from "../middlewares/auth";

const router = Router();

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatPKR(amount: number): string {
  if (amount >= 10_000_000) {
    const crore = amount / 10_000_000;
    return `PKR ${crore % 1 === 0 ? crore : crore.toFixed(2)} Crore`;
  }
  if (amount >= 100_000) {
    const lakh = amount / 100_000;
    return `PKR ${lakh % 1 === 0 ? lakh : lakh.toFixed(1)} Lakh`;
  }
  return `PKR ${amount.toLocaleString()}`;
}

router.get("/properties/featured", async (req, res) => {
  const limit = parseInt(String(req.query.limit ?? "10"));

  try {
    const rows = await db
      .select({
        id: propertiesTable.id,
        title: propertiesTable.title,
        description: propertiesTable.description,
        price: propertiesTable.price,
        priceDisplay: propertiesTable.priceDisplay,
        type: propertiesTable.type,
        listingType: propertiesTable.listingType,
        city: propertiesTable.city,
        area: propertiesTable.area,
        bedrooms: propertiesTable.bedrooms,
        bathrooms: propertiesTable.bathrooms,
        areaMarla: propertiesTable.areaMarla,
        areaSqft: propertiesTable.areaSqft,
        mainImageUrl: propertiesTable.mainImageUrl,
        images: propertiesTable.images,
        isFeatured: propertiesTable.isFeatured,
        agentId: propertiesTable.agentId,
        contactPhone: propertiesTable.contactPhone,
        contactWhatsapp: propertiesTable.contactWhatsapp,
        createdAt: propertiesTable.createdAt,
        agentName: usersTable.name,
        agentPhone: usersTable.phone,
        agentAvatar: usersTable.avatar,
      })
      .from(propertiesTable)
      .leftJoin(usersTable, eq(propertiesTable.agentId, usersTable.id))
      .where(and(eq(propertiesTable.isFeatured, true), eq(propertiesTable.status, "active")))
      .orderBy(desc(propertiesTable.createdAt))
      .limit(limit);

    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Featured properties fetch failed");
    res.status(500).json({ message: "Failed to fetch featured properties" });
  }
});

router.get("/properties/cities", async (req, res) => {
  try {
    const rows = await db
      .select({
        city: propertiesTable.city,
        count: sql<number>`count(*)::int`,
      })
      .from(propertiesTable)
      .where(eq(propertiesTable.status, "active"))
      .groupBy(propertiesTable.city)
      .orderBy(desc(sql`count(*)`));

    res.json(rows.map((r) => ({ city: r.city, count: r.count, thumbnail: null })));
  } catch (err) {
    req.log.error({ err }, "Cities fetch failed");
    res.status(500).json({ message: "Failed to fetch cities" });
  }
});

router.get("/properties/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const rows = await db
      .select({
        property: propertiesTable,
        agent: usersTable,
      })
      .from(propertiesTable)
      .leftJoin(usersTable, eq(propertiesTable.agentId, usersTable.id))
      .where(eq(propertiesTable.id, id))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ message: "Property not found" });
      return;
    }

    await db
      .update(propertiesTable)
      .set({ viewCount: sql`${propertiesTable.viewCount} + 1` })
      .where(eq(propertiesTable.id, id));

    const { property, agent } = rows[0];
    res.json({
      ...property,
      agentName: agent?.name,
      agentPhone: agent?.phone,
      agentAvatar: agent?.avatar,
      agent: agent
        ? {
            id: agent.id,
            name: agent.name,
            email: agent.email,
            phone: agent.phone,
            avatar: agent.avatar,
            city: agent.city,
            totalListings: 0,
            rating: 4.7,
            reviewCount: 0,
          }
        : null,
    });
  } catch (err) {
    req.log.error({ err }, "Get property failed");
    res.status(500).json({ message: "Failed to fetch property" });
  }
});

router.get("/properties", async (req, res) => {
  const {
    city,
    type,
    purpose,
    q,
    minPrice,
    maxPrice,
    bedrooms,
    page = "1",
    limit = "20",
  } = req.query as Record<string, string>;

  const pageNum = parseInt(page);
  const limitNum = Math.min(parseInt(limit), 50);
  const offset = (pageNum - 1) * limitNum;

  try {
    const conditions = [eq(propertiesTable.status, "active")];
    if (city) conditions.push(eq(propertiesTable.city, city));
    if (type) conditions.push(eq(propertiesTable.type, type as "house"));
    if (purpose) {
      const lt = purpose === "rent" ? "for_rent" : "for_sale";
      conditions.push(eq(propertiesTable.listingType, lt as "for_rent"));
    }
    if (minPrice) conditions.push(gte(propertiesTable.price, Number(minPrice)));
    if (maxPrice) conditions.push(lte(propertiesTable.price, Number(maxPrice)));
    if (q) conditions.push(ilike(propertiesTable.title, `%${q}%`));

    const where = and(...conditions);

    const [rows, countRows] = await Promise.all([
      db
        .select({
          id: propertiesTable.id,
          title: propertiesTable.title,
          description: propertiesTable.description,
          price: propertiesTable.price,
          priceDisplay: propertiesTable.priceDisplay,
          type: propertiesTable.type,
          listingType: propertiesTable.listingType,
          city: propertiesTable.city,
          area: propertiesTable.area,
          bedrooms: propertiesTable.bedrooms,
          bathrooms: propertiesTable.bathrooms,
          areaMarla: propertiesTable.areaMarla,
          areaSqft: propertiesTable.areaSqft,
          mainImageUrl: propertiesTable.mainImageUrl,
          images: propertiesTable.images,
          isFeatured: propertiesTable.isFeatured,
          agentId: propertiesTable.agentId,
          contactPhone: propertiesTable.contactPhone,
          contactWhatsapp: propertiesTable.contactWhatsapp,
          createdAt: propertiesTable.createdAt,
          agentName: usersTable.name,
          agentPhone: usersTable.phone,
          agentAvatar: usersTable.avatar,
        })
        .from(propertiesTable)
        .leftJoin(usersTable, eq(propertiesTable.agentId, usersTable.id))
        .where(where)
        .orderBy(desc(propertiesTable.isFeatured), desc(propertiesTable.createdAt))
        .limit(limitNum)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(propertiesTable)
        .where(where),
    ]);

    const total = countRows[0]?.count ?? 0;

    res.json({
      properties: rows,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    req.log.error({ err }, "List properties failed");
    res.status(500).json({ message: "Failed to fetch properties" });
  }
});

router.post("/properties", authenticateToken, async (req: AuthRequest, res) => {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const {
    title,
    description,
    price,
    type,
    purpose,
    city,
    area,
    street,
    bedrooms,
    bathrooms,
    areaMarla,
    areaSqft,
    contactPhone,
    contactWhatsapp,
    images,
    amenities,
    latitude,
    longitude,
  } = req.body;

  if (!title || !price || !type || !city) {
    res.status(400).json({ message: "title, price, type and city are required" });
    return;
  }

  try {
    const id = generateId();
    const listingType = purpose === "rent" ? "for_rent" : "for_sale";
    const priceDisplay = formatPKR(Number(price));

    await db.insert(propertiesTable).values({
      id,
      title,
      description,
      price: Number(price),
      priceDisplay,
      listingType,
      type,
      city,
      area,
      street,
      bedrooms: bedrooms ?? null,
      bathrooms: bathrooms ? String(bathrooms) : null,
      areaMarla: areaMarla ? String(areaMarla) : null,
      areaSqft: areaSqft ?? null,
      contactPhone: contactPhone ?? null,
      contactEmail: null,
      contactWhatsapp: contactWhatsapp ?? null,
      images: images ?? [],
      amenities: amenities ?? [],
      latitude: latitude ? String(latitude) : null,
      longitude: longitude ? String(longitude) : null,
      isFeatured: false,
      agentId: req.userId,
      ownerId: req.userId,
      listedAt: new Date(),
    });

    res.status(201).json({ id, message: "Property listed successfully" });
  } catch (err) {
    req.log.error({ err }, "Create property failed");
    res.status(500).json({ message: "Failed to create listing" });
  }
});

export default router;
