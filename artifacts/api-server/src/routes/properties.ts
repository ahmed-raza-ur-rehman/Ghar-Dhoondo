import { Router } from "express";
import { db, propertiesTable, usersTable } from "@workspace/db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { authenticateToken, type AuthRequest } from "../middlewares/auth";

const router = Router();

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const MOCK_PROPERTIES = [
  {
    id: "mock-1",
    title: "5 Marla House in DHA Phase 5",
    description: "Beautiful furnished house in prime location with all amenities. Recently renovated with modern kitchen and bathrooms.",
    price: 18500000,
    type: "house",
    purpose: "sale",
    city: "Lahore",
    area: "DHA Phase 5",
    bedrooms: 4,
    bathrooms: 3,
    size: 5,
    sizeUnit: "marla",
    images: [],
    isFeatured: true,
    agentId: "agent-1",
    agentName: "Ahmed Khan",
    agentPhone: "+92-300-1234567",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "mock-2",
    title: "3 Bed Apartment in Clifton Block 5",
    description: "Spacious sea-facing apartment with stunning views. 24/7 security, parking, and backup generator.",
    price: 35000000,
    type: "apartment",
    purpose: "sale",
    city: "Karachi",
    area: "Clifton",
    bedrooms: 3,
    bathrooms: 2,
    size: 1800,
    sizeUnit: "sqft",
    images: [],
    isFeatured: true,
    agentId: "agent-2",
    agentName: "Sara Malik",
    agentPhone: "+92-321-9876543",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "mock-3",
    title: "1 Kanal House in F-7 Islamabad",
    description: "Luxury single storey with basement. Prime location with easy access to all amenities.",
    price: 75000000,
    type: "house",
    purpose: "sale",
    city: "Islamabad",
    area: "F-7/2",
    bedrooms: 6,
    bathrooms: 5,
    size: 1,
    sizeUnit: "kanal",
    images: [],
    isFeatured: true,
    agentId: "agent-3",
    agentName: "Bilal Chaudhry",
    agentPhone: "+92-333-5556677",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "mock-4",
    title: "10 Marla House for Rent in Bahria Town",
    description: "Well maintained double storey house available for rent. Ideal for family.",
    price: 85000,
    type: "house",
    purpose: "rent",
    city: "Rawalpindi",
    area: "Bahria Town Phase 4",
    bedrooms: 4,
    bathrooms: 3,
    size: 10,
    sizeUnit: "marla",
    images: [],
    isFeatured: false,
    agentId: "agent-1",
    agentName: "Ahmed Khan",
    agentPhone: "+92-300-1234567",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "mock-5",
    title: "2 Bed Apartment in Gulshan-e-Iqbal",
    description: "Brand new apartment in well-known housing society. Available for immediate possession.",
    price: 12500000,
    type: "apartment",
    purpose: "sale",
    city: "Karachi",
    area: "Gulshan-e-Iqbal",
    bedrooms: 2,
    bathrooms: 2,
    size: 1100,
    sizeUnit: "sqft",
    images: [],
    isFeatured: false,
    agentId: "agent-2",
    agentName: "Sara Malik",
    agentPhone: "+92-321-9876543",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: "mock-6",
    title: "5 Marla Plot in Johar Town",
    description: "Corner plot in a prime residential area. All utilities available.",
    price: 9500000,
    type: "plot",
    purpose: "sale",
    city: "Lahore",
    area: "Johar Town",
    bedrooms: 0,
    bathrooms: 0,
    size: 5,
    sizeUnit: "marla",
    images: [],
    isFeatured: false,
    agentId: "agent-3",
    agentName: "Bilal Chaudhry",
    agentPhone: "+92-333-5556677",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: "mock-7",
    title: "Office Space in Blue Area",
    description: "Commercial office space in prime Blue Area location. Suitable for corporate offices.",
    price: 150000,
    type: "commercial",
    purpose: "rent",
    city: "Islamabad",
    area: "Blue Area",
    bedrooms: 0,
    bathrooms: 2,
    size: 2500,
    sizeUnit: "sqft",
    images: [],
    isFeatured: true,
    agentId: "agent-4",
    agentName: "Zara Hussain",
    agentPhone: "+92-311-2223344",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: "mock-8",
    title: "4 Bed House in Gulberg III",
    description: "Well-located residential property in the heart of Gulberg. Close to commercial areas and schools.",
    price: 55000000,
    type: "house",
    purpose: "sale",
    city: "Lahore",
    area: "Gulberg III",
    bedrooms: 4,
    bathrooms: 4,
    size: 10,
    sizeUnit: "marla",
    images: [],
    isFeatured: false,
    agentId: "agent-1",
    agentName: "Ahmed Khan",
    agentPhone: "+92-300-1234567",
    agentAvatar: null,
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
];

router.get("/properties/featured", async (req, res) => {
  const limit = parseInt(String(req.query.limit ?? "10"));

  if (!db) {
    res.json(MOCK_PROPERTIES.filter((p) => p.isFeatured).slice(0, limit));
    return;
  }

  try {
    const rows = await db
      .select()
      .from(propertiesTable)
      .where(eq(propertiesTable.isFeatured, true))
      .orderBy(desc(propertiesTable.createdAt))
      .limit(limit);
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Featured properties fetch failed");
    res.json(MOCK_PROPERTIES.filter((p) => p.isFeatured).slice(0, limit));
  }
});

router.get("/properties/cities", async (req, res) => {
  const cities = [
    { city: "Karachi", count: 1245, thumbnail: null },
    { city: "Lahore", count: 987, thumbnail: null },
    { city: "Islamabad", count: 654, thumbnail: null },
    { city: "Rawalpindi", count: 432, thumbnail: null },
    { city: "Faisalabad", count: 321, thumbnail: null },
    { city: "Multan", count: 198, thumbnail: null },
    { city: "Peshawar", count: 156, thumbnail: null },
    { city: "Quetta", count: 89, thumbnail: null },
  ];

  if (!db) {
    res.json(cities);
    return;
  }

  try {
    const rows = await db
      .select({
        city: propertiesTable.city,
        count: sql<number>`count(*)::int`,
      })
      .from(propertiesTable)
      .groupBy(propertiesTable.city)
      .orderBy(desc(sql`count(*)`));

    res.json(rows.map((r) => ({ city: r.city, count: r.count, thumbnail: null })));
  } catch {
    res.json(cities);
  }
});

router.get("/properties/:id", async (req, res) => {
  const { id } = req.params;

  if (!db) {
    const mock = MOCK_PROPERTIES.find((p) => p.id === id);
    if (!mock) {
      res.status(404).json({ message: "Property not found" });
      return;
    }
    res.json({
      ...mock,
      latitude: 24.8607,
      longitude: 67.0011,
      amenities: ["Electricity", "Gas", "Water", "Security", "Parking"],
      contactViews: 42,
      agent: {
        id: mock.agentId,
        name: mock.agentName,
        phone: mock.agentPhone,
        avatar: mock.agentAvatar,
        city: mock.city,
        agency: "GharDhoondo Verified",
        totalListings: 15,
        rating: 4.7,
        reviewCount: 38,
      },
    });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(propertiesTable)
      .leftJoin(usersTable, eq(propertiesTable.agentId, usersTable.id))
      .where(eq(propertiesTable.id, id))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ message: "Property not found" });
      return;
    }

    const { properties, users } = rows[0];
    res.json({
      ...properties,
      agentName: users?.name,
      agentPhone: users?.phone,
      agentAvatar: users?.avatar,
      agent: users
        ? {
            id: users.id,
            name: users.name,
            email: users.email,
            phone: users.phone,
            avatar: users.avatar,
            city: users.city,
            agency: users.agency,
            totalListings: 0,
            rating: 0,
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
    minPrice,
    maxPrice,
    bedrooms,
    page = "1",
    limit = "20",
  } = req.query as Record<string, string>;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  if (!db) {
    let filtered = MOCK_PROPERTIES;
    if (city) filtered = filtered.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    if (type) filtered = filtered.filter((p) => p.type === type);
    if (purpose) filtered = filtered.filter((p) => p.purpose === purpose);
    if (minPrice) filtered = filtered.filter((p) => p.price >= parseFloat(minPrice));
    if (maxPrice) filtered = filtered.filter((p) => p.price <= parseFloat(maxPrice));
    if (bedrooms) filtered = filtered.filter((p) => p.bedrooms >= parseInt(bedrooms));

    res.json({
      properties: filtered.slice(offset, offset + limitNum),
      total: filtered.length,
      page: pageNum,
      totalPages: Math.ceil(filtered.length / limitNum),
    });
    return;
  }

  try {
    const conditions = [];
    if (city) conditions.push(eq(propertiesTable.city, city));
    if (type) conditions.push(eq(propertiesTable.type, type as "house"));
    if (purpose) conditions.push(eq(propertiesTable.purpose, purpose as "sale"));
    if (minPrice) conditions.push(gte(propertiesTable.price, minPrice));
    if (maxPrice) conditions.push(lte(propertiesTable.price, maxPrice));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countRows] = await Promise.all([
      db
        .select()
        .from(propertiesTable)
        .where(where)
        .orderBy(desc(propertiesTable.createdAt))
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

router.post(
  "/properties",
  authenticateToken,
  async (req: AuthRequest, res) => {
    if (!req.userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!db) {
      res.status(503).json({ message: "Database not configured" });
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
      bedrooms,
      bathrooms,
      size,
      sizeUnit,
      images,
      amenities,
      latitude,
      longitude,
    } = req.body;

    if (!title || !price || !type || !purpose || !city) {
      res.status(400).json({ message: "Required fields missing" });
      return;
    }

    try {
      const id = generateId();

      await db.insert(propertiesTable).values({
        id,
        title,
        description,
        price: String(price),
        type,
        purpose,
        city,
        area,
        bedrooms: bedrooms ?? null,
        bathrooms: bathrooms ?? null,
        size: size ? String(size) : null,
        sizeUnit: sizeUnit ?? "marla",
        images: images ?? [],
        amenities: amenities ?? [],
        latitude: latitude ? String(latitude) : null,
        longitude: longitude ? String(longitude) : null,
        isFeatured: false,
        agentId: req.userId,
      });

      res.status(201).json({ id, message: "Property listed successfully" });
    } catch (err) {
      req.log.error({ err }, "Create property failed");
      res.status(500).json({ message: "Failed to create listing" });
    }
  },
);

export default router;
