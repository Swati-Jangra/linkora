import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IContentPillar extends Document {
  userId: Types.ObjectId;
  name: string;
  description?: string;
  keywords: string[];
  percentage: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ContentPillarSchema = new Schema<IContentPillar>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true },
    keywords: { type: [String], default: [] },
    percentage: { type: Number, min: 0, max: 100, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ContentPillar: Model<IContentPillar> =
  mongoose.models.ContentPillar ||
  mongoose.model<IContentPillar>("ContentPillar", ContentPillarSchema);
