import { Router } from "express";
import { db } from "@workspace/db";
import {
  ordersTable,
  orderItemsTable,
  cartItemsTable,
  productsTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import {
  CreateOrderBody,
  GetOrderParams,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

async function getOrderWithItems(orderId: number) {
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, orderId));

  if (!order) return null;

  const items = await db
    .select()
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, orderId));

  return {
    ...order,
    total: parseFloat(order.total),
    items: items.map((item) => ({
      ...item,
      price: parseFloat(item.price),
    })),
    shippingAddress: `${order.shippingAddress}, ${order.shippingCity}, ${order.shippingState} - ${order.shippingPincode}`,
    createdAt: order.createdAt.toISOString(),
  };
}

// List user orders
router.get("/orders", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.userId, userId))
      .orderBy(desc(ordersTable.createdAt));

    const ordersWithItems = await Promise.all(
      orders.map((o) => getOrderWithItems(o.id)),
    );

    res.json(ordersWithItems.filter(Boolean));
  } catch (err) {
    req.log.error(err, "Failed to list orders");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create order
router.post("/orders", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const body = CreateOrderBody.parse(req.body);

    // Get cart items
    const cartItems = await db
      .select({
        id: cartItemsTable.id,
        productId: cartItemsTable.productId,
        quantity: cartItemsTable.quantity,
        product: {
          id: productsTable.id,
          name: productsTable.name,
          price: productsTable.price,
          stock: productsTable.stock,
        },
      })
      .from(cartItemsTable)
      .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.userId, userId));

    if (cartItems.length === 0) {
      res.status(400).json({ error: "Cart is empty" });
      return;
    }

    const total = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.product.price) * item.quantity,
      0,
    );

    const [order] = await db
      .insert(ordersTable)
      .values({
        userId,
        total: String(total),
        shippingAddress: body.shippingAddress,
        shippingCity: body.shippingCity,
        shippingState: body.shippingState,
        shippingPincode: body.shippingPincode,
        shippingPhone: body.shippingPhone,
        status: "pending",
        paymentStatus: "pending",
      })
      .returning();

    await db.insert(orderItemsTable).values(
      cartItems.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
    );

    // Clear cart
    await db
      .delete(cartItemsTable)
      .where(eq(cartItemsTable.userId, userId));

    const fullOrder = await getOrderWithItems(order.id);
    res.status(201).json(fullOrder);
  } catch (err) {
    req.log.error(err, "Failed to create order");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get order
router.get("/orders/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { id } = GetOrderParams.parse({ id: parseInt(req.params.id) });
    const order = await getOrderWithItems(id);

    if (!order || order.userId !== userId) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json(order);
  } catch (err) {
    req.log.error(err, "Failed to get order");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
