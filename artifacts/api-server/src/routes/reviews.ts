import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { CreateReviewParams, CreateReviewBody } from "@workspace/api-zod";

const router = Router();

// Get reviews for product
router.get("/products/:id/reviews", async (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    const reviews = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.productId, productId))
      .orderBy(reviewsTable.createdAt);

    res.json(
      reviews.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error(err, "Failed to get reviews");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create review
router.post("/products/:id/reviews", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { id: productId } = CreateReviewParams.parse({ id: parseInt(req.params.id) });
    const body = CreateReviewBody.parse(req.body);

    const [review] = await db
      .insert(reviewsTable)
      .values({
        productId,
        userId,
        userName: "User",
        rating: body.rating,
        title: body.title,
        body: body.body,
        verified: "false",
      })
      .returning();

    res.status(201).json({
      ...review,
      createdAt: review.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to create review");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
