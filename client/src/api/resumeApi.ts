export interface UploadResumePayload {
  file: File;
  jobDescription?: string;
  onProgress?: (progress: number) => void;
}

export interface UploadResumeResponse {
  message: string;
  resumeId: string;
  pageCount?: number;
}

export interface SemanticMatch {
  score: number;
  rawScore: number;
  method: string;
  model: string;
}

export interface SectionQuality {
  section: string;
  detected: boolean;
  score: number;
  suggestions: string[];
}

export interface ResumeQualityChecks {
  detectedSections: string[];
  missingSections: string[];
  improvementSuggestions: string[];
  sectionQuality: SectionQuality[];
}

export type RequirementStatus =
  | "supported"
  | "partiallySupported"
  | "notDemonstrated"
  | "notAssessable";

export interface JdRequirement {
  id: string;
  requirement: string;
  type: "required" | "preferred" | "responsibility";
  status: RequirementStatus;
  evidenceIds: string[];
  reason: string;
}

export interface JdRecommendation {
  type:
    | "emphasizeExistingEvidence"
    | "addIfTrue"
    | "developmentOpportunity";
  requirementId: string;
  text: string;
}

export interface JdAlignment {
  requirements: JdRequirement[];
  strongAreas: string[];
  weakAreas: string[];
  recommendations: JdRecommendation[];
}

export interface ResumeAnalysis {
  resumeId: string;
  semanticMatch: SemanticMatch;
  resumeQualityChecks: ResumeQualityChecks;
  jdAlignment?: JdAlignment;
}

export interface AnalyzeResumeResponse {
  analysis: ResumeAnalysis;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export function uploadResume({
  file,
  jobDescription,
  onProgress,
}: UploadResumePayload) {
  const formData = new FormData();
  formData.append("resume", file);

  if (jobDescription?.trim()) {
    formData.append("jobDescription", jobDescription.trim());
  }

  return new Promise<UploadResumeResponse>((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open("POST", `${API_BASE_URL}/api/resumes`);
    request.withCredentials = true;

    request.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    request.onload = () => {
      const data = parseResponse(request.responseText);

      if (request.status >= 200 && request.status < 300) {
        resolve(data as UploadResumeResponse);
        return;
      }

      reject(
        new Error(
          typeof data.message === "string"
            ? data.message
            : "Resume upload failed.",
        ),
      );
    };

    request.onerror = () => reject(new Error("Unable to reach the server."));
    request.send(formData);
  });
}

export async function analyzeResume(resumeId: string) {
  const response = await fetch(`${API_BASE_URL}/api/resumes/${resumeId}/analyze`, {
    method: "POST",
    credentials: "include",
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data.message === "string" ? data.message : "Resume analysis failed.";
    throw new Error(message);
  }

  return data as AnalyzeResumeResponse;
}

function parseResponse(responseText: string) {
  try {
    return JSON.parse(responseText) as { message?: unknown };
  } catch {
    return {};
  }
}
