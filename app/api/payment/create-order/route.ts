import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { createSessionCookie } from "@/lib/auth/session";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";
import { verifySession } from "@/lib/auth/session";
import Razorpay from "razorpay";

const createOrderSchema = {
  amount: "number",
  currency: "string",
  plan: "string",
};

export const POST = withErrorHandling(async (req: Request) => {
  const session = await verifySession();
  if (!session) {
    return apiError("Unauthorized", "UNAUTHORIZED", 401);
  }

  const body = await req.json().catch(() => null);
  const { amount, currency = "INR", plan } = body;

  if (!amount || !plan) {
    return apiError("Amount and plan are required", "VALIDATION_ERROR", 422);
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  try {
    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency,
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: session.userId,
        plan,
      },
    };

    const order = await razorpay.orders.create(options);

    return apiSuccess({
      orderId: order.id,
      currency: order.currency,
      amount: order.amount,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    return apiError("Failed to create payment order", "PAYMENT_ERROR", 500);
  }
});