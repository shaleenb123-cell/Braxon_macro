import { Router } from "express";
import { db } from "@workspace/db";
import {
  productsTable,
  categoriesTable,
  reviewsTable,
} from "@workspace/db";
import { eq, like, avg, count, sql } from "drizzle-orm";
import {
  ListProductsQueryParams,
  CreateProductBody,
  GetProductParams,
  UpdateProductParams,
  UpdateProductBody,
} from "@workspace/api-zod";

const router = Router();

// List products
router.get("/products", async (req, res) => {
  try {
    const query = ListProductsQueryParams.parse(req.query);
    let dbQuery = db
      .select({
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
        categoryName: categoriesTable.name,
        rating: avg(reviewsTable.rating),
        reviewCount: count(reviewsTable.id),
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .leftJoin(reviewsTable, eq(productsTable.id, reviewsTable.productId))
      .groupBy(productsTable.id, categoriesTable.name);

    const products = await dbQuery;

    let filtered = products;
    if (query.category) {
      filtered = filtered.filter((p) => p.categoryName === query.category);
    }
    if (query.featured) {
      filtered = filtered.filter((p) => p.isFeatured === "true");
    }
    if (query.search) {
      const s = query.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s),
      );
    }

    res.json(
      filtered.map((p) => ({
        ...p,
        price: parseFloat(p.price),
        originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : null,
        rating: p.rating ? parseFloat(String(p.rating)) : null,
        reviewCount: Number(p.reviewCount),
        createdAt: p.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error(err, "Failed to list products");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Featured products
router.get("/products/featured", async (req, res) => {
  try {
    const products = await db
      .select({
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
        categoryName: categoriesTable.name,
        rating: avg(reviewsTable.rating),
        reviewCount: count(reviewsTable.id),
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .leftJoin(reviewsTable, eq(productsTable.id, reviewsTable.productId))
      .where(eq(productsTable.isFeatured, "true"))
      .groupBy(productsTable.id, categoriesTable.name);

    res.json(
      products.map((p) => ({
        ...p,
        price: parseFloat(p.price),
        originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : null,
        rating: p.rating ? parseFloat(String(p.rating)) : null,
        reviewCount: Number(p.reviewCount),
        createdAt: p.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error(err, "Failed to list featured products");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single product
router.get("/products/:id", async (req, res) => {
  try {
    const { id } = GetProductParams.parse({ id: parseInt(req.params.id) });
    const [product] = await db
      .select({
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
        categoryName: categoriesTable.name,
        rating: avg(reviewsTable.rating),
        reviewCount: count(reviewsTable.id),
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .leftJoin(reviewsTable, eq(productsTable.id, reviewsTable.productId))
      .where(eq(productsTable.id, id))
      .groupBy(productsTable.id, categoriesTable.name);

    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json({
      ...product,
      price: parseFloat(product.price),
      originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : null,
      rating: product.rating ? parseFloat(String(product.rating)) : null,
      reviewCount: Number(product.reviewCount),
      createdAt: product.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to get product");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create product
router.post("/products", async (req, res) => {
  try {
    const body = CreateProductBody.parse(req.body);
    const [product] = await db
      .insert(productsTable)
      .values({
        ...body,
        price: String(body.price),
        originalPrice: body.originalPrice ? String(body.originalPrice) : null,
      })
      .returning();

    res.status(201).json({
      ...product,
      price: parseFloat(product.price),
      originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : null,
      rating: null,
      reviewCount: 0,
      categoryName: null,
      createdAt: product.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to create product");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update product
router.patch("/products/:id", async (req, res) => {
  try {
    const { id } = UpdateProductParams.parse({ id: parseInt(req.params.id) });
    const body = UpdateProductBody.parse(req.body);
    const updateData: Record<string, unknown> = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.price !== undefined) updateData.price = String(body.price);
    if (body.stock !== undefined) updateData.stock = body.stock;
    if (body.isFeatured !== undefined) updateData.isFeatured = body.isFeatured;

    const [product] = await db
      .update(productsTable)
      .set(updateData)
      .where(eq(productsTable.id, id))
      .returning();

    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json({
      ...product,
      price: parseFloat(product.price),
      originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : null,
      rating: null,
      reviewCount: 0,
      categoryName: null,
      createdAt: product.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to update product");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Categories
router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    res.json(categories);
  } catch (err) {
    req.log.error(err, "Failed to list categories");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
