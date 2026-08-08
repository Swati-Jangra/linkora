import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";
import { verifySession } from "@/lib/auth/session";
import crypto from "crypto";
import Razorpay from "razorpay";

export const POST = withErrorHandling(async (req: Request) => {
  const session = await verifySession();
  if (!session) {
    return apiError("Unauthorized", "UNAUTHORIZED", 401);
  }

  const body = await req.json().catch(() => null);
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, plan } = body;

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !plan) {
    return apiError("Missing payment details", "VALIDATION_ERROR", 422);
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  // Verify the payment signature
  const generatedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  if (generatedSignature !== razorpaySignature) {
    return apiError("Invalid payment signature", "INVALID_SIGNATURE", 400);
  }

  try {
    // Verify payment with Razorpay
    const payment = await razorpay.payments.fetch(razorpayPaymentId);

    if (payment.status !== "captured") {
      return apiError("Payment not successful", "PAYMENT_FAILED", 400);
    }

    // Update user's plan in database
    await connectToDatabase();
    const user = await User.findById(session.userId);

    if (!user) {
      return apiError("User not found", "USER_NOT_FOUND", 404);
    }

    user.plan = plan;
    user.planUpdatedAt = new Date();
    await user.save();

    return apiSuccess({
      success: true,
      plan,
      paymentId: razorpayPaymentId,
      amount: payment.amount,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return apiError("Failed to verify payment", "PAYMENT_ERROR", 500);
  }
});