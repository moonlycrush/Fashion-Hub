import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, usersTable, addressesTable, ordersTable } from "@workspace/db";
import { requireAuth } from "./auth";

const router = Router();

router.get("/users/profile", requireAuth, async (req: any, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId));
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const [orderStats] = await db
    .select({
      totalOrders: sql<number>`count(*)::int`,
      totalSpent: sql<number>`coalesce(sum(${ordersTable.total}), 0)::float`,
    })
    .from(ordersTable)
    .where(eq(ordersTable.userId, req.userId));

  res.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    avatarUrl: user.avatarUrl,
    phone: user.phone,
    preferredTheme: user.preferredTheme,
    createdAt: user.createdAt.toISOString(),
    totalOrders: orderStats?.totalOrders ?? 0,
    totalSpent: orderStats?.totalSpent ?? 0,
  });
});

router.patch("/users/profile", requireAuth, async (req: any, res): Promise<void> => {
  const { firstName, lastName, phone, avatarUrl, preferredTheme } = req.body;
  const updates: any = { updatedAt: new Date() };
  if (firstName !== undefined) updates.firstName = firstName;
  if (lastName !== undefined) updates.lastName = lastName;
  if (phone !== undefined) updates.phone = phone;
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;
  if (preferredTheme !== undefined) updates.preferredTheme = preferredTheme;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, req.userId)).returning();
  const [orderStats] = await db
    .select({
      totalOrders: sql<number>`count(*)::int`,
      totalSpent: sql<number>`coalesce(sum(${ordersTable.total}), 0)::float`,
    })
    .from(ordersTable)
    .where(eq(ordersTable.userId, req.userId));

  res.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    avatarUrl: user.avatarUrl,
    phone: user.phone,
    preferredTheme: user.preferredTheme,
    createdAt: user.createdAt.toISOString(),
    totalOrders: orderStats?.totalOrders ?? 0,
    totalSpent: orderStats?.totalSpent ?? 0,
  });
});

router.get("/users/addresses", requireAuth, async (req: any, res): Promise<void> => {
  const addresses = await db.select().from(addressesTable).where(eq(addressesTable.userId, req.userId));
  res.json(addresses.map(a => ({
    id: a.id, label: a.label, street: a.street, city: a.city,
    state: a.state, country: a.country, postalCode: a.postalCode, isDefault: a.isDefault,
  })));
});

router.post("/users/addresses", requireAuth, async (req: any, res): Promise<void> => {
  const { label, street, city, state, country, postalCode, isDefault } = req.body;
  if (!label || !street || !city || !state || !country || !postalCode) {
    res.status(400).json({ error: "All address fields required" }); return;
  }
  const [addr] = await db.insert(addressesTable).values({
    userId: req.userId, label, street, city, state, country, postalCode,
    isDefault: isDefault ?? false,
  }).returning();
  res.status(201).json({
    id: addr.id, label: addr.label, street: addr.street, city: addr.city,
    state: addr.state, country: addr.country, postalCode: addr.postalCode, isDefault: addr.isDefault,
  });
});

router.delete("/users/addresses/:id", requireAuth, async (req: any, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(addressesTable).where(eq(addressesTable.id, id));
  res.sendStatus(204);
});

export default router;
