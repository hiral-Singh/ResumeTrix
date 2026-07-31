import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export interface SemanticSimilarityResult {
  score: number;
  rawScore: number;
  method: string;
  model: string;
}

interface SemanticSimilarityResponse {
  score?: unknown;
  rawScore?: unknown;
  method?: unknown;
  model?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorDetail(data: unknown) {
  if (isRecord(data) && typeof data.detail === "string") {
    return data.detail;
  }

  return "Semantic similarity service request failed.";
}

function assertSemanticSimilarityResponse(
  data: unknown,
): SemanticSimilarityResult {
  if (!isRecord(data)) {
    throw new HttpError("Semantic similarity service returned an invalid response.", 502);
  }

  if (
    typeof data.score !== "number" ||
    typeof data.rawScore !== "number" ||
    typeof data.method !== "string" ||
    typeof data.model !== "string"
  ) {
    throw new HttpError("Semantic similarity service returned an invalid response.", 502);
  }

  return {
    score: data.score,
    rawScore: data.rawScore,
    method: data.method,
    model: data.model,
  };
}

export async function calculateSemanticSimilarity({
  resumeText,
  jobDescription,
}: {
  resumeText: string;
  jobDescription: string;
}) {
  const endpoint = new URL("/similarity", env.semanticServiceUrl);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resumeText,
        jobDescription,
      }),
      signal: AbortSignal.timeout(60_000),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new HttpError(
        getErrorDetail(data),
        response.status >= 500 ? 502 : response.status,
      );
    }

    return assertSemanticSimilarityResponse(data);
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError("Semantic similarity service is unavailable.", 503);
  }
}
