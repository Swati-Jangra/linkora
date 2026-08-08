import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionCookie } from "@/lib/auth/session";
import { loginSchema } from "@/lib/auth/schemas";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";
import { getClientIp, rateLimit } from "@/lib/utils/rateLimit";

export const POST = withErrorHandling(async (req: Request) => {
  const ip = getClientIp(req);
  const { allowed } = rateLimit(`login:${ip}`, { limit: 5, windowMs: 60_000 });
  if (!allowed) {
    return apiError("Too many attempts. Try again in a minute.", "RATE_LIMITED", 429);
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }
  const { email, password } = parsed.data;

  await connectToDatabase();

  // Explicitly select passwordHash since the schema excludes it by default.
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) {
    return apiError("Invalid email or password.", "INVALID_CREDENTIALS", 401);
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return apiError("Invalid email or password.", "INVALID_CREDENTIALS", 401);
  }

  await createSessionCookie({ userId: user.id, role: user.role });

  return apiSuccess({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      plan: user.plan,
      onboardingCompleted: user.onboardingCompleted,
    },
  });
});
