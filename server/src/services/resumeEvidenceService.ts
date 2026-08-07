import { parseResumeSections } from "./resumeCompletenessService.js";

export interface ResumeEvidenceUnit {
  id: string;
  section: string;
  text: string;
}

function splitEvidenceText(content: string) {
  return content
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .flatMap((line) => line.split(/(?=\s*[•▪●]\s+)/g))
    .map((line) => line.replace(/^\s*[-*•▪●]\s*/, "").trim())
    .filter((line) => line.length > 0);
}

export function buildResumeEvidenceUnits(resumeText: string): ResumeEvidenceUnit[] {
  const sections = parseResumeSections(resumeText);
  let nextId = 1;

  return sections.flatMap((section) =>
    splitEvidenceText(section.content).map((text) => ({
      id: `E${nextId++}`,
      section: section.name,
      text,
    })),
  );
}
