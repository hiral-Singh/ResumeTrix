import type { RequestHandler } from "express";
import { analyzeResume } from "../services/analysisService.js";
import { createResumeFromPdf } from "../services/resumeService.js";
import { HttpError } from "../utils/httpError.js";

export const uploadResume: RequestHandler = async (request, response, next) => {
  try {
    if (!request.auth?.userId) {
      throw new HttpError("Authentication required.", 401);
    }

    if (!request.file) {
      throw new HttpError("A PDF resume file is required.", 400);
    }

    const result = await createResumeFromPdf({
      userId: request.auth.userId,
      originalFilename: request.file.originalname,
      fileBuffer: request.file.buffer,
      jobDescription: request.body.jobDescription,
    });

    response.status(201).json({
      message: "Resume uploaded and parsed successfully.",
      resumeId: result.resumeId,
      pageCount: result.pageCount,
    });
  } catch (error) {
    next(error);
  }
};

export const analyzeUploadedResume: RequestHandler = async (
  request,
  response,
  next,
) => {
  try {
    if (!request.auth?.userId) {
      throw new HttpError("Authentication required.", 401);
    }

    if (typeof request.params.resumeId !== "string") {
      throw new HttpError("Invalid resume ID.", 400);
    }

    const analysis = await analyzeResume({
      resumeId: request.params.resumeId,
      userId: request.auth.userId,
    });

    response.status(200).json({ analysis });
  } catch (error) {
    next(error);
  }
};
