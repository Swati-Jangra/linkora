import { AIProviderError, type AICompletionRequest, type AICompletionResult, type AIProvider } from "./provider";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";

  async complete(req: AICompletionRequest): Promise<AICompletionResult> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new AIProviderError(
        "OPENAI_API_KEY is not configured on the server.",
        "MISSING_API_KEY"
      );
    }

    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        temperature: req.temperature ?? 0.8,
        max_tokens: req.maxTokens ?? 900,
        response_format: req.jsonMode ? { type: "json_object" } : undefined,
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.prompt },
        ],
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      if (res.status === 429) {
        throw new AIProviderError("OpenAI rate limit reached. Try again shortly.", "RATE_LIMITED");
      }
      throw new AIProviderError(`OpenAI request failed (${res.status}): ${body}`, "PROVIDER_ERROR");
    }

    const json = await res.json();
    const text = json?.choices?.[0]?.message?.content;
    if (typeof text !== "string") {
      throw new AIProviderError("OpenAI returned an unexpected response shape.", "INVALID_RESPONSE");
    }

    return {
      text,
      model: json.model ?? DEFAULT_MODEL,
      usage: {
        inputTokens: json.usage?.prompt_tokens ?? 0,
        outputTokens: json.usage?.completion_tokens ?? 0,
      },
    };
  }
}
