import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { GetOrderTrackingParams } from "@workspace/api-zod";

const router = Router();

router.get("/orders/:id/tracking", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { id } = GetOrderTrackingParams.parse({ id: parseInt(req.params.id) });

    const [order] = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.id, id));

    if (!order || order.userId !== userId) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    // If we have a Shiprocket tracking ID, try to fetch live tracking
    if (order.shiprocketOrderId && process.env.SHIPROCKET_TOKEN) {
      try {
        const response = await fetch(
          `https://apiv2.shiprocket.in/v1/external/orders/show/${order.shiprocketOrderId}`,
          {
            headers: {
              Authorization: `Bearer ${process.env.SHIPROCKET_TOKEN}`,
            },
          },
        );
        const data = (await response.json()) as {
          data?: {
            shipments?: Array<{
              awb?: string;
              courier_name?: string;
              status?: string;
              etd?: string;
            }>;
          };
        };
        const shipment = data?.data?.shipments?.[0];

        if (shipment) {
          res.json({
            orderId: id,
            trackingId: shipment.awb ?? order.trackingId,
            courier: shipment.courier_name ?? null,
            status: shipment.status ?? order.status,
            estimatedDelivery: shipment.etd ?? null,
            events: [],
          });
          return;
        }
      } catch {
        req.log.warn("Failed to fetch Shiprocket tracking, using local data");
      }
    }

    // Return local tracking info
    const events = [];
    if (order.status !== "pending") {
      events.push({
        timestamp: order.createdAt.toISOString(),
        location: "Warehouse",
        status: "Order Placed",
        description: "Your order has been placed and is being processed",
      });
    }
    if (order.status === "confirmed" || order.status === "shipped" || order.status === "delivered") {
      events.push({
        timestamp: new Date(order.createdAt.getTime() + 2 * 60 * 60 * 1000).toISOString(),
        location: "Bengaluru, Karnataka",
        status: "Order Confirmed",
        description: "Payment confirmed. Preparing your macropad for shipment",
      });
    }
    if (order.status === "shipped" || order.status === "delivered") {
      events.push({
        timestamp: new Date(order.createdAt.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        location: "Bengaluru, Karnataka",
        status: "Shipped",
        description: "Your order has been dispatched via courier",
      });
    }
    if (order.status === "delivered") {
      events.push({
        timestamp: new Date(order.createdAt.getTime() + 72 * 60 * 60 * 1000).toISOString(),
        location: order.shippingCity,
        status: "Delivered",
        description: "Your order has been delivered",
      });
    }

    res.json({
      orderId: id,
      trackingId: order.trackingId,
      courier: null,
      status: order.status,
      estimatedDelivery: null,
      events,
    });
  } catch (err) {
    req.log.error(err, "Failed to get tracking");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
