import { Router } from "express";
import { eq, sql, and, desc, inArray } from "drizzle-orm";
import {
  db, cartItemsTable, wishlistItemsTable, ordersTable, orderItemsTable,
  productsTable, productImagesTable, usersTable, categoriesTable
} from "@workspace/db";
import { requireAuth, requireAdmin } from "./auth";

const router = Router();

// ── Cart ─────────────────────────────────────────────────────────────────────
async function buildCart(userId: number) {
  const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.userId, userId));
  if (!items.length) return { items: [], itemCount: 0, subtotal: 0 };

  const enriched = await Promise.all(items.map(async item => {
    const [prod] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    const [img] = await db.select().from(productImagesTable)
      .where(and(eq(productImagesTable.productId, item.productId), eq(productImagesTable.isPrimary, true)));
    const price = prod ? parseFloat(prod.price) : 0;
    return {
      id: item.id,
      productId: item.productId,
      productName: prod?.name ?? "Unknown",
      productImage: img?.url ?? null,
      price,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      subtotal: price * item.quantity,
    };
  }));

  const subtotal = enriched.reduce((sum, i) => sum + i.subtotal, 0);
  const itemCount = enriched.reduce((sum, i) => sum + i.quantity, 0);
  return { items: enriched, itemCount, subtotal };
}

router.get("/cart", requireAuth, async (req: any, res): Promise<void> => {
  res.json(await buildCart(req.userId));
});

router.delete("/cart", requireAuth, async (req: any, res): Promise<void> => {
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId));
  res.sendStatus(204);
});

router.post("/cart/items", requireAuth, async (req: any, res): Promise<void> => {
  const { productId, quantity = 1, size, color } = req.body;
  if (!productId) { res.status(400).json({ error: "productId required" }); return; }

  const conditions = [
    eq(cartItemsTable.userId, req.userId),
    eq(cartItemsTable.productId, productId),
  ];
  if (size) conditions.push(eq(cartItemsTable.size, size) as any);
  if (color) conditions.push(eq(cartItemsTable.color, color) as any);

  const existing = await db.select().from(cartItemsTable).where(and(...conditions));

  if (existing.length > 0) {
    await db.update(cartItemsTable)
      .set({ quantity: existing[0].quantity + quantity, updatedAt: new Date() })
      .where(eq(cartItemsTable.id, existing[0].id));
  } else {
    await db.insert(cartItemsTable).values({ userId: req.userId, productId, quantity, size, color });
  }

  res.json(await buildCart(req.userId));
});

router.patch("/cart/items/:itemId", requireAuth, async (req: any, res): Promise<void> => {
  const itemId = parseInt(Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId, 10);
  const { quantity } = req.body;
  if (!quantity || quantity < 1) {
    await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, req.userId)));
  } else {
    await db.update(cartItemsTable).set({ quantity, updatedAt: new Date() })
      .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, req.userId)));
  }
  res.json(await buildCart(req.userId));
});

router.delete("/cart/items/:itemId", requireAuth, async (req: any, res): Promise<void> => {
  const itemId = parseInt(Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId, 10);
  await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, req.userId)));
  res.json(await buildCart(req.userId));
});

// ── Wishlist ──────────────────────────────────────────────────────────────────
router.get("/wishlist", requireAuth, async (req: any, res): Promise<void> => {
  const items = await db.select().from(wishlistItemsTable)
    .where(eq(wishlistItemsTable.userId, req.userId))
    .orderBy(desc(wishlistItemsTable.addedAt));

  if (!items.length) { res.json([]); return; }

  const productIds = items.map(i => i.productId);
  const products = await db.select().from(productsTable).where(inArray(productsTable.id, productIds));
  const images = await db.select().from(productImagesTable)
    .where(and(inArray(productImagesTable.productId, productIds), eq(productImagesTable.isPrimary, true)));
  const cats = await db.select().from(categoriesTable)
    .where(inArray(categoriesTable.id, products.map(p => p.categoryId)));

  const prodMap = Object.fromEntries(products.map(p => [p.id, p]));
  const imgMap = Object.fromEntries(images.map(i => [i.productId, i.url]));
  const catMap = Object.fromEntries(cats.map(c => [c.id, c.name]));

  res.json(items.map(item => {
    const prod = prodMap[item.productId];
    return {
      id: item.id,
      productId: item.productId,
      addedAt: item.addedAt instanceof Date ? item.addedAt.toISOString() : item.addedAt,
      product: prod ? {
        id: prod.id, name: prod.name, slug: prod.slug,
        price: parseFloat(prod.price),
        originalPrice: prod.originalPrice ? parseFloat(prod.originalPrice) : null,
        categoryId: prod.categoryId,
        categoryName: catMap[prod.categoryId] ?? "",
        collectionId: prod.collectionId ?? null, collectionName: null,
        primaryImage: imgMap[prod.id] ?? null,
        stockQuantity: prod.stockQuantity, rating: 4.5, reviewCount: 0,
        isBestseller: prod.isBestseller, isNew: prod.isNew,
        colors: prod.colors ?? [], sizes: prod.sizes ?? [],
        createdAt: prod.createdAt instanceof Date ? prod.createdAt.toISOString() : prod.createdAt,
      } : null,
    };
  }));
});

router.post("/wishlist/:productId", requireAuth, async (req: any, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  const existing = await db.select().from(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.userId, req.userId), eq(wishlistItemsTable.productId, productId)));
  if (existing.length > 0) {
    res.status(201).json({ id: existing[0].id, productId, addedAt: existing[0].addedAt instanceof Date ? existing[0].addedAt.toISOString() : existing[0].addedAt });
    return;
  }
  const [item] = await db.insert(wishlistItemsTable).values({ userId: req.userId, productId }).returning();
  res.status(201).json({ id: item.id, productId, addedAt: item.addedAt instanceof Date ? item.addedAt.toISOString() : item.addedAt });
});

router.delete("/wishlist/:productId", requireAuth, async (req: any, res): Promise<void> => {
  const productId = parseInt(Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId, 10);
  await db.delete(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.userId, req.userId), eq(wishlistItemsTable.productId, productId)));
  res.sendStatus(204);
});

// ── Orders ────────────────────────────────────────────────────────────────────
async function buildOrder(order: any) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  const [user] = await db.select({ email: usersTable.email, firstName: usersTable.firstName, lastName: usersTable.lastName })
    .from(usersTable).where(eq(usersTable.id, order.userId));
  return {
    id: order.id,
    userId: order.userId,
    userEmail: user?.email ?? null,
    userName: user ? `${user.firstName} ${user.lastName}` : null,
    status: order.status,
    total: parseFloat(order.total),
    shippingAddress: order.shippingAddress,
    items: items.map(i => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      productImage: i.productImage,
      quantity: i.quantity,
      price: parseFloat(i.price),
      size: i.size,
      color: i.color,
      subtotal: parseFloat(i.price) * i.quantity,
    })),
    createdAt: order.createdAt instanceof Date ? order.createdAt.toISOString() : order.createdAt,
    updatedAt: order.updatedAt instanceof Date ? order.updatedAt.toISOString() : order.updatedAt,
  };
}

router.get("/orders", requireAuth, async (req: any, res): Promise<void> => {
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userId, req.userId))
    .orderBy(desc(ordersTable.createdAt));
  res.json(await Promise.all(orders.map(buildOrder)));
});

router.post("/orders", requireAuth, async (req: any, res): Promise<void> => {
  const { shippingAddress, notes } = req.body;
  const cart = await buildCart(req.userId);
  if (!cart.items.length) { res.status(400).json({ error: "Cart is empty" }); return; }

  const [order] = await db.insert(ordersTable).values({
    userId: req.userId,
    status: "pending",
    total: String(cart.subtotal),
    shippingAddress,
    notes,
  }).returning();

  await db.insert(orderItemsTable).values(
    cart.items.map(item => ({
      orderId: order.id,
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      quantity: item.quantity,
      price: String(item.price),
      size: item.size,
      color: item.color,
    }))
  );

  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId));
  res.status(201).json(await buildOrder(order));
});

router.get("/orders/:id", requireAuth, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [order] = await db.select().from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId)));
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await buildOrder(order));
});

// ── Admin Orders ─────────────────────────────────────────────────────────────
router.get("/admin/orders", requireAdmin, async (req: any, res): Promise<void> => {
  const { status } = req.query;
  let orders;
  if (status) {
    orders = await db.select().from(ordersTable)
      .where(eq(ordersTable.status, status))
      .orderBy(desc(ordersTable.createdAt));
  } else {
    orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  }
  res.json(await Promise.all(orders.map(buildOrder)));
});

router.patch("/admin/orders/:id/status", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { status } = req.body;
  const [order] = await db.update(ordersTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(ordersTable.id, id))
    .returning();
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await buildOrder(order));
});

// ── Dashboard ─────────────────────────────────────────────────────────────────
router.get("/dashboard/summary", requireAdmin, async (_req, res): Promise<void> => {
  const [prods] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable);
  const [orders] = await db.select({ count: sql<number>`count(*)::int` }).from(ordersTable);
  const [users] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
  const [revenue] = await db.select({ total: sql<number>`coalesce(sum(total), 0)::float` }).from(ordersTable);
  const [pending] = await db.select({ count: sql<number>`count(*)::int` }).from(ordersTable)
    .where(eq(ordersTable.status, "pending"));
  const [lowStock] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable)
    .where(sql`${productsTable.stockQuantity} < 5`);

  res.json({
    totalProducts: prods?.count ?? 0,
    totalOrders: orders?.count ?? 0,
    totalUsers: users?.count ?? 0,
    totalRevenue: revenue?.total ?? 0,
    pendingOrders: pending?.count ?? 0,
    lowStockProducts: lowStock?.count ?? 0,
  });
});

router.get("/dashboard/category-breakdown", requireAdmin, async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      count: sql<number>`count(*)::int`,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .groupBy(productsTable.categoryId, categoriesTable.name);

  res.json(rows.map(r => ({
    categoryId: r.categoryId,
    categoryName: r.categoryName ?? "Unknown",
    count: r.count,
  })));
});

router.get("/dashboard/recent-orders", requireAdmin, async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);
  res.json(await Promise.all(orders.map(buildOrder)));
});

export default router;
