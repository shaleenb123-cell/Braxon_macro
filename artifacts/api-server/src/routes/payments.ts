import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import crypto from "crypto";
import { CreatePaymentOrderBody, VerifyPaymentBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

// Lazily initialize Razorpay to avoid crash when keys are missing
function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return null;
  }
  // Dynamic require for ESM compatibility
  const Razorpay = require("razorpay");
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

// Create Razorpay payment order
router.post("/payments/create-order", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const body = CreatePaymentOrderBody.parse(req.body);
    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      // Stub for development without Razorpay keys
      const mockOrderId = `order_mock_${Date.now()}`;
      await db
        .update(ordersTable)
        .set({ razorpayOrderId: mockOrderId })
        .where(eq(ordersTable.id, body.orderId));

      res.json({
        razorpayOrderId: mockOrderId,
        amount: body.amount * 100,
        currency: "INR",
        keyId: "rzp_test_placeholder",
      });
      return;
    }

    const options = {
      amount: Math.round(body.amount * 100), // Razorpay expects paise
      currency: "INR",
      receipt: `order_${body.orderId}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    await db
      .update(ordersTable)
      .set({ razorpayOrderId: razorpayOrder.id })
      .where(eq(ordersTable.id, body.orderId));

    res.json({
      razorpayOrderId: razorpayOrder.id,
      amount: body.amount * 100,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    req.log.error(err, "Failed to create payment order");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Verify Razorpay payment
router.post("/payments/verify", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const body = VerifyPaymentBody.parse(req.body);
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    let isValid = false;
    if (keySecret) {
      const generatedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${body.razorpayOrderId}|${body.razorpayPaymentId}`)
        .digest("hex");

      isValid = generatedSignature === body.razorpaySignature;
    } else {
      // Dev mode - accept any payment
      isValid = true;
    }

    if (isValid) {
      await db
        .update(ordersTable)
        .set({
          paymentStatus: "paid",
          razorpayPaymentId: body.razorpayPaymentId,
          status: "confirmed",
        })
        .where(eq(ordersTable.id, body.orderId));

      // Attempt Shiprocket order creation
      await createShiprocketOrder(body.orderId).catch((err) =>
        logger.error(err, "Failed to create Shiprocket order"),
      );
    }

    res.json({ success: isValid, orderId: body.orderId });
  } catch (err) {
    req.log.error(err, "Failed to verify payment");
    res.status(500).json({ error: "Internal server error" });
  }
});

async function createShiprocketOrder(orderId: number) {
  const token = process.env.SHIPROCKET_TOKEN;
  if (!token) {
    logger.info("Shiprocket not configured, skipping shipment creation");
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, orderId));

  if (!order) return;

  try {
    const response = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        order_id: `BRAXON-${orderId}`,
        order_date: new Date().toISOString().split("T")[0],
        pickup_location: "Primary",
        billing_customer_name: "Customer",
        billing_address: order.shippingAddress,
        billing_city: order.shippingCity,
        billing_state: order.shippingState,
        billing_pincode: order.shippingPincode,
        billing_phone: order.shippingPhone,
        shipping_is_billing: true,
        payment_method: "Prepaid",
        sub_total: parseFloat(order.total),
        length: 15,
        breadth: 10,
        height: 5,
        weight: 0.5,
        order_items: [{ name: "Macropad", sku: "BRAXON-PAD", units: 1, selling_price: parseFloat(order.total) }],
      }),
    });

    const data = (await response.json()) as { order_id?: string };
    if (data.order_id) {
      await db
        .update(ordersTable)
        .set({ shiprocketOrderId: String(data.order_id) })
        .where(eq(ordersTable.id, orderId));
    }
  } catch (err) {
    logger.error(err, "Shiprocket API call failed");
  }
}

export default router;
