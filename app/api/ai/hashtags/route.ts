import { requireSession } from "@/lib/auth/requireSession";
import { getBrandContext } from "@/lib/ai/getBrandContext";
import { handleAIError } from "@/lib/ai/handleAIError";
import { aiService } from "@/lib/ai/AIService";
import { hashtagsRequestSchema } from "@/lib/ai/types";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";
import { rateLimit } from "@/lib/utils/rateLimit";

export const POST = withErrorHandling(async (req: Request) => {
  const { session, error } = await requireSession();
  if (error) return error;

  const { allowed } = rateLimit(`ai:${session.userId}`, { limit: 10, windowMs: 60_000 });
  if (!allowed) return apiError("AI rate limit reached. Try again in a minute.", "AI_RATE_LIMITED", 429);

  const body = await req.json().catch(() => null);
  const parsed = hashtagsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }

  try {
    const brand = await getBrandContext(session.userId);
    const hashtags = await aiService.generateHashtags(brand, parsed.data.content, parsed.data.max);
    return apiSuccess({ hashtags });
  } catch (err) {
    return handleAIError(err);
  }
});
