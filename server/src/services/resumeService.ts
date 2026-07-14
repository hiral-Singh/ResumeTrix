import { PDFParse } from "pdf-parse";
import { Types } from "mongoose";
import { Resume } from "../models/Resume.js";
import { HttpError } from "../utils/httpError.js";

export interface CreateResumeInput {
  userId: string;
  originalFilename: string;
  fileBuffer: Buffer;
  jobDescription?: string;
}

export interface CreateResumeResult {
  resumeId: string;
  pageCount?: number;
}

function normalizeOptionalText(value: unknown) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : undefined;
}

async function extractPdfText(fileBuffer: Buffer) {
  const parser = new PDFParse({ data: fileBuffer });

  try {
    const result = await parser.getText({ pageJoiner: "\n\n" });
    const extractedText = result.text.trim();

    if (!extractedText) {
      throw new HttpError("No text could be extracted from this PDF.", 422);
    }

    return {
      extractedText,
      pageCount: result.total > 0 ? result.total : undefined,
    };
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError("Unable to parse the uploaded PDF.", 422);
  } finally {
    await parser.destroy();
  }
}

export async function createResumeFromPdf(input: CreateResumeInput) {
  if (!Types.ObjectId.isValid(input.userId)) {
    throw new HttpError("Invalid authenticated user.", 401);
  }

  const { extractedText, pageCount } = await extractPdfText(input.fileBuffer);
  const resume = await Resume.create({
    userId: new Types.ObjectId(input.userId),
    originalFilename: input.originalFilename,
    uploadedAt: new Date(),
    extractedText,
    pageCount,
    jobDescription: normalizeOptionalText(input.jobDescription),
  });

  return {
    resumeId: String(resume._id),
    pageCount,
  } satisfies CreateResumeResult;
}
