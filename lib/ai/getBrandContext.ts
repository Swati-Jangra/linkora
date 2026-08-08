import { connectToDatabase } from "@/lib/mongodb/connect";
import { BrandProfile } from "@/models/BrandProfile";
import type { BrandContext } from "./types";

export class MissingBrandProfileError extends Error {
  constructor() {
    super("Set up your Brand Profile before generating content.");
    this.name = "MissingBrandProfileError";
  }
}

export async function getBrandContext(userId: string): Promise<BrandContext> {
  await connectToDatabase();
  const profile = await BrandProfile.findOne({ userId });

  if (!profile) {
    throw new MissingBrandProfileError();
  }

  return {
    profession: profile.profession,
    jobTitle: profile.jobTitle,
    company: profile.company,
    industry: profile.industry,
    targetAudience: profile.targetAudience,
    writingStyle: profile.writingStyle,
    tone: profile.tone,
    expertise: profile.expertise,
    bannedTopics: profile.bannedTopics,
    preferredCTA: profile.preferredCTA,
  };
}
