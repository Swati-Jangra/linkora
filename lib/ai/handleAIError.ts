import { AIProviderError } from "./provider";
import { MissingBrandProfileError } from "./getBrandContext";
import { apiError } from "@/lib/utils/apiResponse";

export function handleAIError(err: unknown) {
  if (err instanceof MissingBrandProfileError) {
    return apiError(err.message, "BRAND_PROFILE_REQUIRED", 412);
  }
  if (err instanceof AIProviderError) {
    if (err.code === "MISSING_API_KEY") {
      return apiError(
        "AI generation isn't configured yet. Add OPENAI_API_KEY to enable it.",
        "AI_NOT_CONFIGURED",
        503
      );
    }
    if (err.code === "RATE_LIMITED") {
      return apiError(err.message, "AI_RATE_LIMITED", 429);
    }
    return apiError("The AI provider couldn't generate a valid response. Please try again.", "AI_PROVIDER_ERROR", 502);
  }
  throw err; // let withErrorHandling's outer catch handle unknown errors
}
