import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Resume PDF must be 5 MB or smaller."
        : "Invalid resume upload.";

    response.status(400).json({ message });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      message: "Invalid request data.",
      errors: error.flatten().fieldErrors,
    });
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({ message: error.message });
    return;
  }

  response.status(500).json({
    message: "Internal server error.",
    ...(env.nodeEnv === "development" ? { detail: String(error) } : {}),
  });
};
