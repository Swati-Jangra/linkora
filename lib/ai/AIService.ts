import type { AIProvider } from "./provider";
import { OpenAIProvider } from "./openaiProvider";
import { buildLinkedInSystemPrompt, QUALITY_CHECK_SYSTEM_PROMPT } from "./prompts";
import {
  generatedPostSchema,
  generatedIdeaSchema,
  contentAnalysisSchema,
  type BrandContext,
  type GeneratedPost,
  type GeneratedIdea,
  type ContentAnalysis,
  type GeneratePostRequest,
  type GenerateIdeasRequest,
} from "./types";
import { AIProviderError } from "./provider";

/** Strips ```json fences etc. before JSON.parse, per copyright/robustness guidance. */
function parseJsonResponse(raw: string): unknown {
  const cleaned = raw.replace(/^```json\s*|^```\s*|```$/gm, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AIProviderError(
      "The AI provider returned a response that could not be parsed as JSON.",
      "INVALID_RESPONSE"
    );
  }
}

export class AIService {
  constructor(private readonly provider: AIProvider = new OpenAIProvider()) {}

  async generatePost(brand: BrandContext, req: GeneratePostRequest): Promise<GeneratedPost> {
    const system = buildLinkedInSystemPrompt(brand);
    const prompt = `Write a LinkedIn post as JSON with keys: hook, body, cta, hashtags (array of up to 5, no "#" prefix), contentPillar, postType.

Topic: ${req.topic}
Post type: ${req.postType}
Tone: ${req.tone}
${req.contentPillar ? `Content pillar: ${req.contentPillar}` : ""}
${req.goal ? `Goal of this post: ${req.goal}` : ""}
${req.referenceMaterial ? `Reference material to draw from (do not copy verbatim, use only as factual grounding):\n${req.referenceMaterial}` : ""}`;

    const result = await this.provider.complete({ system, prompt, jsonMode: true, temperature: 0.85 });
    const parsed = generatedPostSchema.safeParse(parseJsonResponse(result.text));
    if (!parsed.success) {
      throw new AIProviderError("AI response did not match the expected post shape.", "INVALID_RESPONSE");
    }
    return parsed.data;
  }

  async generateIdeas(brand: BrandContext, req: GenerateIdeasRequest): Promise<GeneratedIdea[]> {
    const system = buildLinkedInSystemPrompt(brand);
    const prompt = `Generate ${req.count} distinct LinkedIn content ideas as a JSON object: { "ideas": [ { "title", "hook", "reason", "contentPillar", "postType" }, ... ] }.

${req.industry ? `Industry: ${req.industry}` : ""}
${req.profession ? `Profession: ${req.profession}` : ""}
${req.contentPillars?.length ? `Content pillars to draw from: ${req.contentPillars.join(", ")}` : ""}
${req.targetAudience ? `Target audience: ${req.targetAudience}` : ""}

Each idea must be genuinely distinct in angle, not a rephrasing of another idea in the list.`;

    const result = await this.provider.complete({ system, prompt, jsonMode: true, temperature: 0.9, maxTokens: 1800 });
    const parsed = parseJsonResponse(result.text);
    const ideasArray = (parsed as { ideas?: unknown[] })?.ideas ?? parsed;

    if (!Array.isArray(ideasArray)) {
      throw new AIProviderError("AI response did not include an ideas array.", "INVALID_RESPONSE");
    }
    return ideasArray.map((idea) => generatedIdeaSchema.parse(idea));
  }

  async rewritePost(brand: BrandContext, content: string, instruction?: string): Promise<string> {
    const system = buildLinkedInSystemPrompt(brand);
    const prompt = `Rewrite the following LinkedIn post${instruction ? ` with this instruction: ${instruction}` : " to be clearer and stronger while preserving all facts and the author's voice"}. Return only the rewritten post text, no preamble.\n\n---\n${content}`;
    const result = await this.provider.complete({ system, prompt, temperature: 0.7 });
    return result.text.trim();
  }

  async improvePost(brand: BrandContext, content: string): Promise<string> {
    return this.rewritePost(brand, content, "improve clarity, flow, and impact without changing the meaning");
  }

  async shortenPost(brand: BrandContext, content: string): Promise<string> {
    return this.rewritePost(brand, content, "shorten significantly while keeping the core message and hook");
  }

  async expandPost(brand: BrandContext, content: string): Promise<string> {
    return this.rewritePost(brand, content, "expand with more concrete detail and examples, staying factual");
  }

  async changeTone(brand: BrandContext, content: string, tone: string): Promise<string> {
    return this.rewritePost(brand, content, `rewrite in a ${tone} tone`);
  }

  async generateHook(brand: BrandContext, topic: string): Promise<string> {
    const system = buildLinkedInSystemPrompt(brand);
    const prompt = `Write one strong, scroll-stopping first line (hook) for a LinkedIn post about: ${topic}. Return only the hook text, nothing else.`;
    const result = await this.provider.complete({ system, prompt, temperature: 0.9, maxTokens: 120 });
    return result.text.trim().replace(/^["']|["']$/g, "");
  }

  async generateCTA(brand: BrandContext, content: string, goal?: string): Promise<string> {
    const system = buildLinkedInSystemPrompt(brand);
    const prompt = `Write one natural, non-salesy call-to-action line for the LinkedIn post below${goal ? `, aimed at this goal: ${goal}` : ""}. Return only the CTA text.\n\n---\n${content}`;
    const result = await this.provider.complete({ system, prompt, temperature: 0.8, maxTokens: 80 });
    return result.text.trim().replace(/^["']|["']$/g, "");
  }

  async generateHashtags(brand: BrandContext, content: string, max = 5): Promise<string[]> {
    const system = buildLinkedInSystemPrompt(brand);
    const prompt = `Suggest up to ${max} relevant, non-generic LinkedIn hashtags for the post below. Return only a JSON object: { "hashtags": string[] } with no "#" prefix.\n\n---\n${content}`;
    const result = await this.provider.complete({ system, prompt, jsonMode: true, temperature: 0.6, maxTokens: 150 });
    const parsed = parseJsonResponse(result.text) as { hashtags?: unknown };
    if (!Array.isArray(parsed.hashtags)) {
      throw new AIProviderError("AI response did not include a hashtags array.", "INVALID_RESPONSE");
    }
    return parsed.hashtags.slice(0, max).map(String);
  }

  async analyzeContent(content: string): Promise<ContentAnalysis> {
    const result = await this.provider.complete({
      system: QUALITY_CHECK_SYSTEM_PROMPT,
      prompt: content,
      jsonMode: true,
      temperature: 0.3,
      maxTokens: 500,
    });
    const parsed = contentAnalysisSchema.safeParse(parseJsonResponse(result.text));
    if (!parsed.success) {
      throw new AIProviderError("AI response did not match the expected analysis shape.", "INVALID_RESPONSE");
    }
    return parsed.data;
  }

  async generateContentCalendar(brand: BrandContext, pillars: string[], postsPerWeek: number): Promise<GeneratedIdea[]> {
    return this.generateIdeas(brand, {
      contentPillars: pillars,
      count: Math.min(postsPerWeek * 4, 30),
    });
  }
}

/** Shared singleton — swap the provider here if you add a second AI backend. */
export const aiService = new AIService();
