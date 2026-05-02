import { Router } from "express";
import { db } from "@workspace/db";
import {
  faqsTable,
  supportTicketsTable,
  downloadsTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import {
  CreateSupportTicketBody,
} from "@workspace/api-zod";

const router = Router();

// FAQs
router.get("/faqs", async (req, res) => {
  try {
    const faqs = await db
      .select()
      .from(faqsTable)
      .orderBy(faqsTable.order);
    res.json(faqs);
  } catch (err) {
    req.log.error(err, "Failed to list FAQs");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Support tickets
router.get("/support/tickets", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const tickets = await db
      .select()
      .from(supportTicketsTable)
      .where(eq(supportTicketsTable.userId, userId))
      .orderBy(desc(supportTicketsTable.createdAt));

    res.json(
      tickets.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error(err, "Failed to list support tickets");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/support/tickets", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const body = CreateSupportTicketBody.parse(req.body);

    const [ticket] = await db
      .insert(supportTicketsTable)
      .values({
        userId,
        subject: body.subject,
        message: body.message,
        orderId: body.orderId ?? null,
        status: "open",
      })
      .returning();

    res.status(201).json({
      ...ticket,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Failed to create support ticket");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Downloads
router.get("/downloads", async (req, res) => {
  try {
    const downloads = await db
      .select()
      .from(downloadsTable)
      .orderBy(desc(downloadsTable.createdAt));

    res.json(
      downloads.map((d) => ({
        ...d,
        createdAt: d.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error(err, "Failed to list downloads");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
