import { Router } from "express";
import { eq, sql, and, gte, lte, ilike, desc, asc, inArray } from "drizzle-orm";
import {
  db, categoriesTable, collectionsTable, productsTable, productImagesTable,
  reviewsTable, wishlistItemsTable, usersTable
} from "@workspace/db";
import { requireAdmin, requireAuth } from "./auth";

const router = Router();

// ── Categories ──────────────────────────────────────────────────────────────
router.get("/categories", async (_req, res): Promise<void> => {
  const cats = await db.select().from(categoriesTable);
  const counts = await db
    .select({ categoryId: productsTable.categoryId, count: sql<number>`count(*)::int` })
    .from(productsTable)
    .groupBy(productsTable.categoryId);
  const countMap = Object.fromEntries(counts.map(c => [c.categoryId, c.count]));
  res.json(cats.map(c => ({ ...c, productCount: countMap[c.id] ?? 0 })));
});

router.post("/categories", requireAdmin, async (req: any, res): Promise<void> => {
  const { name, slug, description, imageUrl } = req.body;
  const [cat] = await db.insert(categoriesTable).values({ name, slug, description, imageUrl }).returning();
  res.status(201).json({ ...cat, productCount: 0 });
});

router.patch("/categories/:id", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [cat] = await db.update(categoriesTable).set(req.body).where(eq(categoriesTable.id, id)).returning();
  res.json({ ...cat, productCount: 0 });
});

router.delete("/categories/:id", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.sendStatus(204);
});

// ── Collections ─────────────────────────────────────────────────────────────
router.get("/collections", async (_req, res): Promise<void> => {
  const cols = await db.select().from(collectionsTable);
  const counts = await db
    .select({ collectionId: productsTable.collectionId, count: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(sql`${productsTable.collectionId} is not null`)
    .groupBy(productsTable.collectionId);
  const countMap = Object.fromEntries(counts.map(c => [c.collectionId!, c.count]));
  res.json(cols.map(c => ({ ...c, productCount: countMap[c.id] ?? 0 })));
});

router.post("/collections", requireAdmin, async (req: any, res): Promise<void> => {
  const [col] = await db.insert(collectionsTable).values(req.body).returning();
  res.status(201).json({ ...col, productCount: 0 });
});

router.patch("/collections/:id", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [col] = await db.update(collectionsTable).set(req.body).where(eq(collectionsTable.id, id)).returning();
  res.json({ ...col, productCount: 0 });
});

router.delete("/collections/:id", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(collectionsTable).where(eq(collectionsTable.id, id));
  res.sendStatus(204);
});

// ── Helpers ──────────────────────────────────────────────────────────────────
async function enrichProducts(products: any[], userId?: number) {
  if (!products.length) return [];
  const ids = products.map(p => p.id);

  const images = await db.select()
    .from(productImagesTable)
    .where(and(inArray(productImagesTable.productId, ids), eq(productImagesTable.isPrimary, true)));
  const imageMap = Object.fromEntries(images.map(i => [i.productId, i.url]));

  const ratings = await db
    .select({
      productId: reviewsTable.productId,
      avg: sql<number>`coalesce(avg(${reviewsTable.rating}), 0)::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviewsTable)
    .where(inArray(reviewsTable.productId, ids))
    .groupBy(reviewsTable.productId);
  const ratingMap = Object.fromEntries(ratings.map(r => [r.productId, { avg: r.avg, count: r.count }]));

  let wishlistSet = new Set<number>();
  if (userId) {
    const wishlist = await db.select().from(wishlistItemsTable)
      .where(and(eq(wishlistItemsTable.userId, userId), inArray(wishlistItemsTable.productId, ids)));
    wishlistSet = new Set(wishlist.map(w => w.productId));
  }

  const catIds = [...new Set(products.map(p => p.categoryId))];
  const cats = await db.select().from(categoriesTable).where(inArray(categoriesTable.id, catIds));
  const catMap = Object.fromEntries(cats.map(c => [c.id, c.name]));

  const colIds = [...new Set(products.map(p => p.collectionId).filter(Boolean))] as number[];
  const cols = colIds.length ? await db.select().from(collectionsTable).where(inArray(collectionsTable.id, colIds)) : [];
  const colMap = Object.fromEntries(cols.map(c => [c.id, c.name]));

  return products.map(p => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: parseFloat(p.price),
    originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : null,
    categoryId: p.categoryId,
    categoryName: catMap[p.categoryId] ?? "",
    collectionId: p.collectionId ?? null,
    collectionName: p.collectionId ? (colMap[p.collectionId] ?? null) : null,
    primaryImage: imageMap[p.id] ?? null,
    stockQuantity: p.stockQuantity,
    rating: Math.round((ratingMap[p.id]?.avg ?? 4.2) * 10) / 10,
    reviewCount: ratingMap[p.id]?.count ?? 0,
    isBestseller: p.isBestseller,
    isNew: p.isNew,
    colors: p.colors ?? [],
    sizes: p.sizes ?? [],
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
    isInWishlist: wishlistSet.has(p.id),
  }));
}

// ── Products ─────────────────────────────────────────────────────────────────
router.get("/products/featured", async (req: any, res): Promise<void> => {
  const prods = await db.select().from(productsTable)
    .where(eq(productsTable.isBestseller, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(8);
  res.json(await enrichProducts(prods, req.userId));
});

router.get("/products/new-arrivals", async (req: any, res): Promise<void> => {
  const prods = await db.select().from(productsTable)
    .where(eq(productsTable.isNew, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(8);
  res.json(await enrichProducts(prods, req.userId));
});

router.get("/products/bestsellers", async (req: any, res): Promise<void> => {
  const prods = await db.select().from(productsTable)
    .where(eq(productsTable.isBestseller, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(12);
  res.json(await enrichProducts(prods, req.userId));
});

router.get("/products", async (req: any, res): Promise<void> => {
  const {
    page = "1", limit = "24", category, collection,
    minPrice, maxPrice, sort, inStock, isNew, isBestseller, search
  } = req.query;
  const userId = req.userId;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10)));
  const offset = (pageNum - 1) * limitNum;

  const conditions: any[] = [];
  if (category) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, category));
    conditions.push(eq(productsTable.categoryId, cat?.id ?? -1));
  }
  if (collection) {
    const [col] = await db.select().from(collectionsTable).where(eq(collectionsTable.slug, collection));
    conditions.push(eq(productsTable.collectionId, col?.id ?? -1));
  }
  if (minPrice) conditions.push(gte(productsTable.price, minPrice));
  if (maxPrice) conditions.push(lte(productsTable.price, maxPrice));
  if (inStock === "true") conditions.push(gte(productsTable.stockQuantity, 1));
  if (isNew === "true") conditions.push(eq(productsTable.isNew, true));
  if (isBestseller === "true") conditions.push(eq(productsTable.isBestseller, true));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  let orderBy: any = desc(productsTable.createdAt);
  if (sort === "price_asc") orderBy = asc(productsTable.price);
  else if (sort === "price_desc") orderBy = desc(productsTable.price);
  else if (sort === "newest") orderBy = desc(productsTable.createdAt);

  const [countResult] = await db.select({ total: sql<number>`count(*)::int` })
    .from(productsTable)
    .where(where ?? sql`1=1`);
  const total = countResult?.total ?? 0;

  const prods = await db.select().from(productsTable)
    .where(where ?? sql`1=1`)
    .orderBy(orderBy)
    .limit(limitNum)
    .offset(offset);

  const enriched = await enrichProducts(prods, userId);

  res.json({
    products: enriched,
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

router.post("/products", requireAdmin, async (req: any, res): Promise<void> => {
  const { images, ...rest } = req.body;
  const [prod] = await db.insert(productsTable).values({
    ...rest,
    price: String(rest.price),
    originalPrice: rest.originalPrice ? String(rest.originalPrice) : null,
  }).returning();

  if (images?.length) {
    await db.insert(productImagesTable).values(
      images.map((url: string, i: number) => ({
        productId: prod.id, url, isPrimary: i === 0, sortOrder: i,
      }))
    );
  }
  const enriched = await enrichProducts([prod]);
  res.status(201).json(enriched[0]);
});

router.get("/products/:id", async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const userId = req.userId;

  const [prod] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!prod) { res.status(404).json({ error: "Product not found" }); return; }

  const images = await db.select().from(productImagesTable)
    .where(eq(productImagesTable.productId, id))
    .orderBy(asc(productImagesTable.sortOrder));

  const [ratingData] = await db
    .select({
      avg: sql<number>`coalesce(avg(${reviewsTable.rating}), 0)::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, id));

  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, prod.categoryId));
  const col = prod.collectionId
    ? (await db.select().from(collectionsTable).where(eq(collectionsTable.id, prod.collectionId)))[0]
    : null;

  let isInWishlist = false;
  if (userId) {
    const [wl] = await db.select().from(wishlistItemsTable)
      .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.productId, id)));
    isInWishlist = !!wl;
  }

  res.json({
    id: prod.id,
    name: prod.name,
    slug: prod.slug,
    description: prod.description,
    material: prod.material,
    careInstructions: prod.careInstructions,
    productCode: prod.productCode,
    price: parseFloat(prod.price),
    originalPrice: prod.originalPrice ? parseFloat(prod.originalPrice) : null,
    categoryId: prod.categoryId,
    categoryName: cat?.name ?? "",
    collectionId: prod.collectionId ?? null,
    collectionName: col?.name ?? null,
    images: images.map(i => ({ id: i.id, url: i.url, altText: i.altText, isPrimary: i.isPrimary })),
    stockQuantity: prod.stockQuantity,
    rating: Math.round((ratingData?.avg ?? 4.2) * 10) / 10,
    reviewCount: ratingData?.count ?? 0,
    isBestseller: prod.isBestseller,
    isNew: prod.isNew,
    colors: prod.colors ?? [],
    sizes: prod.sizes ?? [],
    tags: prod.tags ?? [],
    createdAt: prod.createdAt instanceof Date ? prod.createdAt.toISOString() : prod.createdAt,
    isInWishlist,
  });
});

router.patch("/products/:id", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const updates: any = { ...req.body, updatedAt: new Date() };
  if (updates.price) updates.price = String(updates.price);
  if (updates.originalPrice) updates.originalPrice = String(updates.originalPrice);
  const [prod] = await db.update(productsTable).set(updates).where(eq(productsTable.id, id)).returning();
  const enriched = await enrichProducts([prod]);
  res.json(enriched[0]);
});

router.delete("/products/:id", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.sendStatus(204);
});

router.get("/products/:id/related", async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const userId = req.userId;
  const [prod] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!prod) { res.json([]); return; }

  const related = await db.select().from(productsTable)
    .where(and(eq(productsTable.categoryId, prod.categoryId), sql`${productsTable.id} != ${id}`))
    .orderBy(desc(productsTable.createdAt))
    .limit(6);
  res.json(await enrichProducts(related, userId));
});

// ── Reviews ──────────────────────────────────────────────────────────────────
router.get("/products/:id/reviews", async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const reviews = await db.select().from(reviewsTable)
    .where(eq(reviewsTable.productId, id))
    .orderBy(desc(reviewsTable.createdAt));

  const enriched = await Promise.all(reviews.map(async r => {
    const [user] = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName })
      .from(usersTable)
      .where(eq(usersTable.id, r.userId));
    return {
      id: r.id,
      productId: r.productId,
      userId: r.userId,
      userName: user ? `${user.firstName} ${user.lastName}` : "Anonymous",
      rating: r.rating,
      title: r.title,
      body: r.body,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    };
  }));
  res.json(enriched);
});

router.post("/products/:id/reviews", requireAuth, async (req: any, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { rating, title, body } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: "Rating must be 1-5" }); return;
  }
  const [review] = await db.insert(reviewsTable).values({
    productId, userId: req.userId, rating, title, body,
  }).returning();
  const [user] = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName })
    .from(usersTable)
    .where(eq(usersTable.id, req.userId));
  res.status(201).json({
    id: review.id,
    productId: review.productId,
    userId: review.userId,
    userName: user ? `${user.firstName} ${user.lastName}` : "Anonymous",
    rating: review.rating,
    title: review.title,
    body: review.body,
    createdAt: review.createdAt instanceof Date ? review.createdAt.toISOString() : review.createdAt,
  });
});

// ── Search ───────────────────────────────────────────────────────────────────
router.get("/search", async (req: any, res): Promise<void> => {
  const { q, limit = "10" } = req.query;
  if (!q) { res.json([]); return; }
  const prods = await db.select().from(productsTable)
    .where(ilike(productsTable.name, `%${q}%`))
    .limit(parseInt(limit, 10));
  res.json(await enrichProducts(prods, req.userId));
});

export default router;
