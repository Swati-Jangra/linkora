import { requireSession } from "@/lib/auth/requireSession";
import { getBrandContext } from "@/lib/ai/getBrandContext";
import { handleAIError } from "@/lib/ai/handleAIError";
import { aiService } from "@/lib/ai/AIService";
import { rewriteRequestSchema } from "@/lib/ai/types";
import { apiError, apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";
import { rateLimit } from "@/lib/utils/rateLimit";

export const POST = withErrorHandling(async (req: Request) => {
  const { session, error } = await requireSession();
  if (error) return error;

  const { allowed } = rateLimit(`ai:${session.userId}`, { limit: 10, windowMs: 60_000 });
  if (!allowed) return apiError("AI rate limit reached. Try again in a minute.", "AI_RATE_LIMITED", 429);

  const body = await req.json().catch(() => null);
  const parsed = rewriteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", "VALIDATION_ERROR", 422);
  }

  try {
    const brand = await getBrandContext(session.userId);
    const content = await aiService.rewritePost(brand, parsed.data.content, parsed.data.instruction);
    return apiSuccess({ content });
  } catch (err) {
    return handleAIError(err);
  }
});
