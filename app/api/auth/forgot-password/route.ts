import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { forgotPasswordSchema } from "@/lib/auth/schemas";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";
import { getClientIp, rateLimit } from "@/lib/utils/rateLimit";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export const POST = withErrorHandling(async (req: Request) => {
  const ip = getClientIp(req);
  const { allowed } = rateLimit(`forgot-password:${ip}`, { limit: 5, windowMs: 60_000 });
  if (!allowed) {
    return apiError("Too many attempts. Try again in a minute.", "RATE_LIMITED", 429);
  }

  const body = await req.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }

  await connectToDatabase();
  const user = await User.findOne({ email: parsed.data.email });

  // Always return success, even if the user doesn't exist, to avoid leaking
  // which emails are registered.
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.passwordResetToken = token;
    user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    // TODO(email integration): send `token` via a transactional email
    // provider (Resend/SendGrid/SES). Never return the raw token in the API
    // response in production.
    console.info(`[auth] password reset token generated for ${user.email}`);
  }

  return apiSuccess({ message: "If that email exists, a reset link has been sent." });
});
