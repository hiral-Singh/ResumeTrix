import { Types } from "mongoose";
import { Resume } from "../models/Resume.js";
import { HttpError } from "../utils/httpError.js";
import { analyzeJdAlignmentWithGemini } from "./geminiJdAnalysisService.js";
import { preprocessText } from "./preprocessingService.js";
import { evaluateResumeCompleteness } from "./resumeCompletenessService.js";
import { buildResumeEvidenceUnits } from "./resumeEvidenceService.js";
import { calculateSemanticSimilarity } from "./semanticSimilarityService.js";

export async function analyzeResume({
  resumeId,
  userId,
}: {
  resumeId: string;
  userId: string;
}) {
  if (!Types.ObjectId.isValid(resumeId)) {
    throw new HttpError("Invalid resume ID.", 400);
  }

  const resume = await Resume.findOne({
    _id: resumeId,
    userId: new Types.ObjectId(userId),
  });

  if (!resume) {
    throw new HttpError("Resume not found.", 404);
  }

  if (!resume.jobDescription?.trim()) {
    throw new HttpError("A job description is required for resume analysis.", 400);
  }

  const preprocessedResume = preprocessText(resume.extractedText);
  const resumeQualityChecks = evaluateResumeCompleteness(preprocessedResume);
  const semanticMatch = await calculateSemanticSimilarity({
    resumeText: resume.extractedText,
    jobDescription: resume.jobDescription,
  });
  const evidenceUnits = buildResumeEvidenceUnits(resume.extractedText);
  const jdAlignment = await analyzeJdAlignmentWithGemini({
    jobDescription: resume.jobDescription,
    evidenceUnits,
  });

  return {
    resumeId: String(resume._id),
    semanticMatch,
    resumeQualityChecks,
    jdAlignment,
  };
}
