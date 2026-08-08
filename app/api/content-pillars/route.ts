import { requireSession } from "@/lib/auth/requireSession";
import { connectToDatabase } from "@/lib/mongodb/connect";
import { ContentPillar } from "@/models/ContentPillar";
import { contentPillarSchema } from "@/lib/validation/brand";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";

export const GET = withErrorHandling(async () => {
  const { session, error } = await requireSession();
  if (error) return error;

  await connectToDatabase();
  const pillars = await ContentPillar.find({ userId: session.userId }).sort({ createdAt: 1 });
  return apiSuccess({ pillars });
});

export const POST = withErrorHandling(async (req: Request) => {
  const { session, error } = await requireSession();
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = contentPillarSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }

  await connectToDatabase();
  const pillar = await ContentPillar.create({ ...parsed.data, userId: session.userId });
  return apiSuccess({ pillar }, 201);
});
