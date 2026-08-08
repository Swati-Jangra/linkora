/**
 * Abstraction over "call an LLM with a system+user prompt and get text/JSON
 * back". AIService (lib/ai/AIService.ts) only talks to this interface, so
 * swapping OpenAI for another provider later means writing one new adapter,
 * not touching every call site.
 */
export interface AICompletionRequest {
  system: string;
  prompt: string;
  /** Ask the provider to return strict JSON (no prose, no code fences). */
  jsonMode?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export interface AICompletionResult {
  text: string;
  model: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface AIProvider {
  readonly name: string;
  complete(req: AICompletionRequest): Promise<AICompletionResult>;
}

export class AIProviderError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "MISSING_API_KEY"
      | "PROVIDER_ERROR"
      | "INVALID_RESPONSE"
      | "RATE_LIMITED"
  ) {
    super(message);
    this.name = "AIProviderError";
  }
}
