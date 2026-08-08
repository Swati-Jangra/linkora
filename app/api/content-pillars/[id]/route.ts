import { requireSession } from "@/lib/auth/requireSession";
import { connectToDatabase } from "@/lib/mongodb/connect";
import { ContentPillar } from "@/models/ContentPillar";
import { contentPillarSchema } from "@/lib/validation/brand";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";

export const PUT = withErrorHandling(async (req: Request) => {
  const { session, error } = await requireSession();
  if (error) return error;

  const url = new URL(req.url);
  const id = url.pathname.split("/").pop();

  const body = await req.json().catch(() => null);
  const parsed = contentPillarSchema.partial().safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }

  await connectToDatabase();
  const pillar = await ContentPillar.findOneAndUpdate(
    { _id: id, userId: session.userId },
    { $set: parsed.data },
    { new: true }
  );

  if (!pillar) {
    return apiError("Content pillar not found.", "NOT_FOUND", 404);
  }

  return apiSuccess({ pillar });
});

export const DELETE = withErrorHandling(async (req: Request) => {
  const { session, error } = await requireSession();
  if (error) return error;

  const url = new URL(req.url);
  const id = url.pathname.split("/").pop();

  await connectToDatabase();
  const result = await ContentPillar.findOneAndDelete({ _id: id, userId: session.userId });

  if (!result) {
    return apiError("Content pillar not found.", "NOT_FOUND", 404);
  }

  return apiSuccess({ deleted: true });
});
