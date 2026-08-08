import { getSession } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";

export const GET = withErrorHandling(async () => {
  const session = await getSession();
  if (!session) {
    return apiError("Not authenticated.", "UNAUTHENTICATED", 401);
  }

  await connectToDatabase();
  const user = await User.findById(session.userId);
  if (!user) {
    return apiError("User not found.", "USER_NOT_FOUND", 404);
  }

  return apiSuccess({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      plan: user.plan,
      avatar: user.avatar,
      timezone: user.timezone,
      onboardingCompleted: user.onboardingCompleted,
    },
  });
});
