import { Router } from "express";
import multer from "multer";
import {
  analyzeUploadedResume,
  uploadResume,
} from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { HttpError } from "../utils/httpError.js";

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_request, file, callback) => {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      callback(new HttpError("Only PDF resume uploads are supported.", 400));
      return;
    }

    callback(null, true);
  },
});

export const resumeRouter = Router();

resumeRouter.use(requireAuth);
resumeRouter.post("/", upload.single("resume"), uploadResume);
resumeRouter.post("/:resumeId/analyze", analyzeUploadedResume);
