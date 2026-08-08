import { z } from "zod";

export const brandProfileSchema = z.object({
  profession: z.string().min(2).max(120),
  jobTitle: z.string().min(2).max(120),
  company: z.string().max(120).optional(),
  industry: z.string().min(2).max(120),
  experience: z.string().max(500).optional(),
  skills: z.array(z.string()).default([]),
  expertise: z.array(z.string()).default([]),
  targetAudience: z.string().min(2).max(300),
  writingStyle: z.string().min(2).max(60).default("conversational"),
  tone: z.string().min(2).max(60).default("professional"),
  personalStory: z.string().max(1000).optional(),
  goals: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  bannedTopics: z.array(z.string()).default([]),
  preferredCTA: z.string().max(200).optional(),
});
export type BrandProfileInput = z.infer<typeof brandProfileSchema>;

export const contentPillarSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(300).optional(),
  keywords: z.array(z.string()).default([]),
  percentage: z.number().min(0).max(100).default(0),
  active: z.boolean().default(true),
});
export type ContentPillarInput = z.infer<typeof contentPillarSchema>;
