import { z } from "zod";

export const postTypeEnum = z.enum([
  "educational",
  "storytelling",
  "personal_experience",
  "technical",
  "career_advice",
  "case_study",
  "project_showcase",
  "opinion",
  "listicle",
  "question",
  "industry_insight",
  "promotional",
  "announcement",
]);
export type PostType = z.infer<typeof postTypeEnum>;

export const toneEnum = z.enum([
  "professional",
  "conversational",
  "bold",
  "witty",
  "inspirational",
  "analytical",
]);
export type Tone = z.infer<typeof toneEnum>;

/** Shape returned by AIService.generatePost() and friends. */
export const generatedPostSchema = z.object({
  hook: z.string(),
  body: z.string(),
  cta: z.string(),
  hashtags: z.array(z.string()).max(5),
  contentPillar: z.string().optional(),
  postType: postTypeEnum.optional(),
});
export type GeneratedPost = z.infer<typeof generatedPostSchema>;

export const generatedIdeaSchema = z.object({
  title: z.string(),
  hook: z.string(),
  reason: z.string(),
  contentPillar: z.string().optional(),
  postType: postTypeEnum.optional(),
});
export type GeneratedIdea = z.infer<typeof generatedIdeaSchema>;

export const contentAnalysisSchema = z.object({
  score: z.number().min(0).max(100),
  hookScore: z.number().min(0).max(100),
  readabilityScore: z.number().min(0).max(100),
  valueScore: z.number().min(0).max(100),
  originalityScore: z.number().min(0).max(100),
  issues: z.array(z.string()),
  suggestions: z.array(z.string()),
});
export type ContentAnalysis = z.infer<typeof contentAnalysisSchema>;

/** Minimal shape of brand context passed into every generation prompt. */
export interface BrandContext {
  profession: string;
  jobTitle: string;
  company?: string;
  industry: string;
  targetAudience: string;
  writingStyle: string;
  tone: string;
  expertise: string[];
  bannedTopics: string[];
  preferredCTA?: string;
}

// ── Request payload schemas (used by API routes) ─────────────────────────

export const generatePostRequestSchema = z.object({
  topic: z.string().min(3).max(500),
  contentPillar: z.string().optional(),
  postType: postTypeEnum.default("educational"),
  tone: toneEnum.default("professional"),
  goal: z.string().optional(),
  referenceMaterial: z.string().max(4000).optional(),
});
export type GeneratePostRequest = z.infer<typeof generatePostRequestSchema>;

export const generateIdeasRequestSchema = z.object({
  industry: z.string().min(2).max(120).optional(),
  profession: z.string().min(2).max(120).optional(),
  contentPillars: z.array(z.string()).optional(),
  targetAudience: z.string().max(200).optional(),
  count: z.number().int().min(1).max(30).default(10),
});
export type GenerateIdeasRequest = z.infer<typeof generateIdeasRequestSchema>;

export const rewriteRequestSchema = z.object({
  content: z.string().min(1).max(6000),
  instruction: z.string().min(2).max(300).optional(),
});
export type RewriteRequest = z.infer<typeof rewriteRequestSchema>;

export const hookRequestSchema = z.object({
  topic: z.string().min(3).max(500),
  tone: toneEnum.default("professional"),
});
export type HookRequest = z.infer<typeof hookRequestSchema>;

export const ctaRequestSchema = z.object({
  content: z.string().min(1).max(6000),
  goal: z.string().optional(),
});
export type CtaRequest = z.infer<typeof ctaRequestSchema>;

export const hashtagsRequestSchema = z.object({
  content: z.string().min(1).max(6000),
  max: z.number().int().min(1).max(5).default(5),
});
export type HashtagsRequest = z.infer<typeof hashtagsRequestSchema>;

export const analyzeRequestSchema = z.object({
  content: z.string().min(1).max(6000),
});
export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
