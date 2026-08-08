import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IBrandProfile extends Document {
  userId: Types.ObjectId;
  profession: string;
  jobTitle: string;
  company?: string;
  industry: string;
  experience?: string;
  skills: string[];
  expertise: string[];
  targetAudience: string;
  writingStyle: string;
  tone: string;
  personalStory?: string;
  goals: string[];
  keywords: string[];
  bannedTopics: string[];
  preferredCTA?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BrandProfileSchema = new Schema<IBrandProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    profession: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    industry: { type: String, required: true, trim: true },
    experience: { type: String, trim: true },
    skills: { type: [String], default: [] },
    expertise: { type: [String], default: [] },
    targetAudience: { type: String, required: true, trim: true },
    writingStyle: { type: String, default: "conversational" },
    tone: { type: String, default: "professional" },
    personalStory: { type: String, trim: true },
    goals: { type: [String], default: [] },
    keywords: { type: [String], default: [] },
    bannedTopics: { type: [String], default: [] },
    preferredCTA: { type: String, trim: true },
  },
  { timestamps: true }
);

export const BrandProfile: Model<IBrandProfile> =
  mongoose.models.BrandProfile || mongoose.model<IBrandProfile>("BrandProfile", BrandProfileSchema);
