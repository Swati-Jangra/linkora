import { requireSession } from "@/lib/auth/requireSession";
import { connectToDatabase } from "@/lib/mongodb/connect";
import { BrandProfile } from "@/models/BrandProfile";
import { brandProfileSchema } from "@/lib/validation/brand";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";

export const GET = withErrorHandling(async () => {
  const { session, error } = await requireSession();
  if (error) return error;

  await connectToDatabase();
  const profile = await BrandProfile.findOne({ userId: session.userId });
  return apiSuccess({ profile });
});

export const PUT = withErrorHandling(async (req: Request) => {
  const { session, error } = await requireSession();
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = brandProfileSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }

  await connectToDatabase();
  const profile = await BrandProfile.findOneAndUpdate(
    { userId: session.userId },
    { $set: parsed.data },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  return apiSuccess({ profile });
});
