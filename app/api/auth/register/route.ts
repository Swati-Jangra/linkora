import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth/password";
import { createSessionCookie } from "@/lib/auth/session";
import { registerSchema } from "@/lib/auth/schemas";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";
import { getClientIp, rateLimit } from "@/lib/utils/rateLimit";

export const POST = withErrorHandling(async (req: Request) => {
  const ip = getClientIp(req);
  const { allowed } = rateLimit(`register:${ip}`, { limit: 5, windowMs: 60_000 });
  if (!allowed) {
    return apiError("Too many attempts. Try again in a minute.", "RATE_LIMITED", 429);
  }

  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }
  const { name, email, password } = parsed.data;

  await connectToDatabase();

  const existing = await User.findOne({ email });
  if (existing) {
    return apiError("An account with this email already exists.", "EMAIL_TAKEN", 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash });

  await createSessionCookie({ userId: user.id, role: user.role });

  return apiSuccess(
    {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        plan: user.plan,
        onboardingCompleted: user.onboardingCompleted,
      },
    },
    201
  );
});
