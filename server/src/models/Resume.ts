import mongoose, { Schema, type HydratedDocument, type Types } from "mongoose";

export interface ResumeAttrs {
  userId: Types.ObjectId;
  originalFilename: string;
  uploadedAt: Date;
  extractedText: string;
  pageCount?: number;
  jobDescription?: string;
}

export interface ResumeDocument extends ResumeAttrs {
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<ResumeDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    originalFilename: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    uploadedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    extractedText: {
      type: String,
      required: true,
    },
    pageCount: {
      type: Number,
      min: 1,
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: 10000,
    },
  },
  {
    timestamps: true,
  },
);

export type ResumeHydratedDocument = HydratedDocument<ResumeDocument>;

export const Resume =
  mongoose.models.Resume ??
  mongoose.model<ResumeDocument>("Resume", resumeSchema);
