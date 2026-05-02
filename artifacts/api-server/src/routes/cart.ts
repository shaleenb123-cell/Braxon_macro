import { Router } from "express";
import { db } from "@workspace/db";
import { cartItemsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { AddToCartBody, UpdateCartItemParams, UpdateCartItemBody, RemoveCartItemParams } from "@workspace/api-zod";

const router = Router();

async function buildCart(userId: string) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
      product: {
        id: productsTable.id,
        name: productsTable.name,
        slug: productsTable.slug,
        description: productsTable.description,
        shortDescription: productsTable.shortDescription,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        sku: productsTable.sku,
        stock: productsTable.stock,
        imageUrl: productsTable.imageUrl,
        imageUrls: productsTable.imageUrls,
        categoryId: productsTable.categoryId,
        size: productsTable.size,
        keyCount: productsTable.keyCount,
        features: productsTable.features,
        isFeatured: productsTable.isFeatured,
        createdAt: productsTable.createdAt,
      },
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, userId));

  const mappedItems = items.map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    price: parseFloat(item.product.price) * item.quantity,
    product: {
      ...item.product,
      price: parseFloat(item.product.price),
      originalPrice: item.product.originalPrice ? parseFloat(item.product.originalPrice) : null,
      rating: null,
      reviewCount: 0,
      categoryName: null,
      createdAt: item.product.createdAt.toISOString(),
    },
  }));

  const total = mappedItems.reduce((sum, item) => sum + item.price, 0);
  const itemCount = mappedItems.reduce((sum, item) => sum + item.quantity, 0);

  return { items: mappedItems, total, itemCount };
}

// Get cart
router.get("/cart", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.json({ items: [], total: 0, itemCount: 0 });
      return;
    }
    const cart = await buildCart(userId);
    res.json(cart);
  } catch (err) {
    req.log.error(err, "Failed to get cart");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Add to cart
router.post("/cart", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const body = AddToCartBody.parse(req.body);

    // Check if item already in cart
    const [existing] = await db
      .select()
      .from(cartItemsTable)
      .where(
        and(
          eq(cartItemsTable.userId, userId),
          eq(cartItemsTable.productId, body.productId),
        ),
      );

    if (existing) {
      await db
        .update(cartItemsTable)
        .set({ quantity: existing.quantity + body.quantity })
        .where(eq(cartItemsTable.id, existing.id));
    } else {
      await db.insert(cartItemsTable).values({
        userId,
        productId: body.productId,
        quantity: body.quantity,
      });
    }

    const cart = await buildCart(userId);
    res.json(cart);
  } catch (err) {
    req.log.error(err, "Failed to add to cart");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update cart item
router.patch("/cart/:itemId", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { itemId } = UpdateCartItemParams.parse({ itemId: parseInt(req.params.itemId) });
    const body = UpdateCartItemBody.parse(req.body);

    if (body.quantity <= 0) {
      await db
        .delete(cartItemsTable)
        .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, userId)));
    } else {
      await db
        .update(cartItemsTable)
        .set({ quantity: body.quantity })
        .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, userId)));
    }

    const cart = await buildCart(userId);
    res.json(cart);
  } catch (err) {
    req.log.error(err, "Failed to update cart item");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Remove cart item
router.delete("/cart/:itemId", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { itemId } = RemoveCartItemParams.parse({ itemId: parseInt(req.params.itemId) });

    await db
      .delete(cartItemsTable)
      .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, userId)));

    const cart = await buildCart(userId);
    res.json(cart);
  } catch (err) {
    req.log.error(err, "Failed to remove cart item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
