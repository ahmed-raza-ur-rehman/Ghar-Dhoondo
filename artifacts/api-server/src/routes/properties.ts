import { Router } from "express";
import { db, propertiesTable, usersTable } from "@workspace/db";
import { eq, desc, and, gte, lte, sql, ilike, or } from "drizzle-orm";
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
    address_city,
    price_min,
    price_max,
    listing_type,
  } = req.query as Record<string, string>;

  try {
    const conditions = [];
    if (address_city) conditions.push(eq(propertiesTable.city, address_city));
    if (price_min) conditions.push(gte(propertiesTable.price, Number(price_min)));
    if (price_max) conditions.push(lte(propertiesTable.price, Number(price_max)));
    if (listing_type) conditions.push(eq(propertiesTable.listingType, listing_type));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await db
      .select({
        id: propertiesTable.id,
        title: propertiesTable.title,
        description: propertiesTable.description,
        price_pkr: propertiesTable.price,
        address_city: propertiesTable.city,
        bedrooms: propertiesTable.bedrooms,
        bathrooms: propertiesTable.bathrooms,
        contact_phone: propertiesTable.contactPhone,
        main_image_url: propertiesTable.mainImageUrl,
        listing_type: propertiesTable.listingType,
        owner: usersTable,
      })
      .from(propertiesTable)
      .leftJoin(usersTable, eq(propertiesTable.agentId, usersTable.id))
      .where(where)
      .orderBy(desc(propertiesTable.createdAt));

    res.json(rows);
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
  if (!["seller", "agent", "admin"].includes(String(req.userRole))) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }

  const {
    title,
    description,
    price_pkr,
    listing_type,
    address_city,
    address_area,
    type,
    bedrooms,
    bathrooms,
    contactPhone,
    main_image_url,
    images,
    size_marla,
    size_unit,
  } = req.body;

  if (!title || !price_pkr || !address_city) {
    res.status(400).json({ message: "title, price_pkr and address_city are required" });
    return;
  }

  try {
    const id = generateId();
    await db.insert(propertiesTable).values({
      id,
      title,
      description,
      price: Number(price_pkr),
      priceDisplay: formatPKR(Number(price_pkr)),
      listingType: listing_type ?? "for_sale",
      type: type ?? "house",
      city: address_city,
      area: address_area ?? null,
      bedrooms: bedrooms ?? null,
      bathrooms: bathrooms ?? null,
      contactPhone: contactPhone ?? null,
      mainImageUrl: main_image_url ?? null,
      images: Array.isArray(images) ? images : main_image_url ? [main_image_url] : [],
      size: size_marla ?? null,
      sizeUnit: size_unit ?? null,
      agentId: req.userId,
      ownerId: req.userId,
    });

    res.status(201).json({ id, message: "Property listed successfully" });
  } catch (err) {
    req.log.error({ err }, "Create property failed");
    res.status(500).json({ message: "Failed to create listing" });
  }
});

export default router;
