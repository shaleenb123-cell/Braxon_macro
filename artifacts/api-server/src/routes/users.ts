import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth, clerkClient } from "@clerk/express";
import { UpsertUserProfileBody } from "@workspace/api-zod";

const router = Router();

router.get("/users/profile", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.clerkUserId, userId));

    if (!user) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    res.json({
      ...user,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to get user profile");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users/profile", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const body = UpsertUserProfileBody.parse(req.body);

    // Try to get email from Clerk
    let email = "user@example.com";
    try {
      const clerkUser = await (clerkClient as any).users.getUser(userId);
      email = clerkUser.emailAddresses?.[0]?.emailAddress ?? email;
    } catch {
      // ignore
    }

    const [existing] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.clerkUserId, userId));

    let user;
    if (existing) {
      [user] = await db
        .update(usersTable)
        .set({
          name: body.name,
          phone: body.phone,
          address: body.address,
          city: body.city,
          state: body.state,
          pincode: body.pincode,
        })
        .where(eq(usersTable.clerkUserId, userId))
        .returning();
    } else {
      [user] = await db
        .insert(usersTable)
        .values({
          clerkUserId: userId,
          email,
          name: body.name,
          phone: body.phone,
          address: body.address,
          city: body.city,
          state: body.state,
          pincode: body.pincode,
        })
        .returning();
    }

    res.json({
      ...user,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to upsert user profile");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
