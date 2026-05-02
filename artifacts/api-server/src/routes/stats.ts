import { Router } from "express";
import { db } from "@workspace/db";
import {
  productsTable,
  ordersTable,
  usersTable,
  reviewsTable,
} from "@workspace/db";
import { count, avg } from "drizzle-orm";

const router = Router();

router.get("/stats/store", async (req, res) => {
  try {
    const [products] = await db.select({ count: count() }).from(productsTable);
    const [orders] = await db.select({ count: count() }).from(ordersTable);
    const [users] = await db.select({ count: count() }).from(usersTable);
    const [reviews] = await db.select({ avg: avg(reviewsTable.rating) }).from(reviewsTable);

    res.json({
      totalProducts: Number(products.count),
      totalOrders: Number(orders.count),
      happyCustomers: Number(users.count),
      averageRating: parseFloat(String(reviews.avg ?? "4.8")) || 4.8,
    });
  } catch (err) {
    req.log.error(err, "Failed to get store stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
