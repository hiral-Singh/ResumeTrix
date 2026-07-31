import type { PreprocessedText } from "./preprocessingService.js";

const REQUIRED_CHECKS = ["Contact Information", "Education", "Skills"] as const;

interface SectionQuality {
  section: string;
  detected: boolean;
  score: number;
  suggestions: string[];
}

export interface ResumeSection {
  name: string;
  content: string;
}

export interface ResumeCompletenessResult {
  detectedSections: string[];
  missingSections: string[];
  improvementSuggestions: string[];
  sectionQuality: SectionQuality[];
}

const SECTION_RULES: Array<{ name: string; patterns: RegExp[] }> = [
  {
    name: "Education",
    patterns: [
      /^educational\s+qualifications?\b/i,
      /^academic\s+(?:profile|background)\b/i,
      /^academics\b/i,
      /^education\b/i,
    ],
  },
  {
    name: "Skills",
    patterns: [
      /^technical\s+skills\s*(?:&|and)\s*tools\b/i,
      /^technical\s+skills\b/i,
      /^skills\b/i,
    ],
  },
  {
    name: "Projects",
    patterns: [
      /^personal\s+projects\b/i,
      /^academic\s+projects\b/i,
      /^project\s+work\b/i,
      /^projects\b/i,
    ],
  },
  {
    name: "Internship",
    patterns: [/^internship\s+experience\b/i, /^internships\b/i, /^internship\b/i],
  },
  {
    name: "Work Experience",
    patterns: [
      /^software\s+development\s+experience\b/i,
      /^professional\s+experience\b/i,
      /^work\s+experience\b/i,
      /^experience\b/i,
      /^employment\b/i,
    ],
  },
  {
    name: "Research",
    patterns: [/^research\s+experience\b/i, /^publications\b/i, /^research\b/i],
  },
  {
    name: "Leadership",
    patterns: [
      /^leadership\s*(?:&|and)\s*collaboration\b/i,
      /^leadership\s+experience\b/i,
      /^leadership\b/i,
    ],
  },
  {
    name: "Positions of Responsibility",
    patterns: [/^positions?\s+of\s+responsibility\b/i, /^por\b/i],
  },
  {
    name: "Certifications",
    patterns: [
      /^certifications?\s*(?:&|and)\s*awards\b/i,
      /^awards\s+and\s+certificates\b/i,
      /^certifications?\b/i,
      /^certificates\b/i,
    ],
  },
];

function hasPattern(text: string, pattern: RegExp) {
  return pattern.test(text);
}

function clampScore(score: number) {
  return Math.max(0, Math.min(100, score));
}

function normalizeHeading(line: string) {
  return line
    .trim()
    .replace(/^[-•*#]\s*/, "")
    .replace(/[:-]+$/, "")
    .trim();
}

function detectSectionHeading(line: string) {
  for (const rule of SECTION_RULES) {
    for (const pattern of rule.patterns) {
      const match = pattern.exec(line);

      if (!match) {
        continue;
      }

      const headingText = match[0].trim();
      const trailingContent = line.slice(match[0].length).replace(/^\s*[:|-]\s*/, "").trim();

      if (!trailingContent || /^[A-Z0-9\s&/().+-]+$/.test(headingText)) {
        return {
          name: rule.name,
          content: trailingContent,
          leadingContent: "",
        };
      }
    }
  }

  for (const rule of SECTION_RULES) {
    for (const pattern of rule.patterns) {
      const embeddedPattern = new RegExp(pattern.source.replace(/^\^/, ""), "gi");
      const matches = line.matchAll(embeddedPattern);

      for (const match of matches) {
        if (match.index === undefined || match.index === 0) {
          continue;
        }

        const headingText = match[0].trim();
        const hasUppercaseHeading = /[A-Z]/.test(headingText) && headingText === headingText.toUpperCase();

        if (!hasUppercaseHeading) {
          continue;
        }

        return {
          name: rule.name,
          content: line.slice(match.index + match[0].length).replace(/^\s*[:|-]\s*/, "").trim(),
          leadingContent: line.slice(0, match.index).trim(),
        };
      }
    }
  }

  return undefined;
}

export function parseResumeSections(text: string): ResumeSection[] {
  const sections: ResumeSection[] = [];
  const lines = text.split("\n");
  let currentSection: ResumeSection | undefined;

  for (const line of lines) {
    const normalizedLine = normalizeHeading(line);
    const detectedHeading = detectSectionHeading(normalizedLine);

    if (detectedHeading) {
      if (currentSection && detectedHeading.leadingContent) {
        currentSection.content = currentSection.content
          ? `${currentSection.content}\n${detectedHeading.leadingContent}`
          : detectedHeading.leadingContent;
      }
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = { name: detectedHeading.name, content: detectedHeading.content };
      continue;
    }

    if (currentSection && normalizedLine) {
      currentSection.content = currentSection.content
        ? `${currentSection.content}\n${normalizedLine}`
        : normalizedLine;
    }
  }

  if (currentSection) {
    sections.push(currentSection);
  }

  return sections;
}

function getSectionContent(sections: ResumeSection[], sectionName: string) {
  return sections.find((section) => section.name === sectionName)?.content ?? "";
}

function containsSection(sections: ResumeSection[], sectionName: string) {
  return sections.some((section) => section.name === sectionName);
}

function countMatches(text: string, pattern: RegExp) {
  return (text.match(pattern) ?? []).length;
}

function splitListItems(text: string) {
  return text
    .split(/[\n,|;•]+/g)
    .map((item) => item.replace(/^[\-*]\s*/, "").trim())
    .filter((item) => item.length >= 2);
}

function uniqueNormalizedItems(items: string[]) {
  return new Set(items.map((item) => item.toLowerCase().replace(/\s+/g, " ")));
}

function suggestionsForScore(score: number, suggestions: string[]) {
  return score < 80 ? suggestions : [];
}

function hasPhoneNumber(text: string) {
  const candidates = text.match(/\+?\d[\d\s().-]{8,}\d/g) ?? [];

  return candidates.some((candidate) => {
    const digitCount = candidate.replace(/\D/g, "").length;

    return digitCount >= 10;
  });
}

function evaluateContact(text: string): SectionQuality {
  const suggestions: string[] = [];
  const hasEmail = hasPattern(text, /[\w.+-]+@[\w-]+\.[\w.-]+/i);
  const hasPhone = hasPhoneNumber(text);
  const hasProfile = hasPattern(text, /linkedin\.com|github\.com|portfolio|website/i);
  let score = 0;

  if (hasEmail) score += 35;
  if (hasPhone) score += 35;
  if (hasProfile) score += 30;
  if (!hasEmail) suggestions.push("Add a professional email address.");
  if (!hasPhone) suggestions.push("Add a phone number.");

  return {
    section: "Contact Information",
    detected: score > 0,
    score,
    suggestions: suggestionsForScore(score, suggestions),
  };
}

function evaluateLinks(text: string): SectionQuality {
  const suggestions: string[] = [];
  const hasGithub = hasPattern(text, /github\.com/i);
  const hasLinkedIn = hasPattern(text, /linkedin\.com/i);
  const hasPortfolio = hasPattern(text, /\b(portfolio|website|vercel\.app|netlify\.app)\b/i);
  const score =
    Number(hasGithub) * 35 + Number(hasLinkedIn) * 35 + Number(hasPortfolio) * 30;

  if (!hasGithub) suggestions.push("Add a GitHub profile for technical proof of work.");
  if (!hasLinkedIn) suggestions.push("Add a LinkedIn profile.");

  return {
    section: "Links",
    detected: score > 0,
    score,
    suggestions: suggestionsForScore(score, suggestions),
  };
}

function evaluateEducation(sections: ResumeSection[]): SectionQuality {
  const suggestions: string[] = [];
  const content = getSectionContent(sections, "Education");
  const hasSection = containsSection(sections, "Education");
  const hasDegree = hasPattern(
    content,
    /\b(?:b[\s.-]*tech|btech|b[\s.-]*e|be|b[\s.-]*s|bs|b[\s.-]*a|ba|b[\s.-]*sc|bsc|m[\s.-]*tech|mtech|m[\s.-]*e|me|m[\s.-]*s|ms|m[\s.-]*sc|msc|mba|ph\.?d|doctorate|bachelor|master|degree|diploma|class\s*(?:x|xii|10|12)|cbse|icse|higher\s+secondary|secondary\s+school)\b/i,
  );
  const hasInstitution = hasPattern(
    content,
    /\b(?:university|college|institute|school|academy|polytechnic|iit|nit|iiit|iim|bits)\b/i,
  );
  const hasSupportingAcademicEvidence = hasPattern(
    content,
    /\b(?:20\d{2}|19\d{2}|cgpa|gpa|percentage|percent|coursework|relevant\s+coursework|grade|marks?|sem(?:ester)?|year|xii|class\s*(?:10|12)|\d+(?:\.\d+)?\s*\/\s*10|\d+(?:\.\d+)?%)\b/i,
  );
  let score = hasSection ? 20 : 0;

  if (hasDegree) score += 30;
  if (hasInstitution) score += 30;
  if (hasSupportingAcademicEvidence) score += 20;
  if (!hasDegree) suggestions.push("Mention the degree or program clearly.");
  if (!hasInstitution) suggestions.push("Mention the institution name.");
  if (!hasSupportingAcademicEvidence) {
    suggestions.push("Add academic timeline, grades, coursework, or structured education details.");
  }

  return {
    section: "Education",
    detected: hasSection,
    score: clampScore(score),
    suggestions: suggestionsForScore(clampScore(score), suggestions),
  };
}

function evaluateSkills(sections: ResumeSection[]): SectionQuality {
  const suggestions: string[] = [];
  const content = getSectionContent(sections, "Skills");
  const hasSection = containsSection(sections, "Skills");
  const listItems = uniqueNormalizedItems(splitListItems(content));
  const categoryMatches = countMatches(
    content,
    /^\s*(?:programming\s+languages?|languages?|frameworks?|tools?|databases?|technologies?|libraries?|platforms?|core\s+concepts?|web\s+development|soft\s+skills?)\s*:/gim,
  );
  const separators = countMatches(content, /[,|;•]/g);
  const hasReadableListStructure = separators >= 3 || content.split("\n").filter(Boolean).length >= 3;
  let score = hasSection ? 20 : 0;

  if (listItems.size >= 8) score += 35;
  else if (listItems.size >= 4) score += 20;
  if (categoryMatches >= 2) score += 25;
  else if (categoryMatches === 1) score += 15;
  if (hasReadableListStructure) score += 20;
  if (!hasSection) suggestions.push("Add a dedicated skills section.");
  if (listItems.size < 8) suggestions.push("Add more distinct skills or tools relevant to the role.");
  if (categoryMatches < 2) suggestions.push("Group skills into categories such as languages, tools, frameworks, or databases.");
  if (!hasReadableListStructure) suggestions.push("Organize skills in a clear comma, bullet, or line-separated format.");

  return {
    section: "Skills",
    detected: hasSection,
    score: clampScore(score),
    suggestions: suggestionsForScore(clampScore(score), suggestions),
  };
}

function evaluateProjects(sections: ResumeSection[]): SectionQuality {
  const suggestions: string[] = [];
  const content = getSectionContent(sections, "Projects");
  const hasSection = containsSection(sections, "Projects");
  const entryEvidence = countMatches(content, /(?:^|\n)(?:[-*•]\s*)?[A-Z][^\n]*(?:\(\d{4}\)|:|\s[-–]\s|\bplatform\b|\bapplication\b|\bapi\b|\bdictionary\b|\bnetwork\b)/g);
  const hasMultipleOrSubstantialProject = entryEvidence >= 2 || content.length >= 450;
  const hasImplementationDetail = hasPattern(
    content,
    /\b(?:built|developed|implemented|created|designed|integrated|tested|debugged|documented|used|applied|modeled|performed|followed|maintained)\b/i,
  );
  const technicalItems = splitListItems(content).filter((item) =>
    /\b(?:[A-Z][A-Za-z0-9+#.-]*(?:\.js)?|[A-Z]{2,}|api|database|frontend|backend|model|algorithm|framework|library|stack|sql|nosql)\b/.test(item),
  );
  const hasTechnicalDetail = uniqueNormalizedItems(technicalItems).size >= 3;
  const hasOutcomeEvidence = hasPattern(
    content,
    /\b(?:\d+%|\d+\s*(?:users|requests|records|seconds|minutes|hours|ms)|deployed|hosted|production|vercel|netlify|render|firebase|performance|optimized|reduced|improved|scalable|reliability|api|database|crud|authentication|user\s+authentication|user-facing|interactive|prediction|classification|clustering|algorithm|model|simulation|visualization|documentation)\b/i,
  );
  let score = hasSection ? 20 : 0;

  if (hasMultipleOrSubstantialProject) score += 25;
  if (hasImplementationDetail) score += 20;
  if (hasTechnicalDetail) score += 20;
  if (hasOutcomeEvidence) score += 15;
  if (!hasMultipleOrSubstantialProject) suggestions.push("Add multiple project entries or expand one substantial project.");
  if (!hasImplementationDetail) suggestions.push("Describe what you implemented or built in each project.");
  if (!hasTechnicalDetail) suggestions.push("Mention tools, technologies, APIs, databases, or methods used in projects.");
  if (!hasOutcomeEvidence) suggestions.push("Add concrete project outcomes such as usage, deployment, results, APIs, databases, or user-facing functionality.");

  return {
    section: "Projects",
    detected: hasSection,
    score: clampScore(score),
    suggestions: suggestionsForScore(clampScore(score), suggestions),
  };
}

function evaluateExperienceSection(
  sections: ResumeSection[],
  sectionName: string,
  suggestions: string[],
): SectionQuality {
  const content = getSectionContent(sections, sectionName);
  const hasSection = containsSection(sections, sectionName);
  const hasRoleOrgDate = hasPattern(
    content,
    /\b(?:intern|engineer|developer|scientist|analyst|associate|consultant|manager|lead|executive|mentor|coordinator|[A-Z][A-Za-z0-9&().'-]+,\s*[A-Z][A-Za-z .'-]+|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{4}|20\d{2}|present)\b/i,
  );
  const hasActionVerbs = hasPattern(
    content,
    /\b(?:developed|implemented|built|designed|integrated|tested|debugged|documented|optimized|improved|reduced|maintained|migrated|collaborated|analyzed|launched|led|owned|assisted|worked|created|managed|delivered|communicated|participated|wrote|used)\b/i,
  );
  const hasImpact = hasPattern(
    content,
    /\b(?:\d+%|\$?\d+(?:,\d{3})*(?:\+|mm|m|k)?|\d+\s*(?:users|clients|requests|revenue|hours|cost|records)|scalability|availability|reliability|performance|cost|savings?|reduced|improved|optimized|delivered|production|automated|exposure|lifecycle|code\s+reviews?)\b/i,
  );
  let score = hasSection ? 30 : 0;
  if (hasRoleOrgDate) score += 25;
  if (hasActionVerbs) score += 25;
  if (hasImpact) score += 20;
  const sectionSuggestions: string[] = [];

  if (hasSection && !hasRoleOrgDate) {
    sectionSuggestions.push("Mention role, organization, or dates for this section.");
  }
  if (hasSection && !hasActionVerbs) {
    sectionSuggestions.push(suggestions[0] ?? "Use clear action-oriented bullets to describe your responsibilities.");
  }
  if (hasSection && !hasImpact) {
    sectionSuggestions.push(suggestions[1] ?? "Add measurable impact, scope, or outcomes where possible.");
  }

  return {
    section: sectionName,
    detected: hasSection,
    score: clampScore(score),
    suggestions: suggestionsForScore(clampScore(score), sectionSuggestions),
  };
}

function evaluateResearch(sections: ResumeSection[]): SectionQuality {
  const content = getSectionContent(sections, "Research");
  const hasSection = containsSection(sections, "Research");
  const hasEvidence = hasPattern(content, /\b(paper|conference|publication|research|journal|thesis)\b/i);
  const score = hasSection ? (hasEvidence ? 100 : 45) : 0;

  return {
    section: "Research",
    detected: hasSection,
    score,
    suggestions: suggestionsForScore(
      score,
      hasSection && !hasEvidence ? ["Mention research outcomes, publications, or methods."] : [],
    ),
  };
}

function evaluateLeadership(sections: ResumeSection[]): SectionQuality {
  const content = getSectionContent(sections, "Leadership");
  const hasSection = containsSection(sections, "Leadership");
  const hasRoleEventOrganization = hasPattern(
    content,
    /\b(?:lead|leader|mentor|member|coordinator|executive|club|team|event|fest|committee|organization|collaboration)\b/i,
  );
  const hasResponsibilityAction = hasPattern(
    content,
    /\b(?:led|managed|organized|coordinated|mentored|collaborated|helped|communicated|conducted|planned|contributed|participated|served)\b/i,
  );
  const hasScopeImpact = hasPattern(
    content,
    /\b(?:team|students?|members?|participants?|events?|sessions?|first-year|scope|impact|improved|increased|delivered|\d+)\b/i,
  );
  let score = hasSection ? 30 : 0;
  if (hasRoleEventOrganization) score += 30;
  if (hasResponsibilityAction) score += 20;
  if (hasScopeImpact) score += 20;
  const suggestions: string[] = [];

  if (hasSection && !hasRoleEventOrganization) suggestions.push("Mention the leadership role, event, or organization.");
  if (hasSection && !hasResponsibilityAction) suggestions.push("Describe your leadership responsibilities with action-oriented language.");
  if (hasSection && !hasScopeImpact) suggestions.push("Add scope or outcomes for leadership work where possible.");

  return {
    section: "Leadership",
    detected: hasSection,
    score,
    suggestions: suggestionsForScore(score, suggestions),
  };
}

function evaluatePositionsOfResponsibility(sections: ResumeSection[]): SectionQuality {
  const content = getSectionContent(sections, "Positions of Responsibility");
  const hasSection = containsSection(sections, "Positions of Responsibility");
  const hasRoleEventOrganization = hasPattern(
    content,
    /\b(?:mentor|coordinator|executive|lead|head|representative|volunteer|club|team|event|fest|committee|technex|induction)\b/i,
  );
  const hasResponsibilityAction = hasPattern(
    content,
    /\b(?:served|organized|coordinated|mentored|managed|led|helped|ensured|increased|conducted|planned|publicized)\b/i,
  );
  const hasScopeImpact = hasPattern(
    content,
    /\b(?:students?|participants?|events?|fest|first-year|on-boarding|participation|team|campus|\d+)\b/i,
  );
  let score = hasSection ? 30 : 0;
  if (hasRoleEventOrganization) score += 30;
  if (hasResponsibilityAction) score += 20;
  if (hasScopeImpact) score += 20;
  const suggestions: string[] = [];

  if (hasSection && !hasRoleEventOrganization) suggestions.push("Mention the role, event, or organization for this responsibility.");
  if (hasSection && !hasResponsibilityAction) suggestions.push("Describe what you were responsible for using action-oriented language.");
  if (hasSection && !hasScopeImpact) suggestions.push("Add scope or outcomes for positions of responsibility where possible.");

  return {
    section: "Positions of Responsibility",
    detected: hasSection,
    score,
    suggestions: suggestionsForScore(score, suggestions),
  };
}

function evaluateCertifications(sections: ResumeSection[]): SectionQuality {
  const content = getSectionContent(sections, "Certifications");
  const hasSection = containsSection(sections, "Certifications");
  const hasCredential = hasPattern(
    content,
    /\b(?:certified|certification|certificate|course|specialization|nanodegree|degree|bootcamp|training|award|awards|complete|completed)\b/i,
  );
  const hasIssuerPlatformDate = hasPattern(
    content,
    /\b(?:coursera|udacity|udemy|apna\s+college|aws|google|microsoft|ibm|meta|oracle|academy|university|college|20\d{2}|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\b/i,
  );
  let score = hasSection ? 40 : 0;
  const suggestions: string[] = [];

  if (hasCredential) score += 40;
  if (hasIssuerPlatformDate) score += 20;
  if (hasSection && !hasCredential) suggestions.push("Mention the certification, course, award, or credential name.");
  if (hasSection && !hasIssuerPlatformDate) suggestions.push("Mention the issuer, platform, or date for certifications where available.");

  return {
    section: "Certifications",
    detected: hasSection,
    score,
    suggestions: suggestionsForScore(score, suggestions),
  };
}

export function evaluateResumeCompleteness(
  resume: PreprocessedText,
): ResumeCompletenessResult {
  const text = resume.normalizedText;
  const sections = parseResumeSections(text);
  const sectionQuality = [
    evaluateContact(text),
    evaluateEducation(sections),
    evaluateSkills(sections),
    evaluateProjects(sections),
    evaluateExperienceSection(sections, "Internship", [
      "Use clear action-oriented bullets to describe your responsibilities.",
      "Add measurable impact, scope, or outcomes where possible.",
    ]),
    evaluateExperienceSection(sections, "Work Experience", [
      "Use clear action-oriented bullets to describe your responsibilities.",
      "Add measurable impact, scope, or outcomes where possible.",
    ]),
    evaluateResearch(sections),
    evaluateLeadership(sections),
    evaluatePositionsOfResponsibility(sections),
    evaluateCertifications(sections),
    evaluateLinks(text),
  ];
  const detectedSections = sectionQuality
    .filter((section) => section.detected)
    .map((section) => section.section);
  const hasPracticalEvidence = ["Projects", "Internship", "Work Experience", "Research"].some((section) =>
    detectedSections.includes(section),
  );
  const missingSections = [
    !detectedSections.includes("Contact Information") ? "Contact Information" : null,
    !detectedSections.includes("Education") ? "Education" : null,
    !detectedSections.includes("Skills") ? "Skills" : null,
    !hasPracticalEvidence ? "Practical Evidence" : null,
  ].filter((section): section is string => Boolean(section));
  const improvementSuggestions = sectionQuality.flatMap((section) =>
    section.score < 80 ? section.suggestions : [],
  );
  return {
    detectedSections,
    missingSections,
    improvementSuggestions: [...new Set(improvementSuggestions)],
    sectionQuality,
  };
}
