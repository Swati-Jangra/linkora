import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth/password";
import { resetPasswordSchema } from "@/lib/auth/schemas";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";

export const POST = withErrorHandling(async (req: Request) => {
  const body = await req.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }
  const { token, password } = parsed.data;

  await connectToDatabase();

  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    return apiError("This reset link is invalid or has expired.", "INVALID_RESET_TOKEN", 400);
  }

  user.passwordHash = await hashPassword(password);
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  return apiSuccess({ message: "Password updated. You can now log in." });
});
